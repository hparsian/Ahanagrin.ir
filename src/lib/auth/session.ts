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

function normalizeIpCandidate(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let candidate = raw.trim();
  if (!candidate) return null;
  // IPv4:port شکل‌هایی مثل 1.2.3.4:1234
  if (/^\d{1,3}(?:\.\d{1,3}){3}:\d+$/.test(candidate)) {
    candidate = candidate.slice(0, candidate.lastIndexOf(":"));
  }
  // [IPv6]:port
  if (candidate.startsWith("[") && candidate.includes("]")) {
    candidate = candidate.slice(1, candidate.indexOf("]"));
  }
  return isIP(candidate) > 0 ? candidate : null;
}

/**
 * استخراج امن IP کلاینت در پشت Nginx.
 * - اولویت با `x-real-ip` است که مستقیماً توسط Nginx از `$remote_addr` ست می‌شود.
 * - در غیاب آن، از انتهای سمت راست `x-forwarded-for` (نزدیک‌ترین hop قابل اعتماد به پروکسی) خوانده می‌شود
 *   تا هدرهای جعلی سمت کلاینت در ابتدای رشته نادیده گرفته شوند.
 */
export function resolveClientIpFromHeaders(h: Pick<Headers, "get">): string {
  const realIp = normalizeIpCandidate(h.get("x-real-ip"));
  if (realIp) return realIp;

  const forwarded = h.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i -= 1) {
      const valid = normalizeIpCandidate(parts[i]);
      if (valid) return valid;
    }
  }
  return "unknown";
}

export async function getClientContext(): Promise<{ ip: string; userAgent: string }> {
  const h = await headers();
  return {
    ip: resolveClientIpFromHeaders(h),
    userAgent: (h.get("user-agent") ?? "").slice(0, 255),
  };
}

async function sessionCookieOptions(expires?: Date) {
  const h = await headers();
  const proto = h.get("x-forwarded-proto");
  const host = (h.get("x-forwarded-host") || h.get("host") || "").toLowerCase();
  const isHttps = proto === "https" || process.env.NODE_ENV === "production";
  const isPreviewIframe = process.env.NODE_ENV !== "production" && host.endsWith(".run.app") && proto === "https";
  return {
    httpOnly: true,
    secure: isPreviewIframe ? true : isHttps,
    sameSite: (isPreviewIframe ? "none" : "lax") as "none" | "lax",
    path: "/",
    ...(expires ? { expires } : {}),
  };
}

export async function createSession(userId: string): Promise<void> {
  const token = crypto.randomBytes(32).toString("base64url");
  const { ip, userAgent } = await getClientContext();
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3600 * 1000);

  await prisma.session.create({
    data: { tokenHash: sha256(token), userId, expiresAt, ip, userAgent },
  });
  // پاک‌سازی نشست‌های منقضی (سبک و بدون وابستگی به Cron)
  await prisma.session.deleteMany({ where: { expiresAt: { lt: new Date() } } }).catch(() => undefined);

  const store = await cookies();
  store.set(SESSION_COOKIE, token, await sessionCookieOptions(expiresAt));
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } }).catch(() => undefined);
  }
  store.set(SESSION_COOKIE, "", { ...(await sessionCookieOptions()), maxAge: 0 });
}

export const getCurrentUser = cache(async (): Promise<SessionUser | null> => {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const session = await prisma.session
    .findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } })
    .catch(() => null);

  if (!session) return null;
  if (session.expiresAt.getTime() < Date.now() || !session.user.isActive) {
    await prisma.session.delete({ where: { id: session.id } }).catch(() => undefined);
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
