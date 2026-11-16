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

/** مسیرهای شامل حروف فارسی باید در canonical و sitemap درصد-کدگذاری شوند. */
export function encodePath(path: string): string {
  if (/^[\x20-\x7E]*$/.test(path)) return path;
  try {
    return encodeURI(path);
  } catch {
    return path;
  }
}
