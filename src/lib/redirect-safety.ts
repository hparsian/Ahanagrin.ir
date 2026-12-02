/**
 * اعتبارسنجی مقصد ریدایرکت یا لینک منو برای جلوگیری از Open Redirect و طرح‌های خطرناک
 * (بدون وابستگی به ماژول‌های سرور مثل node:crypto تا در Edge Middleware و فرم‌ها هم قابل استفاده باشد).
 */
export function isSafeRedirectTarget(
  target: string,
  options: { allowHttpUrls?: boolean; allowAnchors?: boolean } = {},
): boolean {
  const trimmed = target.trim();
  if (!trimmed || /[\u0000-\u001f\u007f]/.test(trimmed)) return false;
  if (options.allowAnchors && trimmed.startsWith("#")) return trimmed.length > 1;
  // مسیر نسبی داخلی: با یک / شروع شود و نه با // یا /\
  if (trimmed.startsWith("/")) {
    return !trimmed.startsWith("//") && !trimmed.startsWith("/\\");
  }
  if (options.allowHttpUrls) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === "https:" || parsed.protocol === "http:";
    } catch {
      return false;
    }
  }
  return false;
}
