/** ابزارهای نامک (slug) — پشتیبانی از نامک‌های فارسی و لاتین */

/** پارامتر مسیر در Next ممکن است کدگذاری‌شده برسد؛ این تابع با اطمینان آن را رمزگشایی می‌کند. */
export function paramToSlug(value: string | undefined | null): string {
  if (!value) return "";
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/**
 * نامک‌های قدیمی با پسوند ترتیبی (`-1`، `-2`، `-3`) که از نسخهٔ قبلی سایت مانده‌اند و
 * هنوز در سرچ کنسول به‌عنوان ۴۰۴ کرال می‌شوند. هیچ مسیر فعلی این پسوندها را تولید نمی‌کند.
 *
 * این تابع فقط نامک پایه را برمی‌گرداند؛ تغییر مسیر تنها زمانی انجام می‌شود که نامک
 * کامل پیدا نشده باشد و نامک پایه واقعاً وجود داشته باشد. بنابراین نامک‌های معتبری که
 * با عدد تمام می‌شوند (مثل `قوطی-پروفیل-40x40-ضخامت-2`) هرگز جابه‌جا نمی‌شوند.
 */
export function legacySlugBase(slug: string): string | null {
  if (!slug) return null;
  const match = /^(.+)-(\d{1,3})$/.exec(slug);
  if (!match) return null;
  const base = match[1];
  if (!base || base.endsWith("-")) return null;
  return base;
}

/** مسیرهای شامل حروف فارسی باید در canonical و sitemap درصد-کدگذاری شوند. */
export function encodePath(path: string): string {
  if (/^[\x20-\x7E]*$/.test(path)) return path;
  try {
    return encodeURI(path);
  } catch {
    return path;
  }
}
