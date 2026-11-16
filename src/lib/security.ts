import crypto from "node:crypto";
import { headers } from "next/headers";

/** جلوگیری از درخواست‌های بین‌سایتی روی اکشن‌های تغییردهنده */
export async function assertSameOrigin(): Promise<void> {
  const h = await headers();
  const origin = h.get("origin");
  if (!origin) return; // فرم‌های بدون Origin (مثلاً ابزارهای سمت سرور) با CSRF توکن محافظت می‌شوند
  const host = h.get("x-forwarded-host") ?? h.get("host");
  try {
    const originHost = new URL(origin).host;
    if (host && originHost !== host) {
      throw new Error("ORIGIN_MISMATCH");
    }
  } catch {
    throw new Error("ORIGIN_MISMATCH");
  }
}

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || "ahan-agrin-ip-salt";
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/** پاک‌سازی ورودی متنی برای ذخیره‌سازی و نمایش امن (بدون HTML) */
export function sanitizeText(value: string, maxLength = 4000): string {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "")
    .slice(0, maxLength)
    .trim();
}

export function randomToken(bytes = 32): string {
  return crypto.randomBytes(bytes).toString("base64url");
}

/** کد رهگیری خوانا برای مشتری: AG-XXXXXX */
export function generateTrackingCode(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i += 1) {
    out += alphabet[bytes[i] % alphabet.length];
  }
  return `AG-${out}`;
}

export function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}
