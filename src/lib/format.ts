const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
}

export function toEnglishDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function parseIntegerFa(value: string): number | null {
  const normalized = toEnglishDigits(value).replace(/[,\s٬]/g, "");
  if (!/^\d+$/.test(normalized)) return null;
  return Number(normalized);
}

export function formatNumber(value: number | string, fractionDigits = 0): string {
  const n = typeof value === "string" ? Number(value) : value;
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("fa-IR", {
    maximumFractionDigits: fractionDigits,
    minimumFractionDigits: 0,
  }).format(n);
}

export function formatWeight(value: number): string {
  if (!Number.isFinite(value)) return "—";
  return `${formatNumber(value, 2)} کیلوگرم`;
}

export const CURRENCY_LABEL: Record<string, string> = {
  TOMAN: "تومان",
  RIAL: "ریال",
};

export function formatMoney(
  amount: number | string | { toString(): string } | null | undefined,
  currency = "TOMAN",
): string {
  if (amount === null || amount === undefined) return "—";
  const n = Number(amount.toString());
  if (!Number.isFinite(n)) return "—";
  return `${formatNumber(n)} ${CURRENCY_LABEL[currency] ?? "تومان"}`;
}

export function formatJalali(date: Date | string, withTime = false): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  const fmt = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "long",
    day: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
  return fmt.format(d);
}

export function formatGregorian(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

export function formatDateTimeForInput(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 16);
}

export function relativeTimeFa(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const diffMs = Date.now() - d.getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return "همین حالا";
  if (minutes < 60) return `${formatNumber(minutes)} دقیقه پیش`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${formatNumber(hours)} ساعت پیش`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${formatNumber(days)} روز پیش`;
  return formatJalali(d);
}

export function normalizePhone(input: string): string {
  return toEnglishDigits(input)
    .replace(/[\s\-()]/g, "")
    .replace(/^\+98/, "0")
    .replace(/^0098/, "0");
}

export function isValidIranMobile(phone: string): boolean {
  return /^09\d{9}$/.test(normalizePhone(phone));
}

export function isValidIranLandline(phone: string): boolean {
  return /^0\d{2,3}\d{7,8}$/.test(normalizePhone(phone));
}

/** برای لینک واتس‌اپ: 09xxxxxxxxx → 989xxxxxxxxx */
export function whatsappNumber(phone: string): string {
  const normalized = normalizePhone(phone);
  if (normalized.startsWith("0")) return `98${normalized.slice(1)}`;
  return normalized;
}

export function telHref(phone: string): string {
  return `tel:${normalizePhone(phone)}`;
}

export function truncate(text: string, max = 160): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}
