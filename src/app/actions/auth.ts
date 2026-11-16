"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getCurrentUser } from "@/lib/auth/session";
import { loginSchema, fieldErrors } from "@/lib/validation/schemas";
import { consumeRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, hashIp } from "@/lib/security";
import { getClientContext } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";

export type LoginState = { error?: string; fields?: Record<string, string> };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  try {
    await assertSameOrigin();
  } catch {
    return { error: "درخواست نامعتبر است. صفحه را دوباره باز کنید." };
  }

  const parsed = loginSchema.safeParse({
    email: formData.get("email") ?? "",
    password: formData.get("password") ?? "",
  });
  if (!parsed.success) {
    return { error: "اطلاعات ورود کامل نیست.", fields: fieldErrors(parsed.error) };
  }

  const { ip } = await getClientContext();
  const limit = await consumeRateLimit(`login:${hashIp(ip)}`, 10, 900).catch(() => ({ allowed: true }));
  if (!limit.allowed) {
    return { error: "تلاش‌های ناموفق بیش از حد مجاز. پانزده دقیقهٔ دیگر تلاش کنید." };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const valid = user ? await verifyPassword(parsed.data.password, user.passwordHash) : false;

  if (!user || !valid || !user.isActive) {
    await logAudit({
      action: "auth.login_failed",
      entity: "User",
      entityId: user?.id ?? null,
      actorEmail: parsed.data.email,
      meta: { reason: !user ? "unknown_user" : !user.isActive ? "inactive" : "bad_password" },
    });
    return { error: "ایمیل یا گذرواژه نادرست است." };
  }

  await createSession(user.id);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "auth.login",
    entity: "User",
    entityId: user.id,
  });
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  const user = await getCurrentUser();
  await destroySession();
  if (user) {
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: "auth.logout",
      entity: "User",
      entityId: user.id,
    });
  }
  redirect("/admin/login");
}
