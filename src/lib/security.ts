import crypto from "node:crypto";
import path from "node:path";
import { headers } from "next/headers";

function normalizeHostHeader(value: string | null): string | null {
  if (!value) return null;
  const first = value.split(",")[0]?.trim().toLowerCase();
  return first || null;
}

export function verifySameOriginHeaders(h: Pick<Headers, "get">): void {
  const forwardedHost = normalizeHostHeader(h.get("x-forwarded-host"));
  const directHost = normalizeHostHeader(h.get("host"));
  const origin = h.get("origin");

  if (origin) {
    let originHost: string;
    try {
      originHost = new URL(origin).host.toLowerCase();
    } catch {
      throw new Error("ORIGIN_MISMATCH");
    }
    const matchesForwarded = Boolean(forwardedHost && originHost === forwardedHost);
    const matchesDirect = Boolean(directHost && originHost === directHost);
    if (!matchesForwarded && !matchesDirect) {
      throw new Error("ORIGIN_MISMATCH");
    }
    return;
  }

  // بدون Origin: فقط درخواست‌های هم‌مبدأ (same-origin) پذیرفته می‌شوند؛
  // مقدار sec-fetch-site: none روی اکشن‌های تغییردهنده پذیرفته نمی‌شود.
  const site = h.get("sec-fetch-site");
  if (site === "same-origin") return;
  throw new Error("ORIGIN_MISMATCH");
}

/**
 * جلوگیری از درخواست‌های بین‌سایتی روی اکشن‌های تغییردهنده.
 */
export async function assertSameOrigin(): Promise<void> {
  const h = await headers();
  verifySameOriginHeaders(h);
}

/**
 * حل امن مسیر فایل داخل دایرکتوری ریشه با جلوگیری از Path Traversal.
 */
export function resolvePathInsideRoot(rootDir: string, untrustedPath: string): string {
  if (!untrustedPath || untrustedPath.includes("..") || untrustedPath.includes("\0")) {
    throw new Error("PATH_TRAVERSAL_BLOCKED");
  }
  const base = path.resolve(rootDir);
  const safeName = path.basename(untrustedPath);
  if (!safeName || safeName === "." || safeName === "..") {
    throw new Error("INVALID_FILE_PATH");
  }
  const target = path.resolve(base, safeName);
  if (!target.startsWith(base + path.sep)) {
    throw new Error("PATH_TRAVERSAL_BLOCKED");
  }
  return target;
}

export { isSafeRedirectTarget } from "@/lib/redirect-safety";

// اگر IP_HASH_SALT تنظیم نشده باشد، در تولید از نمک تصادفی هر فرایند استفاده می‌شود
// تا هش IP در همهٔ نصب‌ها قابل مقایسه نباشد.
const FALLBACK_SALT = crypto.randomBytes(32).toString("hex");

export function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || FALLBACK_SALT;
  return crypto.createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * بررسی امضای واقعی فایل (magic bytes) — نوع اعلام‌شده توسط مرورگر قابل جعل است.
 * فقط PDF، JPEG، PNG، WebP و AVIF پذیرفته می‌شوند.
 */
export function hasValidFileSignature(mime: string, bytes: Buffer): boolean {
  const startsWith = (signature: number[]) =>
    bytes.length >= signature.length && signature.every((byte, index) => bytes[index] === byte);
  const ascii = (offset: number, value: string) =>
    bytes.length >= offset + value.length &&
    value.split("").every((char, index) => bytes[offset + index] === char.charCodeAt(0));

  switch (mime) {
    case "application/pdf":
      return ascii(0, "%PDF");
    case "image/jpeg":
      return startsWith([0xff, 0xd8, 0xff]);
    case "image/png":
      return startsWith([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    case "image/webp":
      return ascii(0, "RIFF") && ascii(8, "WEBP");
    case "image/avif":
      return ascii(4, "ftyp") && (ascii(8, "avif") || ascii(8, "avis"));
    default:
      return false;
  }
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
