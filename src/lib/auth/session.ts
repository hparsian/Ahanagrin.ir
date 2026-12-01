import { cache } from "react";
import crypto from "node:crypto";
import { isIP } from "node:net";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Role, User } from "@prisma/client";
import { prisma } from "@/lib/db";
import { can, type Permission } from "@/lib/permissions";

export const SESSION_COOKIE = "agrin_session";
const SESSION_HOURS = 8;

export type SessionUser = Pick<User, "id" | "name" | "email" | "role" | "isActive">;

function sha256(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export async function getClientContext(): Promise<{ ip: string; userAgent: string }> {
  const h = await headers();
  const realIp = h.get("x-real-ip")?.trim() ?? "";
  const ip = isIP(realIp) ? realIp : "unknown";
  return { ip, userAgent: (h.get("user-agent") ?? "").slice(0, 255) };
}

export async function createSession(userId: string): Promise<void> {
  const token = crypto.randomBytes(32).toString("base64url");
  const { ip, userAgent } = await getClientContext();
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);

  await prisma.session.create({
    data: { tokenHash: sha256(token), userId, expiresAt, ip, userAgent },
  });
  // پاک‌سازی نشست‌های منقضی (سبک و بدون وابستگی به Cron)
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }).catch((error) => {
    console.warn("[auth] expired session cleanup failed", error);
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  try {
    if (token) {
      await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
    }
  } finally {
    store.set(SESSION_COOKIE, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: new Date(0),
      maxAge: 0,
    });
  }
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session.findUnique({
    where: { tokenHash: sha256(token) },
    include: { user: true },
  });

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now() || !session.user.isActive) {
    await prisma.session.delete({ where: { id: session.id } }).catch((error) => {
      console.warn("[auth] invalid session cleanup failed", error);
    });
    return null;
  }

  const { id, name, email, role, isActive } = session.user;
  return { id, name, email, role, isActive };
});

export async function requireUser(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/login");
  return user;
}

export async function requirePermission(permission: Permission): Promise<SessionUser> {
  const user = await requireUser();
  if (!can(user.role, permission)) redirect("/admin/denied");
  return user;
}

export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const user = await requireUser();
  if (!roles.includes(user.role)) redirect("/admin/denied");
  return user;
}

export async function revokeUserSessions(userId: string): Promise<void> {
  await prisma.session.deleteMany({ where: { userId } });
}
