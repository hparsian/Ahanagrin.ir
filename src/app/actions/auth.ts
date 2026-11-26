"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { verifyPassword } from "@/lib/auth/password";
import { createSession, destroySession, getCurrentUser, type SessionUser } from "@/lib/auth/session";
import { loginSchema, fieldErrors } from "@/lib/validation/schemas";
import { consumeRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, hashIp } from "@/lib/security";
import { getClientContext } from "@/lib/auth/session";
import { logAudit } from "@/lib/audit";

export type LoginState = { error?: string; fields?: Record<string, string> };

// هش ساختگی برای یکسان‌سازی زمان پاسخ وقتی کاربر وجود ندارد (جلوگیری از شناسایی ایمیل‌ها)
const DUMMY_HASH = "$2b$12$uP5gbO9Xt16EPqHmkV3b0ejKGs9Ou3m4Qkv/031ZHEHrel9rw31lS";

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
  let limit;
  try {
    limit = await consumeRateLimit(`login:${hashIp(ip)}`, 10, 900);
  } catch (error) {
    console.error(
      "[auth] login rate limit unavailable",
      error instanceof Error ? error.name : typeof error,
    );
    return { error: "ورود موقتاً در دسترس نیست. لطفاً بعداً تلاش کنید." };
  }
  if (!limit.allowed) {
    return { error: "تلاش‌های ناموفق بیش از حد مجاز. پانزده دقیقهٔ دیگر تلاش کنید." };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  // حتی وقتی کاربر وجود ندارد یک مقایسهٔ bcrypt انجام می‌شود تا زمان پاسخ لو ندهد
  const valid = await verifyPassword(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
  if (!user) {
    await logAudit({
      action: "auth.login_failed",
      entity: "User",
      entityId: null,
      actorEmail: parsed.data.email,
      meta: { reason: "unknown_user" },
    });
    return { error: "ایمیل یا گذرواژه نادرست است." };
  }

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
  let user: SessionUser | null = null;
  try {
    user = await getCurrentUser();
  } catch (error) {
    console.error("[auth] logout identity lookup failed", error);
  }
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
