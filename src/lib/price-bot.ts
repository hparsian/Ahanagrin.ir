import { DEFAULT_PRICE_SOURCES, DEPRECATED_DEFAULT_SOURCE_URLS } from "@/lib/price-bot-sources";
import { lookup as dnsLookupNative } from "node:dns/promises";
import { isIP } from "node:net";
import { prisma } from "@/lib/db";
import { toEnglishDigits } from "@/lib/format";
import { tehranDay } from "@/lib/price-series";
import {
  asUnitBasis,
  isFocusProduct,
  type DeliveryLocation,
  type PriceUnitBasis,
  type TaxStatus,
} from "@/lib/price-consensus";

/**
 * ربات قیمت روز آهن آگرین.
 *
 * ۱) منابع فعال با آدرس امن عمومی را (با حفاظت SSRF و محدودیت اندازه/تغییرمسیر) می‌خواند،
 * ۲) ردیف‌های قیمت + متادیتای واحد/مالیات/محل تحویل را استخراج می‌کند،
 * ۳) با تطبیق چندشاخصه روی محصول و تنوع (ضخامت، ابعاد، پوشش، کارخانه، استاندارد) امتیاز می‌دهد،
 * ۴) به‌صورت غیرمخرب در صف `PENDING` برای تحلیل بازار ذخیره می‌کند؛ قیمت فروش را نمی‌نویسد.
 */

export type PriceBasis = PriceUnitBasis;

export type ExtractedQuote = {
  label: string;
  amount: number;
  basis: PriceBasis | null;
  taxStatus: TaxStatus;
  deliveryLocation: DeliveryLocation;
  parserVersion: string;
  declaredAt?: Date | null;
  declaredDateOnly?: boolean;
};

export type BotProduct = {
  id: string;
  productId?: string;
  variantId?: string | null;
  slug: string;
  name: string;
  categoryName?: string | null;
  manufacturer?: string | null;
  brand?: string | null;
  standard?: string | null;
  dimensions?: string | null;
  thicknessMm?: number | string | null;
  widthMm?: number | string | null;
  lengthMm?: number | string | null;
  unitOfSale?: string | null;
  isDefault?: boolean;
};

export type BotSourceResult = { name: string; url: string; count: number; error: string | null };
export type BotRunResult = {
  runId: string;
  total: number;
  matched: number;
  matchedFocus: number;
  datedFocus: number;
  sources: BotSourceResult[];
};

export { DEFAULT_PRICE_SOURCES, DEPRECATED_DEFAULT_SOURCE_URLS } from "@/lib/price-bot-sources";

export type SourceMetadataRule = {
  basis: PriceBasis;
  defaultTaxStatus: TaxStatus;
  defaultDeliveryLocation: DeliveryLocation;
};

export const SOURCE_BASIS: Record<string, PriceBasis> = {
  "ahanmelal.com": "KILO",
  "ahanonline.com": "KILO",
  "pivan.co": "KILO",
  "ahanprice.com": "KILO",
  "ahanbazar.com": "KILO",
  "markazeahan.com": "KILO",
};

export const SOURCE_METADATA: Record<string, SourceMetadataRule> = {
  "ahanmelal.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "ahanonline.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "pivan.co": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "ahanprice.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "ahanbazar.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "markazeahan.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
};

/**
 * کنترل عقلانی بازهٔ قیمت برای هر مبنا (تومان):
 * جلوگیری از ثبت قیمت شاخه‌ای ۱۹٫۵ میلیون تومانی به عنوان کیلویی، یا ثبت قیمت ۱۷۳ هزار تومانی به عنوان شاخه‌ای.
 */
export function sanitizeBasisWithAmount(basis: PriceBasis | null, amount?: number): PriceBasis | null {
  if (!basis || amount === undefined || !Number.isFinite(amount)) return basis;
  if (basis === "KILO" && amount > 3_500_000) return null;
  if ((basis === "BRANCH" || basis === "SHEET") && amount < 280_000) return null;
  return basis;
}

export function basisForSource(
  url: string,
  rowBasis: PriceBasis | null,
  pageBasis: PriceBasis | null,
  amount?: number,
): PriceBasis | null {
  if (rowBasis) {
    return sanitizeBasisWithAmount(rowBasis, amount);
  }
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    if (SOURCE_BASIS[host]) {
      const siteDefault = sanitizeBasisWithAmount(SOURCE_BASIS[host], amount);
      if (siteDefault) return siteDefault;
    }
  } catch {
    // نشانی نامعتبر
  }
  return sanitizeBasisWithAmount(pageBasis, amount);
}

export function sourceDefaultsFor(url: string): SourceMetadataRule | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    return SOURCE_METADATA[host] ?? null;
  } catch {
    return null;
  }
}

const KEYWORDS = [
  "میلگرد",
  "پروفیل",
  "قوطی",
  "ورق",
  "تیرآهن",
  "نبشی",
  "ناودانی",
  "لوله",
  "سپری",
  "تسمه",
  "ریل",
  "بیلت",
  "تختال",
  "گالوانیزه",
  "روغنی",
  "استیل",
  "آلومینیوم",
  "هاش",
];

const SHAPE_KEYWORDS = new Set([
  "میلگرد",
  "پروفیل",
  "قوطی",
  "ورق",
  "تیراهن",
  "هاش",
  "نبشی",
  "ناودانی",
  "لوله",
  "سپری",
  "تسمه",
  "ریل",
  "بیلت",
  "تختال",
]);

const NORMALIZED_KEYWORDS = new Set(
  KEYWORDS.map((w) => w.replace(/[أإآ]/g, "ا").replace(/\u064A/g, "ی").replace(/\u0643/g, "ک")),
);

const COATING_OR_TYPE_GROUPS = [
  ["سیاه", "st37", "st52", "گرم"],
  ["گالوانیزه"],
  ["روغنی", "سرد", "st12", "st13", "st14"],
  ["رنگی"],
  ["اسیدشویی", "اسید شویی"],
  ["عاجدار", "اجدار ورق"],
  ["فلاشینگ"],
  ["شیروانی", "سینوسی", "شادولاین", "کرکره"],
  ["اجدار", "a3", "a4", "a2"],
  ["ساده", "a1"],
  ["مبلی"],
  ["درزدار", "درز مستقیم"],
  ["مانیسمان", "مانسمان", "بدون درز"],
  ["استیل", "استنلس"],
  ["الومینیوم"],
  ["عرشه", "عرشه فولادی"],
  ["دکوراتیو", "طلایی", "pvd"],
] as const;

const KNOWN_MANUFACTURERS: { canonical: string; aliases: string[] }[] = [
  { canonical: "مبارکه", aliases: ["مبارکه", "فولاد مبارکه"] },
  { canonical: "کاویان", aliases: ["کاویان", "فولاد کاویان"] },
  { canonical: "اکسین", aliases: ["اکسین", "اکسین اهواز"] },
  { canonical: "گیلان", aliases: ["گیلان", "فولاد گیلان"] },
  { canonical: "هفت الماس", aliases: ["هفت الماس"] },
  { canonical: "ذوب اهن", aliases: ["ذوب اهن", "اصفهان ذوب", "ذوبی"] },
  { canonical: "کویر", aliases: ["کویر", "کویر کاشان"] },
  { canonical: "میانه", aliases: ["میانه", "اذربایجان میانه"] },
  { canonical: "بناب", aliases: ["بناب", "شاهین بناب", "ظفر بناب"] },
  { canonical: "ایین صنعت", aliases: ["ایین صنعت"] },
  { canonical: "صبا", aliases: ["صبا", "صبا پروفیل"] },
  { canonical: "جهان پروفیل", aliases: ["جهان پروفیل", "جهان"] },
  { canonical: "تهران شرق", aliases: ["تهران شرق"] },
  { canonical: "سپاهان", aliases: ["سپاهان", "فولاد سپاهان"] },
  { canonical: "نیشابور", aliases: ["نیشابور", "فولاد خراسان"] },
  { canonical: "اهواز", aliases: ["اهواز", "گروه ملی"] },
  { canonical: "فولاد غرب", aliases: ["فولاد غرب"] },
  { canonical: "فایکو", aliases: ["فایکو"] },
];

const KNOWN_STANDARDS = [
  "st37",
  "st52",
  "st12",
  "st13",
  "st14",
  "a1",
  "a2",
  "a3",
  "a4",
  "s235",
  "s355",
  "ipe",
  "ipb",
  "hea",
  "heb",
  "201",
  "304",
  "316",
  "430",
  "a516",
  "a283",
  "a131",
  "ck45",
  "mo40",
  "st44",
] as const;

const GRADE_OR_STANDARD_TOKEN_SET = new Set<string>([
  ...KNOWN_STANDARDS,
  "a283",
  "a516",
  "a131",
  "ck45",
  "a53",
  "a106",
  "pvd",
]);

const STOPWORDS = new Set([
  "قیمت",
  "روز",
  "امروز",
  "هر",
  "کیلو",
  "کیلوگرم",
  "تن",
  "شاخه",
  "برگ",
  "شیت",
  "رول",
  "تومان",
  "ریال",
  "کارخانه",
  "کارگاه",
  "شرکت",
  "تولید",
  "نوع",
  "سایز",
  "اهن",
  "فروش",
  "خرید",
  "لیست",
  "جدول",
  "تغییر",
  "ثابت",
  "افزایش",
  "کاهش",
  "ضخامت",
  "میل",
  "میلی",
  "میلیمتر",
  "mm",
  "سانت",
  "سانتی",
  "سانتیمتر",
  "اینچ",
  "عرض",
  "طول",
  "رده",
  "گرید",
  "انالیز",
  "برش",
  "خورده",
  "متری",
  "متر",
  "بنگاه",
  "انبار",
  "در",
  "با",
  "و",
  "از",
  "به",
  "بر",
  "این",
  "ان",
]);

export const FETCH_TIMEOUT_MS = 15_000;
/** هر منبع حداکثر دو بار خوانده می‌شود (تلاش اول + یک تلاش دوباره برای خطای گذرا) */
const FETCH_ATTEMPTS = 2;
const FETCH_RETRY_DELAY_MS = 800;
const MIN_FETCH_BUDGET_MS = 1_500;
const DNS_TIMEOUT_MS = 4_000;
/** بیشترین زمان یک منبع در بدترین حالت: دو تایم‌اوت کامل + فاصلهٔ تلاش دوباره */
export const SOURCE_WORST_CASE_MS = FETCH_TIMEOUT_MS * FETCH_ATTEMPTS + FETCH_RETRY_DELAY_MS + 400;
/** تعداد درخواست هم‌زمان منابع در یک اجرا */
export const FETCH_CONCURRENCY = 13;
/**
 * بیشترین درخواست هم‌زمان به یک دامنه. منابع یک سایت (مثلاً ۱۵ صفحهٔ آهن پرایس) اگر هم‌زمان خوانده شوند
 * سایت مبدأ کند می‌شود یا محدودیت نرخ می‌گذارد، چند تایم‌اوت پشت‌سرهم رخ می‌دهد و بعد از
 * MAX_HOST_FAILURES_PER_RUN بقیهٔ صفحه‌های همان دامنه کلاً رد می‌شوند.
 */
export const PER_HOST_CONCURRENCY = 2;
/**
 * سقف زمانی کل اجرای ربات؛ باید کمتر از مهلت Nginx (۱۲۰ ثانیه) و `curl --max-time 120` بماند.
 * با منابع پیش‌فرض فعلی و ۱۳ درخواست هم‌زمان، بدترین حالت (همهٔ منابع تا تایم‌اوت) هم
 * داخل این بودجه می‌ماند؛ تست `price-bot.test.ts` همین شرط را بررسی می‌کند.
 */
export const PRICE_BOT_RUN_BUDGET_MS = 105_000;
/**
 * اجرای زمان‌بند داخلی سرور (۱۰ تا ۱۵ تهران) پشت Nginx نیست و سقف ۱۲۰ ثانیه ندارد.
 * از VPS بعضی سایت‌ها (آهن ملل، آهن بازار، مرکزآهن) گاهی بیش از ۱۵ ثانیه طول می‌کشند و
 * با مهلت کوتاه هر روز تایم‌اوت می‌شدند؛ برای اجرای داخلی مهلت هر صفحه و کل اجرا بیشتر است.
 */
export const INTERNAL_FETCH_TIMEOUT_MS = 40_000;
export const INTERNAL_PRICE_BOT_RUN_BUDGET_MS = 360_000;
/**
 * اگر چند صفحهٔ یک دامنه در یک اجرا خطای اتصال بدهد، بقیهٔ صفحه‌های همان دامنه
 * در این اجرا بررسی نمی‌شوند تا بودجهٔ زمان صرف دامنهٔ مرده نشود.
 */
const MAX_HOST_FAILURES_PER_RUN = 3;
/** قفل باید از طولانی‌ترین اجرا (اجرای داخلی) بیشتر بماند تا اجرای دوم هم‌زمان شروع نشود. */
const BOT_LOCK_MAX_AGE_MS = INTERNAL_PRICE_BOT_RUN_BUDGET_MS + 60_000;
const MAX_RESPONSE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_REDIRECTS = 3;
const MAX_QUOTES_PER_SOURCE = 500;
const MIN_AMOUNT_TOMAN = 5_000;
const MAX_AMOUNT_TOMAN = 500_000_000;
export const MIN_MATCH_SCORE = 3;
export const MANUAL_MATCH_SCORE = 99;
export const WEAK_MATCH_SCORE = 1;

function stripTags(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&#x2F;/gi, "/")
    .replace(/&#\d+;/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanLabel(input: string): string {
  return stripTags(input)
    .replace(/^[\s|:•\-–]+/, "")
    .replace(/[\s|:•\-–]+$/, "")
    .slice(0, 220);
}

function hasKeyword(label: string): boolean {
  const norm = label.replace(/\u064A/g, "ی").replace(/\u0643/g, "ک").replace(/\u200c/g, " ");
  return KEYWORDS.some((word) => norm.includes(word));
}

function parseAmount(raw: string): number | null {
  const clean = toEnglishDigits(raw).trim();
  // Only an integer or standard thousands grouping is a valid toman amount.
  // Never delete decimal separators, signs or arbitrary characters.
  if (!/^\d+$/.test(clean) && !/^\d{1,3}([,٬])\d{3}(?:\1\d{3})*$/.test(clean)) return null;
  const value = Number(clean.replace(/[,٬]/g, ""));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** تبدیل دقیق تاریخ شمسی (مثلاً 1405/09/18) به Date میلادی برای پالایش ردیف‌های قدیمی */
export function jalaliToDate(raw: string): Date | null {
  const m = toEnglishDigits(raw).match(/\b(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})\b/);
  if (!m) return null;
  const jy = Number(m[1]);
  const jm = Number(m[2]);
  const jd = Number(m[3]);
  if (jm < 1 || jm > 12 || jd < 1 || jd > 31) return null;

  let gy = jy <= 979 ? 621 : 1600;
  const jy2 = jy <= 979 ? jy : jy - 979;
  let days =
    365 * jy2 +
    Math.floor(jy2 / 33) * 8 +
    Math.floor(((jy2 % 33) + 3) / 4) +
    78 +
    jd +
    (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
  gy += 400 * Math.floor(days / 146097);
  days %= 146097;
  if (days > 36524) {
    gy += 100 * Math.floor(--days / 36524);
    days %= 36524;
    if (days >= 365) days += 1;
  }
  gy += 4 * Math.floor(days / 1461);
  days %= 1461;
  if (days > 365) {
    gy += Math.floor((days - 1) / 365);
    days = (days - 1) % 365;
  }
  const salA = [0, 31, (gy % 4 === 0 && gy % 100 !== 0) || gy % 400 === 0 ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  let gm = 0;
  let gd = days + 1;
  for (gm = 1; gm <= 12 && gd > salA[gm]; gm += 1) {
    gd -= salA[gm];
  }
  // Date-only sources are stored as an anchor in the named market day, not
  // as an attested clock time. Round trip rejects impossible Jalali dates.
  const day = new Date(Date.UTC(gy, gm - 1, gd, 12, 0, 0));
  const parts = new Intl.DateTimeFormat("en-u-ca-persian", {
    timeZone: "Asia/Tehran", year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(day);
  const number = (type: "year" | "month" | "day") => Number(parts.find((part) => part.type === type)?.value);
  return number("year") === jy && number("month") === jm && number("day") === jd ? day : null;
}

const KILO_BASIS_WORDS = ["کیلو", "کیلوگرم", "کیلویی", "kg"];
const TON_BASIS_WORDS = ["تن", "ton"];
const SHEET_BASIS_WORDS = ["برگ", "شیت"];
const BRANCH_BASIS_WORDS = ["شاخه"];
const METER_BASIS_WORDS = ["متر"];
const GENERIC_UNIT_WORDS = ["عدد", "بسته", "حلقه", "تخته"];

const ALL_BASIS_WORDS = [
  ...KILO_BASIS_WORDS,
  ...TON_BASIS_WORDS,
  ...SHEET_BASIS_WORDS,
  ...BRANCH_BASIS_WORDS,
  ...METER_BASIS_WORDS,
  ...GENERIC_UNIT_WORDS,
];
const BASIS_WORDS_PATTERN = ALL_BASIS_WORDS.join("|");

/**
 * تشخیص دقیق مبنای قیمت:
 * عبارات توصیف طول/حالت محصول مثل «شاخه ۶ متری» یا «شیت/رول» در نام کالا مبنای قیمت نیستند.
 */
export function detectBasis(text: string): PriceBasis | null {
  const sanitized = normalizeFa(text)
    .replace(/(?:طول\s+)?شاخه\s+\d+(?:\.\d+)?\s*(?:متری|متر)(?=\s|$)/g, " ")
    .replace(/(?:^|\s)طول\s+شاخه(?=\s|$)/g, " ");
  const tokens = new Set(sanitized.split(" ").filter(Boolean));
  const matched: PriceBasis[] = [];
  if (KILO_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("KILO");
  if (TON_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("TON");
  if (SHEET_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("SHEET");
  if (BRANCH_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("BRANCH");
  if (METER_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("METER");
  if (GENERIC_UNIT_WORDS.some((w) => tokens.has(w))) matched.push("UNIT");

  // در بازار ورق، واژهٔ «شیت» کنار «کیلوگرم» حالت تحویل (برش‌خورده در برابر رول) است، نه مبنای قیمت
  if (matched.includes("KILO") && matched.includes("SHEET") && !tokens.has("برگ")) {
    return "KILO";
  }
  if (matched.length !== 1) return null;
  return matched[0];
}

export function detectTaxStatus(text: string): TaxStatus {
  const clean = normalizeFa(text);
  if (/(بدون ارزش افزوده|بدون مالیات|غیر\s*شامل\s+(?:ارزش افزوده|مالیات))/.test(clean)) {
    return "EXCLUDED";
  }
  if (/(با ارزش افزوده|شامل ارزش افزوده|با مالیات|شامل مالیات|با احتساب ارزش افزوده)/.test(clean)) {
    return "INCLUDED";
  }
  return "UNKNOWN";
}

export function detectDeliveryLocation(text: string): DeliveryLocation {
  const clean = normalizeFa(text);
  if (/(انبار تهران|بنگاه تهران|بنگاه شاداباد|شاداباد|انبار اختصاصی پیوان|اهن مکان)/.test(clean)) {
    return "TEHRAN_WAREHOUSE";
  }
  if (
    /(درب کارخانه|تحویل کارخانه|(?:^|\s)کارخانه(?:\s|$))/.test(clean)
  ) {
    return "FACTORY";
  }
  if (/(?:^|\s)بنگاه(?:\s|$)/.test(clean)) {
    return "TEHRAN_WAREHOUSE";
  }
  if (/(تحویل مقصد|محل پروژه)/.test(clean)) return "DESTINATION";
  return "UNKNOWN";
}

export function detectPageBasis(html: string): PriceBasis | null {
  const text = normalizeFa(stripTags(html));
  const nearPrice = new RegExp(
    `قیمت[^.]{0,160}(?:${BASIS_WORDS_PATTERN})|(?:${BASIS_WORDS_PATTERN})[^.]{0,160}قیمت`,
    "g",
  );
  for (const match of text.matchAll(nearPrice)) {
    const basis = detectBasis(match[0]);
    if (basis) return basis;
  }
  return null;
}

function pushQuote(
  out: ExtractedQuote[],
  seen: Set<string>,
  label: string,
  rawAmount: string,
  rowText: string,
  parserVersion: string,
  overrides: {
    basis?: PriceBasis | null;
    taxStatus?: TaxStatus;
    deliveryLocation?: DeliveryLocation;
    declaredAt?: Date | null;
    declaredDateOnly?: boolean;
  } = {},
) {
  if (out.length >= MAX_QUOTES_PER_SOURCE) return;
  const cleaned = cleanLabel(label);
  if (!cleaned || !hasKeyword(cleaned)) return;
  const parsed = parseAmount(rawAmount);
  if (parsed == null) return;
  const amount = /ریال/.test(rowText) ? Math.round(parsed / 10) : parsed;
  if (amount < MIN_AMOUNT_TOMAN || amount > MAX_AMOUNT_TOMAN) return;

  const detectedBasis = overrides.basis ?? detectBasis(rowText) ?? detectBasis(cleaned);
  const basis = sanitizeBasisWithAmount(detectedBasis, amount);

  const key = `${cleaned}|${amount}`;
  if (seen.has(key)) return;
  seen.add(key);
  out.push({
    label: cleaned,
    amount,
    basis,
    taxStatus: overrides.taxStatus ?? detectTaxStatus(rowText),
    deliveryLocation: overrides.deliveryLocation ?? detectDeliveryLocation(rowText),
    parserVersion,
    declaredAt: overrides.declaredAt ?? null,
    declaredDateOnly: overrides.declaredDateOnly ?? false,
  });
}

function labelBefore(html: string, index: number): string {
  const window = html.slice(Math.max(0, index - 900), index);
  const paragraphs = [...window.matchAll(/<p[^>]*>([\s\S]{1,300}?)<\/p>/gi)];
  for (let i = paragraphs.length - 1; i >= 0; i -= 1) {
    const text = stripTags(paragraphs[i][1]);
    if (text && hasKeyword(text)) return text;
  }
  return "";
}

function amountFromLine(line: string): string | null {
  if (!hasKeyword(line) || line.length > 180) return null;
  if (/تماس|تلفن|مشاوره|شماره\s*تماس/.test(line)) return null;
  // شماره استانداردهایی مثل EN 10029 یا شماره تلفن (021 / 09) نباید قیمت تلقی شوند
  const withoutStandardsAndPhones = toEnglishDigits(line)
    .replace(/\b(?:en|din|astm|isiri|api)\s*\d{4,6}\b/gi, " ")
    .replace(/\b0(?:21|9\d)\d{4,9}\b/g, " ");
  const amounts = [...withoutStandardsAndPhones.matchAll(/(?<![\d.,٬٫\-+])(?:\d{1,3}(?:[,٬]\d{3})+|\d{5,})(?![\d.,٬٫])/g)];
  if (!amounts.length) return null;
  return amounts[amounts.length - 1][0];
}

function stripTagsPreservingBreaks(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#\d+;/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[ \t\u00a0]+/g, " ");
}

function htmlToLines(html: string): string[] {
  const withBreaks = html.replace(/<\/(p|div|li|td|th|tr|h[1-6]|section|article)>/gi, "\n");
  return stripTagsPreservingBreaks(withBreaks)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

export function extractQuotes(html: string): ExtractedQuote[] {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();

  const spanPattern = /<span[^>]*>([\s\S]{1,40}?)<\/span>[\s\S]{0,160}?<span[^>]*>\s*(ریال|تومان)\s*<\/span>/gi;
  for (const match of cleaned.matchAll(spanPattern)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const index = match.index ?? 0;
    const label = labelBefore(cleaned, index);
    if (!label) continue;
    pushQuote(out, seen, label, match[1], match[2], "generic-v2");
  }

  for (const row of cleaned.matchAll(/<tr[^>]*>([\s\S]{1,2000}?)<\/tr>/gi)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)]
      .map((cell) => stripTags(cell[1]))
      .filter(Boolean);
    if (cells.length < 2) continue;
    const line = cells.join(" | ");
    const amount = amountFromLine(line);
    if (amount) pushQuote(out, seen, line, amount, line, "generic-v2");
  }

  if (out.length < 5) {
    for (const line of htmlToLines(cleaned)) {
      if (out.length >= MAX_QUOTES_PER_SOURCE) break;
      const amount = amountFromLine(line);
      if (amount) pushQuote(out, seen, line, amount, line, "generic-v2");
    }
  }

  return out;
}

function detectPageProductContext(html: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const contextText = stripTags(`${h1Match?.[1] ?? ""} ${titleMatch?.[1] ?? ""}`)
    .replace(/\u064A/g, "ی")
    .replace(/\u0643/g, "ک")
    .replace(/\u200c/g, " ");

  // صفحهٔ عرشه (مثلاً آهن پرایس «قیمت عرشه فولادی») ردیف‌هایی بدون کلمهٔ «ورق» دارد؛ بدون این زمینه همه رد می‌شدند.
  if (/عرشه/.test(contextText)) return "ورق عرشه فولادی";
  if (/ورق\s*گالوانیزه\s*رنگی|ورق\s*رنگی/.test(contextText)) return "ورق رنگی";
  if (/ورق\s*گالوانیزه/.test(contextText)) return "ورق گالوانیزه";
  if (/ورق\s*روغنی/.test(contextText)) return "ورق روغنی";
  if (/ورق\s*استیل/.test(contextText)) return "ورق استیل";
  if (/ورق\s*سیاه|st37|ورق\s*st37/i.test(contextText)) return "ورق سیاه";
  if (/ورق\s*آجدار|ورق\s*عاجدار/.test(contextText)) return "ورق عاجدار";
  if (/تیرآهن\s*هاش|هاش|ipb|hea|heb/i.test(contextText)) return "تیرآهن IPB";
  if (/تیرآهن/.test(contextText)) return "تیرآهن";
  if (/میلگرد\s*ساده/.test(contextText)) return "میلگرد ساده";
  if (/میلگرد/.test(contextText)) return "میلگرد آجدار";
  if (/پروفیل\s*استیل/.test(contextText)) return "پروفیل استیل";
  if (/پروفیل|قوطی/.test(contextText)) return "پروفیل";
  if (/لوله\s*(?:بدون درز|مانیسمان|مانسمان)/.test(contextText)) return "لوله بدون درز";
  if (/لوله/.test(contextText)) return "لوله";
  if (/نبشی/.test(contextText)) return "نبشی";
  if (/ناودانی/.test(contextText)) return "ناودانی";
  return KEYWORDS.find((keyword) => contextText.includes(keyword)) ?? "";
}

function parseAhanOnline(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  const trs = [...html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)];

  if (trs.length > 0) {
    let dateColumn = -1;
    let previousRowEnd = 0;
    for (let i = 0; i < trs.length; i += 1) {
      if (out.length >= MAX_QUOTES_PER_SOURCE) break;
      const row = trs[i];
      const rowStart = row.index ?? 0;
      if (/<\/?table\b/i.test(html.slice(previousRowEnd, rowStart))) dateColumn = -1;
      previousRowEnd = rowStart + row[0].length;
      const trHtml = row[1];
      const cells = [...trHtml.matchAll(/<t([dh])\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)];
      if (cells.some((cell) => cell[1].toLowerCase() === "h")) {
        const dates = cells.flatMap((cell, index) =>
          cell[1].toLowerCase() === "h" &&
          /^(?:تاریخ|زمان)\s*(?:به[\s‌]*روز|بروز)[\s‌]*رسانی$/.test(stripTags(cell[2]))
            ? [index] : [],
        );
        dateColumn = dates.length === 1 ? dates[0] : -1;
      }
      const priceMatch = trHtml.match(/data-price="\d+"[^>]*>\s*([\d۰-۹,٬.]{3,})\s*</);
      if (!priceMatch) continue;

      // Prefer the current row; the legacy markup puts the name in the following detail row.
      const sameRowName = trHtml.match(/data-name="([^"]{2,160})"/)?.[1];
      const nextRow = trs[i + 1];
      const nextTrHtml = nextRow && !/<\/?table\b/i.test(html.slice(previousRowEnd, nextRow.index))
        ? nextRow[1] : "";
      const nextIsDetailRow = Boolean(nextTrHtml && !/data-price="\d+"/.test(nextTrHtml));
      const nextRowName = nextIsDetailRow ? nextTrHtml.match(/data-name="([^"]{2,160})"/)?.[1] : undefined;
      const productName = (sameRowName ?? nextRowName ?? "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
      if (!productName) continue;

      const cellTexts = cells.map((cell) => stripTags(cell[2]));
      const unitCell = cellTexts.find((c) => /^(?:کیلوگرم|کیلو|شاخه|برگ|متر|تن|عدد)$/.test(c));
      const rowBasis = unitCell ? detectBasis(unitCell) : null;

      const cellsJoined = cellTexts.join(" | ");
      const cellDelivery = detectDeliveryLocation(cellsJoined);
      const deliveryLocation =
        cellDelivery !== "UNKNOWN" ? cellDelivery : detectDeliveryLocation(productName);
      // The new table puts the declaration in a dedicated column on the price row.
      // Keep blank cells in the column offsets. Never infer freshness from the page title.
      const currentDate = cellTexts[dateColumn] ?? "";
      const dateOnly = /^(1[34]\d{2}[/-]\d{1,2}[/-]\d{1,2})(?:\s*\((?:امروز|دیروز)\))?$/;
      const inlineDate = dateOnly.exec(toEnglishDigits(currentDate))?.[1];
      const linkedDetail = nextRowName && (!sameRowName || sameRowName === nextRowName);
      const legacyDate = linkedDetail
        ? /(?:به[\s‌]*روز|بروز)[\s‌]*رسانی\s*[:：]\s*(1[34]\d{2}[/-]\d{1,2}[/-]\d{1,2})\b/
          .exec(toEnglishDigits(stripTags(nextTrHtml)))?.[1]
        : undefined;
      const declaredAt = jalaliToDate((dateColumn >= 0 ? inlineDate : legacyDate) ?? "");

      pushQuote(out, seen, productName, priceMatch[1], `${productName} | ${cellsJoined}`, "ahanonline-v3", {
        basis: rowBasis,
        taxStatus: "EXCLUDED",
        deliveryLocation,
        declaredAt,
        declaredDateOnly: Boolean(declaredAt),
      });
    }
    if (out.length > 0) return out;
  }

  // پشتیبان در صورت نبودن ساختار جدولی <tr>
  const names = [...html.matchAll(/data-name="([^"]{2,160})"/g)];
  let nameIndex = -1;
  for (const price of html.matchAll(/data-price="\d+"[^>]*>\s*([\d۰-۹,٬.]{3,})\s*</g)) {
    const index = price.index ?? 0;
    while (nameIndex + 1 < names.length && (names[nameIndex + 1].index ?? 0) < index) nameIndex += 1;
    if (nameIndex < 0) continue;
    const productName = names[nameIndex][1];
    pushQuote(out, seen, productName, price[1], productName, "ahanonline-v3", {
      taxStatus: "EXCLUDED",
      deliveryLocation: detectDeliveryLocation(productName),
    });
  }

  return out;
}

// Extract the physical grid columns, including empty cells and secondary CSS classes.
// The markup mixes quoted and unquoted class attributes (class="th" and class=th).
function ahanMelalGridCells(html: string, token: "td" | "th"): string[] {
  return [...html.matchAll(/<div\b([^>]*)>([\s\S]*?)<\/div>/gi)]
    .filter((match) => {
      const classValue = match[1].match(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const classes = (classValue?.[1] ?? classValue?.[2] ?? classValue?.[3] ?? "").split(/\s+/);
      return classes.includes(token);
    })
    .map((match) => stripTags(match[2]));
}

function matchingGridDivEnd(html: string, from: number): number | null {
  const divs = /<\/?div\b[^>]*>/gi;
  divs.lastIndex = from;
  let depth = 1;
  for (let tag = divs.exec(html); tag; tag = divs.exec(html)) {
    depth += tag[0].startsWith("</") ? -1 : 1;
    if (depth === 0) return tag.index;
  }
  return null;
}

function parseAhanMelal(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  const pageContext = detectPageProductContext(html);
  const rows = [...html.matchAll(/<div\b[^>]*\bclass="tr trbody[^"]*"[^>]*>/gi)];
  const groups = [...html.matchAll(/<div\b[^>]*\bdata-table-title="[^"]*"[^>]*>/gi)];
  let groupIndex = -1;
  let groupDate: Date | null = null;
  let groupEnd = -1;
  let dateColumn = -1;

  for (let index = 0; index < rows.length; index += 1) {
    const row = rows[index];
    const rowOffset = row.index ?? 0;
    while ((groups[groupIndex + 1]?.index ?? Infinity) < rowOffset) {
      groupIndex += 1;
      const group = groups[groupIndex];
      const start = (group.index ?? 0) + group[0].length;
      groupEnd = matchingGridDivEnd(html, start) ?? -1;
      const preamble = rowOffset < groupEnd ? html.slice(start, rowOffset) : "";
      const dateLabel = preamble.match(/<p\b[^>]*\bclass\s*=\s*(?:"updatedate"|'updatedate'|updatedate)[^>]*>([\s\S]*?)<\/p>/i)?.[1];
      const datedHeader = dateLabel && toEnglishDigits(stripTags(dateLabel))
        .match(/^آخرین\s+(?:به[\s‌]*روز|بروز)[\s‌]*رسانی\s*[:：]\s*(1[34]\d{2}\/\d{1,2}\/\d{1,2})(?:\s+ساعت\s+\d{1,2}:\d{2}(?::\d{2})?)?$/)?.[1];
      groupDate = datedHeader ? jalaliToDate(datedHeader) : null;
      const header = preamble.split(/<div\b[^>]*\bclass="tr gridHeader"[^>]*>/i)[1] ?? "";
      const dateColumns = ahanMelalGridCells(header, "th").flatMap((title, col) =>
        /^(?:تاریخ\s*)?(?:به[\s‌]*روز|بروز)[\s‌]*رسانی$/.test(title) ? [col] : [],
      );
      dateColumn = dateColumns.length === 1 ? dateColumns[0] : -1;
    }
    const rowContent = rowOffset + row[0].length;
    const nextBoundary = Math.min(rows[index + 1]?.index ?? html.length, groups[groupIndex + 1]?.index ?? html.length);
    const chunk = html.slice(rowContent, Math.min(matchingGridDivEnd(html, rowContent) ?? nextBoundary, nextBoundary));
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const price = chunk.match(/priceText"?[^>]*>\s*([\d۰-۹,٬.]+)\s*</);
    if (!price) continue;
    const cells = [...chunk.matchAll(/class="?td"?[^>]*>([\s\S]{1,300}?)<\/div>/g)].map((cell) =>
      stripTags(cell[1]),
    );
    const nameCell = cells.find((text) => text && hasKeyword(text));
    if (!nameCell) continue;

    // ترکیب عنوان، ابعاد/استاندارد و حالت بدون ردیف‌شماره و تاریخ
    const meaningfulCells = cells.filter(
      (c, idx) => c && !(idx === 0 && /^\d+$/.test(c)) && !/^\d{4}\/\d{1,2}\/\d{1,2}$/.test(toEnglishDigits(c)),
    );
    let label = meaningfulCells.join(" | ");
    if (
      pageContext &&
      ((pageContext.startsWith("ورق ") && !/(?:سیاه|گالوانیزه|روغنی|رنگی|استیل|عاجدار|آجدار)/.test(label)) ||
        !hasKeyword(nameCell))
    ) {
      label = `${pageContext} ${label}`;
    }

    const unitCell = cells.find((c) => /^(?:کیلوگرم|کیلو|شاخه|برگ|متر|تن|عدد)$/.test(c));
    const inGroup = rowOffset < groupEnd;
    const dateCell = groupIndex >= 0
      ? (inGroup ? ahanMelalGridCells(chunk, "td")[dateColumn] ?? "" : "")
      : cells.find((cell) => /^1[34]\d{2}\/\d{1,2}\/\d{1,2}$/.test(toEnglishDigits(cell))) ?? "";
    // The relative label is resolved only against this table's absolute declaration;
    // a cached page saying «امروز» can therefore never become current by itself.
    const normalizedDate = toEnglishDigits(dateCell);
    const declaredAt = inGroup && dateColumn >= 0 && normalizedDate === "امروز"
      ? groupDate
      : /^1[34]\d{2}\/\d{1,2}\/\d{1,2}$/.test(normalizedDate) ? jalaliToDate(normalizedDate) : null;

    pushQuote(out, seen, label, price[1], `${label} ${chunk}`, "ahanmelal-v3", {
      basis: unitCell ? detectBasis(unitCell) : undefined,
      taxStatus: "EXCLUDED",
      deliveryLocation: detectDeliveryLocation(cells.join(" ")),
      declaredAt,
      declaredDateOnly: Boolean(declaredAt),
    });
  }

  return out.length >= 3 ? out : extractQuotes(html);
}

function findPivanTableHeading(html: string, tableIndex: number): string {
  const before = html.slice(Math.max(0, tableIndex - 1500), tableIndex);
  const parts = [...before.matchAll(/>([^<]{3,140})</g)]
    .map((m) => stripTags(m[1]))
    .filter(Boolean);
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const p = parts[i];
    if (/آخرین بروزرسانی|ساعت:|^\d+$/.test(p)) continue;
    if (hasKeyword(p) || /ضخامت|فولاد|مبارکه|ذوب|گالوانیزه|روغنی|سیاه/.test(p)) {
      return p;
    }
  }
  return "";
}

// The provider places the update timestamp in the header of each price table,
// not in the dated SEO summary. Never carry it over into another table.
function pivanTableDeclaredAt(leadIn: string): Date | null {
  const marker = [...leadIn.matchAll(/<div\b[^>]*\bdata-table-name="[^"]+"[^>]*>/gi)].at(-1);
  if (!marker) return null;
  const header = leadIn.slice((marker.index ?? 0) + marker[0].length);
  const clocks = [...header.matchAll(/<time\b[^>]*\bdatetime="([^"]+)"[^>]*>([\s\S]*?)<\/time>/gi)];
  if (clocks.length !== 1 || !/بروزرسانی|به[\s‌]*روزرسانی/.test(stripTags(clocks[0][2]))) return null;
  const iso = clocks[0][1].replace(/\+00:00$/, "Z");
  if (!/^20\d{2}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(iso)) return null;
  const time = new Date(iso);
  return Number.isFinite(time.getTime()) && time.toISOString() === iso.replace(/Z$/, ".000Z") ? time : null;
}

function parsePivan(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  const pageSubtype = detectPageProductContext(html);

  let previousTableEnd = 0;
  for (const tableMatch of html.matchAll(/<table\b([^>]*)>([\s\S]*?)<\/table>/gi)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const tableIndex = tableMatch.index ?? 0;
    const datedPriceTable = /\bclass="[^"]*\btablePrice\b/.test(tableMatch[1]);
    const tableDate = datedPriceTable
      ? pivanTableDeclaredAt(html.slice(Math.max(previousTableEnd, tableIndex - 5000), tableIndex))
      : null;
    previousTableEnd = tableIndex + tableMatch[0].length;
    const tableHeading = findPivanTableHeading(html, tableIndex);
    const rows = [...tableMatch[2].matchAll(/<tr[^>]*>([\s\S]{0,3000}?)<\/tr>/gi)];
    if (rows.length < 2) continue;

    let headers: string[] = [];
    for (const row of rows) {
      if (out.length >= MAX_QUOTES_PER_SOURCE) break;
      const ths = [...row[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => stripTags(m[1]));
      if (ths.length >= 3) {
        headers = ths;
        continue;
      }

      const rawCells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => m[1]);
      if (rawCells.length < 4) continue;
      const cells = rawCells.map((raw) => stripTags(raw));
      if (cells.some((c) => c === "واحد" || c === "قیمت (تومان)" || c === "قیمت(تومان)")) continue;

      const priceColIdx = headers.findIndex((h) => /^قیمت\s*\(\s*تومان\s*\)$/.test(h));
      const unitColIdx = headers.findIndex((h) => h.includes("واحد"));
      const deliveryColIdx = headers.findIndex((h) => h.includes("تحویل"));

      // حذف قیمت با مالیات پنهان (display:none) در ستون قیمت پیوان
      const priceRawHtml = rawCells[priceColIdx];
      if (!priceRawHtml) continue;
      const taxFree = [...priceRawHtml.matchAll(/<span\b[^>]*\bclass="[^"]*\bex-tax\b[^"]*"[^>]*>([\s\S]*?)<\/span>/gi)];
      if (taxFree.length > 1 || (!taxFree.length && /\bin-tax\b/.test(priceRawHtml))) continue;
      const visiblePriceHtml = priceRawHtml.replace(/<[^>]*display\s*:\s*none[^>]*>[\s\S]*?<\/[^>]+>/gi, " ");
      const rawAmount = toEnglishDigits(stripTags(taxFree[0]?.[1] ?? visiblePriceHtml)).trim();
      if (!/^(?:\d{1,3}(?:[,٬]\d{3})+|\d{5,})$/.test(rawAmount)) continue;

      const descriptiveCells = cells.filter((_, idx) => {
        if (idx === priceColIdx) return false;
        const h = headers[idx] ?? "";
        if (h.includes("نوسان") || h.includes("نمودار") || h.includes("وزن")) return false;
        return Boolean(cells[idx]);
      });

      const prefixParts = [pageSubtype, tableHeading].filter(Boolean);
      const prefix = prefixParts.join(" ");
      const baseLine = descriptiveCells.join(" | ");
      const fullLabel = prefix && !baseLine.includes(pageSubtype) ? `${prefix} | ${baseLine}` : baseLine;

      const rowUnitText = unitColIdx >= 0 ? cells[unitColIdx] ?? "" : "";
      const rowDeliveryText = deliveryColIdx >= 0 ? cells[deliveryColIdx] ?? "" : cells.join(" ");

      const basis = rowUnitText ? detectBasis(rowUnitText) : null;
      pushQuote(out, seen, fullLabel, rawAmount, `${fullLabel} ${rowUnitText} ${rowDeliveryText}`, "pivan-v4", {
        basis,
        taxStatus: taxFree.length ? "EXCLUDED" : "UNKNOWN",
        deliveryLocation: detectDeliveryLocation(rowDeliveryText),
        declaredAt: taxFree.length && basis ? tableDate : null,
      });
    }
  }

  return out;
}

function parseAhanPrice(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  const pageSubtype = detectPageProductContext(html);

  const parsedRows: {
    label: string;
    rawAmount: string;
    basis: PriceBasis | null;
    declaredAt: Date | null;
    rowText: string;
  }[] = [];
  let maxDateMs = 0;

  for (const tableMatch of html.matchAll(/<table[^>]*>([\s\S]*?)<\/table>/gi)) {
    const rows = [...tableMatch[1].matchAll(/<tr[^>]*>([\s\S]{0,3000}?)<\/tr>/gi)];
    let headers: string[] = [];

    for (const row of rows) {
      const ths = [...row[1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((m) => stripTags(m[1]));
      if (ths.length >= 3) {
        headers = ths;
        continue;
      }
      const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)].map((m) => stripTags(m[1]));
      if (cells.length < 3) continue;

      const priceIdx = headers.findIndex(
        (h) => !h.includes("نوسان") && (/قیمت|به\s*شاخه|به\s*کیلوگرم|به\s*برگ/.test(h) || h.includes("تومان")),
      );
      const specIdx = headers.findIndex((h) => h.includes("مشخصات") || h.includes("محصول"));
      const stdIdx = headers.findIndex((h) => h.includes("استاندارد"));
      const dateIdx = headers.findIndex((h) => h.includes("تاریخ"));
      if (priceIdx < 0 || !cells[priceIdx]) continue;

      const priceAmounts = [...toEnglishDigits(cells[priceIdx]).matchAll(/(?<![\d.,٬٫\-+])(?:\d{1,3}(?:[,٬]\d{3})+|\d{5,})(?![\d.,٬٫])/g)];
      if (!priceAmounts.length) continue;

      const priceHeader = headers[priceIdx] ?? "";
      const basis = detectBasis(priceHeader);
      const currencyText = `${priceHeader} ${cells[priceIdx]}`;
      const currency = /ریال/.test(currencyText) ? "ریال" : /تومان/.test(currencyText) ? "تومان" : "";
      if (/ریال/.test(currencyText) && /تومان/.test(currencyText)) continue;
      const specText = specIdx >= 0 ? cells[specIdx] ?? "" : cells.slice(0, priceIdx).join(" ");
      const stdText = stdIdx >= 0 ? cells[stdIdx] ?? "" : "";
      const baseLabel = [specText, stdText].filter(Boolean).join(" ").replace(/^قیمت\s+/, "");
      const subtypeTail = pageSubtype.replace(/^ورق\s+/, "");
      const label = hasKeyword(baseLabel)
        ? baseLabel
        : pageSubtype
          ? subtypeTail !== pageSubtype && baseLabel.startsWith(subtypeTail)
            ? `ورق ${baseLabel}`
            : `${pageSubtype} ${baseLabel}`
          : baseLabel;

      const dateRaw = dateIdx >= 0 ? cells[dateIdx] ?? "" : "";
      const declaredAt = dateRaw ? jalaliToDate(dateRaw) : null;
      if (declaredAt && declaredAt.getTime() > maxDateMs) {
        maxDateMs = declaredAt.getTime();
      }

      parsedRows.push({
        label,
        rawAmount: priceAmounts[0][0],
        basis,
        declaredAt,
        rowText: `${label} ${currency} ${priceHeader}`,
      });
    }
  }

  const MAX_AGE_MS = 14 * 24 * 3600_000;
  for (const row of parsedRows) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    if (maxDateMs > 0 && row.declaredAt && maxDateMs - row.declaredAt.getTime() > MAX_AGE_MS) {
      continue;
    }
    pushQuote(out, seen, row.label, row.rawAmount, row.rowText, "ahanprice-v1", {
      basis: row.basis,
      taxStatus: "EXCLUDED",
      deliveryLocation: detectDeliveryLocation(row.rowText),
      declaredAt: row.declaredAt,
      declaredDateOnly: Boolean(row.declaredAt),
    });
  }

  return out.length > 0 ? out : extractQuotes(html);
}

function parseAhanBazar(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();

  // هر بخش/جدول آهن‌بازار زمان واقعی به‌روزرسانی خودش را در <time dateTime="20XX-XX-XXT..."> دارد.
  // هدر «قیمت امروز» فقط تاریخ روز سرور است و برای نرخ‌های قدیمی نباید مبنا قرار گیرد.
  const timestampMarkers: { index: number; date: Date }[] = [];
  for (const m of html.matchAll(/<time\b[^>]*\bdateTime\s*=\s*["'](20\d{2}-\d{2}-\d{2}T[\d:.]+(?:Z|[+-]\d{2}:\d{2}))["'][^>]*>/gi)) {
    const parsed = new Date(m[1]);
    if (Number.isFinite(parsed.getTime()) && m.index !== undefined) {
      timestampMarkers.push({ index: m.index, date: parsed });
    }
  }
  const sectionDateAt = (pos: number): Date | null => {
    let best: Date | null = null;
    for (const marker of timestampMarkers) {
      if (marker.index > pos) break;
      best = marker.date;
    }
    return best;
  };

  for (const row of html.matchAll(/<tr[^>]*data-sprice="([^"]*)"[^>]*>([\s\S]{0,3000}?)<\/tr>/gi)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const rawSprice = row[1].trim();
    if (!rawSprice) continue;
    const queryLabel = row[2].match(/data-q="([^"]+)"/)?.[1] ?? "";
    const pname = row[2].match(/data-pname="([^"]+)"/)?.[1] ?? "";
    const rawWeight = row[0].match(/data-s2="([\d.]+)"/)?.[1] ?? "";
    const rowWeightKg = rawWeight ? Number(rawWeight) : NaN;
    const cells = [...row[2].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => stripTags(m[1]));
    const label = queryLabel || pname || cells.slice(0, 6).join(" ");
    const unitCell = cells.find((c) => /کیلو|شاخه|برگ/.test(c)) ?? "";
    const basis = unitCell ? detectBasis(unitCell) : undefined;
    const amountNum = Number(rawSprice.replace(/[^\d]/g, ""));
    // جلوگیری از ورود قیمت غیرعقلانی شاخه‌ای (مثلاً ۱٫۹۲ میلیون برای شاخهٔ ۳۴ کیلویی = ۵۶ هزار تومان/کیلو)
    if (basis === "BRANCH" && Number.isFinite(rowWeightKg) && rowWeightKg >= 2 && Number.isFinite(amountNum)) {
      if (amountNum / rowWeightKg < 75_000) continue;
    }
    const rowDeclaredAt = sectionDateAt(row.index ?? 0);
    pushQuote(out, seen, label, rawSprice, `${label} ${unitCell}`, "ahanbazar-v3", {
      basis,
      taxStatus: "EXCLUDED",
      deliveryLocation: detectDeliveryLocation(label),
      declaredAt: rowDeclaredAt,
      declaredDateOnly: false,
    });
  }

  return out.length > 0 ? out : extractQuotes(html);
}

/** بازهٔ معقول قیمت کیلویی آهن‌آلات (تومان)؛ نرخ ترب بیرون از آن، مبنای نامشخص دارد. */
export const TOROB_KILO_MIN = 60_000;
export const TOROB_KILO_MAX = 1_600_000;

/**
 * پاسخ JSON جست‌وجوی ترب: هر نتیجه یک کالای پایه با کمترین قیمت فروشگاه‌ها.
 * مبنا فقط وقتی پذیرفته می‌شود که عنوان صریحاً بگوید (شاخه/برگ/کیلو) یا قیمت در بازهٔ کیلویی باشد؛
 * ناموجود و قیمت صفر کنار گذاشته می‌شود.
 */
export function parseTorob(body: string): ExtractedQuote[] {
  let data: unknown;
  try {
    data = JSON.parse(body);
  } catch {
    return [];
  }
  const results = (data as { results?: unknown }).results;
  if (!Array.isArray(results)) return [];
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  for (const raw of results) {
    if (!raw || typeof raw !== "object") continue;
    const item = raw as { name1?: unknown; name2?: unknown; price?: unknown; price_text?: unknown; stock_status?: unknown };
    const label = [item.name1, item.name2].filter((v): v is string => typeof v === "string" && v.trim() !== "").join(" ");
    const price = typeof item.price === "number" ? item.price : Number(item.price);
    if (!label || !Number.isSafeInteger(price) || price <= 0) continue;
    if (typeof item.price_text === "string" && /ناموجود/.test(item.price_text)) continue;
    const explicit = detectBasis(label);
    const basis: PriceBasis | null = explicit ?? (price >= TOROB_KILO_MIN && price <= TOROB_KILO_MAX ? "KILO" : null);
    if (!basis) continue;
    pushQuote(out, seen, label, String(price), label, "torob-v1", {
      basis,
      taxStatus: detectTaxStatus(label),
      deliveryLocation: detectDeliveryLocation(label),
      declaredAt: null,
      declaredDateOnly: false,
    });
  }
  return out;
}

type SourceParser = (html: string) => ExtractedQuote[];

const SOURCE_PARSERS: Record<string, SourceParser> = {
  "ahanonline.com": parseAhanOnline,
  "ahanmelal.com": parseAhanMelal,
  "pivan.co": parsePivan,
  "ahanprice.com": parseAhanPrice,
  "ahanbazar.com": parseAhanBazar,
  "api.torob.com": parseTorob,
};

export function parserFor(url: string): SourceParser {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    return SOURCE_PARSERS[hostname] ?? extractQuotes;
  } catch {
    return extractQuotes;
  }
}

function canonicalNumber(value: string): string {
  if (!/^\d+(?:\.\d+)?$/.test(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(parsed) : value;
}

const SHEET_CM_AND_METER_DIM_MAP: Record<string, string> = {
  "1x2": "1000x2000",
  "100x200": "1000x2000",
  "1.25x2.5": "1250x2500",
  "125x250": "1250x2500",
  "1.5x6": "1500x6000",
  "150x600": "1500x6000",
  "1.22x2.44": "1220x2440",
  "122x244": "1220x2440",
};

export function normalizeFa(input: string): string {
  let text = toEnglishDigits(input)
    .replace(/[\u064A]/g, "ی")
    .replace(/[\u0643]/g, "ک")
    .replace(/[\u200c\u200e\u200f]/g, " ")
    .replace(/[أإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/٫/g, ".")
    .replace(/[٬,]/g, "")
    .toLowerCase();

  // جدا کردن چسبندگی حروف فارسی به عدد (مثل «استیل304» -> «استیل 304») بدون تغییر کدهای لاتین مثل st37 یا a3
  text = text.replace(/([\u0600-\u06ff])(\d)/g, "$1 $2").replace(/(\d)([\u0600-\u06ff])/g, "$1 $2");

  // یکسان‌سازی کسرهای اینچی لوله‌ها پیش از تبدیل اسلش اعشاری (مثلاً «1/2 2 اینچ» -> «2.5 اینچ» و «3/4» -> «0.75»)
  if (text.includes("لوله") || text.includes("اینچ")) {
    text = text
      .replace(/(?:(\d+)\s+(1\/2|1\/4|3\/4)|(1\/2|1\/4|3\/4)\s+(\d+))/g, (_m, a, f1, f2, b) => {
        const whole = Number(a ?? b);
        const frac = (f1 ?? f2) === "1/2" ? 0.5 : (f1 ?? f2) === "1/4" ? 0.25 : 0.75;
        return String(whole + frac);
      })
      .replace(/\b1\/2\b/g, "0.5")
      .replace(/\b3\/4\b/g, "0.75")
      .replace(/\b1\/4\b/g, "0.25");
  }

  // ممیز کسری فارسی در اعداد ضخامت و قطر مثل ۰/۵، ۲/۵، ۶۰/۳، ۱۱۴/۳ (بدون دستکاری تاریخ ۱۴۰۰/۰۹/۱۸)
  text = text.replace(/(?<![\d/.])(\d{1,3})\/(\d{1,2})(?!\/\d|\d)/g, "$1.$2");

  text = text.replace(
    /(\d+(?:\.\d+)?)\s*(?:×|x|\*|در|به)\s*(\d+(?:\.\d+)?)/g,
    (_match, first: string, second: string) => {
      const pair = [canonicalNumber(first), canonicalNumber(second)].sort(
        (left, right) => Number(left) - Number(right),
      );
      return ` ${pair[0]}x${pair[1]} `;
    },
  );

  // یکسان‌سازی ابعاد ورق از متر/سانتی‌متر (1.25x2.5 و 125x250) به میلی‌متر (1250x2500)
  if (text.includes("ورق")) {
    text = text.replace(/\b(\d+(?:\.\d+)?x\d+(?:\.\d+)?)\b/g, (dim) => SHEET_CM_AND_METER_DIM_MAP[dim] ?? dim);
  }

  return text
    .replace(/[^\p{L}\p{N}.]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function tokensOf(input: string): string[] {
  return normalizeFa(input)
    .split(" ")
    .map((token) => token.replace(/\.+$/, ""))
    .filter((token) => token.length > 0)
    .map((token) => canonicalNumber(token))
    .filter((token) => token.length >= 2 || /\d/.test(token))
    .filter((token) => !STOPWORDS.has(token));
}

function isNumericToken(token: string): boolean {
  return /^\d+(?:\.\d+)?(?:x\d+(?:\.\d+)?)?$/.test(token) && !GRADE_OR_STANDARD_TOKEN_SET.has(token);
}

function isDimensionToken(token: string): boolean {
  return /^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(token);
}

function shareKeyword(labelTokens: Set<string>, productTokens: string[]): boolean {
  // «پروفیل» و «قوطی» در بازار ایران هر دو یک خانوادهٔ مقطع توخالی هستند
  const isHollow = (t: string) => t === "پروفیل" || t === "قوطی";
  if (productTokens.some(isHollow) && [...labelTokens].some(isHollow)) {
    return true;
  }
  // «تیرآهن» و «هاش» هر دو از خانوادهٔ تیرآهن هستند
  const isBeam = (t: string) => t === "تیراهن" || t === "هاش";
  if (productTokens.some(isBeam) && [...labelTokens].some(isBeam)) {
    return true;
  }
  const hasShapeOverlap = productTokens.some((token) => SHAPE_KEYWORDS.has(token) && labelTokens.has(token));
  if (hasShapeOverlap) return true;
  // فقط اگر هیچ‌کدام واژهٔ شکل صریح نداشته باشند، به سایر کلیدواژه‌ها تکیه می‌کنیم
  const productHasShape = productTokens.some((t) => SHAPE_KEYWORDS.has(t) || isHollow(t) || isBeam(t));
  const labelHasShape = [...labelTokens].some((t) => SHAPE_KEYWORDS.has(t) || isHollow(t) || isBeam(t));
  if (productHasShape || labelHasShape) return false;
  return productTokens.some((token) => NORMALIZED_KEYWORDS.has(token) && labelTokens.has(token));
}

type ExtractedAttributes = {
  coatings: Set<string>;
  thicknessMm: number | null;
  thicknessRange: [number, number] | null;
  nominalSize: number | null;
  lengthM: number | null;
  dimensions: string[];
  standards: Set<string>;
  manufacturer: string | null;
};

function extractThicknessMm(normalized: string): number | null {
  const m1 = normalized.match(/ضخامت\s+(\d+(?:\.\d+)?)(?!\s*تا\s*\d)/);
  if (m1) return Number(m1[1]);
  const m2 = normalized.match(/(?<!تا\s)(\d+(?:\.\d+)?)\s*(?:میل|میلی\s*متر|میلیمتر|mm)(?=\s|$)/);
  if (m2) return Number(m2[1]);
  // ردیف‌های بازه‌ای مثل «0.7 تا 1.5» ضخامت مشخص تکی ندارند
  if (/\d+(?:\.\d+)?\s*تا\s*\d+(?:\.\d+)?/.test(normalized)) {
    return null;
  }
  // برای لوله: استخراج ضخامت جداره از ابعاد قطر×ضخامت (مثل 6.02x114.3)
  if (normalized.includes("لوله")) {
    const mPipeDim = normalized.match(/\b(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)\b/);
    if (mPipeDim) {
      const a = Number(mPipeDim[1]);
      const b = Number(mPipeDim[2]);
      const low = Math.min(a, b);
      const high = Math.max(a, b);
      if (low > 0 && low <= 25 && high >= 20) return low;
    }
    return null;
  }
  // قالب جدول پیوان/آهن‌ملل برای پروفیل: «پروفیل 2 100x100» یا بعد از ابعاد «قوطی 20x20 اهواز و گیلان 2 6»
  const mProfileBefore = normalized.match(
    /(?:پروفیل|قوطی|نبشی)\s+(?:ساختمانی\s+|صنعتی\s+|سبک\s+)?(\d+(?:\.\d+)?)\s+\d+(?:\.\d+)?x\d+(?:\.\d+)?/,
  );
  if (mProfileBefore) return Number(mProfileBefore[1]);
  const mProfileAfter = normalized.match(
    /(?:پروفیل|قوطی|نبشی)[^\n]{0,40}?\d+(?:\.\d+)?x\d+(?:\.\d+)?(?:\s+[^\d\s]{1,15}){0,5}\s+(\d+(?:\.\d+)?)(?=\s|$)/,
  );
  if (mProfileAfter) {
    const num = Number(mProfileAfter[1]);
    if (num > 0 && num <= 20 && num !== 6 && num !== 12) return num;
  }
  // قالب ورق استیل با عنوان تکراری پیوان: «ورق استیل ورق استیل 430 0.6 125 430»
  const mStainlessSheet = normalized.match(
    /ورق\s+استیل\s+(?:201|304l?|316l?|430)\s+(\d+(?:\.\d+)?)(?=\s|$)/,
  );
  if (mStainlessSheet) {
    const num = Number(mStainlessSheet[1]);
    if (num > 0 && num <= 50 && !GRADE_OR_STANDARD_TOKEN_SET.has(String(num))) return num;
  }
  // قالب ورق بدون کلمهٔ میل: «ورق روغنی 0.5 فولاد مبارکه» یا «ورق گالوانیزه 0.5 100»
  const mSheet = normalized.match(
    /ورق\s+(?:(?:سیاه|روغنی|گالوانیزه|رنگی|اسیدشویی|عاجدار|استیل(?:\s+(?:201|304|316|430))?)\s+){0,2}(\d+(?:\.\d+)?)(?=\s|$)/,
  );
  if (mSheet) {
    const num = Number(mSheet[1]);
    if (num > 0 && num <= 50 && !GRADE_OR_STANDARD_TOKEN_SET.has(String(num))) return num;
  }
  return null;
}

function normalizeNominalSize(kind: "beam" | "channel" | "rebar" | "pipe", raw: number): number {
  if ((kind === "beam" || kind === "channel") && raw >= 80 && raw <= 600 && raw % 10 === 0) {
    return raw / 10;
  }
  return raw;
}

function extractNominalSize(normalized: string): number | null {
  // میلگرد
  if (normalized.includes("میلگرد")) {
    const m = normalized.match(
      /میلگرد\s+(?:اجدار\s+|ساده\s+|کلاف\s+|(?:a[1-4]|میانه|ذوب|کویر|بناب|اصفهان|ابهر|ظفر)\s+){0,2}(\d+(?:\.\d+)?)(?=\s|$)/,
    );
    if (m) {
      const val = Number(m[1]);
      if (val >= 6 && val <= 50) return val;
    }
    const mAlt = normalized.match(/(?:^|\s)(8|10|12|14|16|18|20|22|25|28|32)(?:\s|$)/);
    if (mAlt) return Number(mAlt[1]);
  }
  // تیرآهن و هاش (تبدیل 140 <-> 14، 200 <-> 20، و پشتیبانی از «هاش20» یا «هاش HEA سایز 20»)
  if (normalized.includes("تیراهن") || normalized.includes("هاش") || /\b(?:ipe|ipb|hea|heb)\b/.test(normalized)) {
    const m = normalized.match(
      /(?:تیراهن|هاش|ipe|ipb|hea|heb|سبک|سنگین|ذوب|فایکو)(?:\s+(?:ipe|ipb|hea|heb|ذوب|ذوبی|سبک|سنگین|اهن|اصفهان|سایز)){0,2}\s*(\d{2,3})(?=\s|$)/,
    );
    if (m) {
      return normalizeNominalSize("beam", Number(m[1]));
    }
    const mHeight = normalized.match(/ارتفاع\s+(\d{2,3})(?=\s|$)/);
    if (mHeight) return normalizeNominalSize("beam", Number(mHeight[1]));
  }
  // ناودانی (تبدیل 100 <-> 10)
  if (normalized.includes("ناودانی")) {
    const m = normalized.match(/ناودانی\s+(?:اروپایی\s+|ایرانی\s+|سبک\s+|سنگین\s+|پرسی\s+|فابریک\s+|سایز\s+){0,3}(\d{1,3})(?=\s|$)/);
    if (m) return normalizeNominalSize("channel", Number(m[1]));
    const mHeight = normalized.match(/ارتفاع\s+(\d{2,3})(?=\s|$)/);
    if (mHeight) return normalizeNominalSize("channel", Number(mHeight[1]));
  }
  // لوله (سایز اینچی و عددی مثل «لوله مانسمان 4»، «لوله درزدار 2 اینچ» یا «لوله مانیسمان چین رده 40 - 4»)
  if (normalized.includes("لوله")) {
    const mInch = normalized.match(/(\d+(?:\.\d+)?)\s*اینچ/);
    if (mInch) return Number(mInch[1]);
    const mAfterSch = normalized.match(
      /رده\s*(?:10|20|30|40|60|80|120|160)\s+(\d+(?:\.\d+)?)(?!\s*(?:متری|متر|میل|میلیمتر|در))/,
    );
    if (mAfterSch) {
      const val = Number(mAfterSch[1]);
      if (val > 0 && val <= 60) return val;
    }
    const mPipe = normalized.match(
      /لوله\s+(?:(?:درزدار|درز\s*مستقیم|مانیسمان|مانسمان|بدون\s*درز|سیاه|گالوانیزه|داربستی|صنعتی|گازی|گاز|شوفاژی|مبلی|سبک|سنگین|وارداتی|چین|اهواز|ایران|روسی|سایز)\s+){0,3}(\d+(?:\.\d+)?)(?!\s*(?:متری|متر|میل|میلیمتر|در))/,
    );
    if (mPipe) {
      const val = Number(mPipe[1]);
      if (val > 0 && val <= 60) return val;
    }
  }
  return null;
}

function extractLengthM(rawText: string, normalized: string): number | null {
  const m = normalized.match(/(?:شاخه|طول)\s+(6|12)(?:\s*(?:متری|متر))?(?=\s|$)|(?:^|\s)(6|12)\s*متری(?=\s|$)/);
  if (m) return Number(m[1] ?? m[2]);
  if (/شاخه\s*12/.test(rawText)) return 12;
  if (/شاخه\s*6/.test(rawText)) return 6;
  // Table rows such as «قوطی 40x40 مبارکه | 2 | 6 | 14 | کیلوگرم»: thickness then length column.
  const tableProfile = normalized.match(
    /(?:پروفیل|قوطی)\s+\d+(?:\.\d+)?x\d+(?:\.\d+)?(?:\s+[^\d\s]{1,15}){0,5}\s+\d+(?:\.\d+)?\s+(6|12)(?=\s|$)/,
  );
  if (tableProfile) return Number(tableProfile[1]);
  return null;
}

function extractAttributes(
  rawText: string,
  extra?: Partial<Pick<BotProduct, "manufacturer" | "brand" | "standard" | "dimensions" | "thicknessMm" | "lengthMm">>,
): ExtractedAttributes {
  const fullText = [
    rawText,
    extra?.manufacturer ?? "",
    extra?.brand ?? "",
    extra?.standard ?? "",
    extra?.dimensions ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const norm = normalizeFa(fullText);
  const tokens = norm.split(" ").filter(Boolean);
  const tokenSet = new Set(tokens);
  const aliasMatches = (alias: string): boolean => {
    if (alias.includes(" ")) {
      return ` ${norm} `.includes(` ${alias} `);
    }
    return tokenSet.has(alias);
  };
  const coatings = new Set<string>();
  for (const group of COATING_OR_TYPE_GROUPS) {
    const canon = group[0];
    if (group.some(aliasMatches)) {
      coatings.add(canon);
    }
  }
  if (norm.includes("عاجدار") || /ورق\s+اجدار|اجدار[^\n]{0,20}ورق/.test(norm)) {
    coatings.delete("اجدار");
    coatings.add("عاجدار");
  }
  if (norm.includes("بگیر") && !norm.includes("نگیر")) coatings.add("بگیر");
  if (norm.includes("نگیر")) coatings.add("نگیر");
  if (norm.includes("لانه زنبوری")) coatings.add("لانه زنبوری");
  if (norm.includes("دکوراتیو") || norm.includes("طلایی") || norm.includes("pvd")) coatings.add("دکوراتیو");
  if (norm.includes("کلاف") && norm.includes("میلگرد")) coatings.add("کلاف");

  let thicknessMm =
    extra?.thicknessMm != null && Number.isFinite(Number(extra.thicknessMm))
      ? Number(extra.thicknessMm)
      : extractThicknessMm(norm);
  if (thicknessMm != null && !Number.isFinite(thicknessMm)) thicknessMm = null;

  let thicknessRange: [number, number] | null = null;
  if (thicknessMm === null) {
    const rm = norm.match(/(\d+(?:\.\d+)?)\s*تا\s*(\d+(?:\.\d+)?)/);
    if (rm) {
      const lo = Number(rm[1]);
      const hi = Number(rm[2]);
      if (Number.isFinite(lo) && Number.isFinite(hi) && lo > 0 && lo <= hi && hi <= 50) {
        thicknessRange = [lo, hi];
      }
    }
  }

  const nominalSize = extractNominalSize(norm);
  const lengthM =
    extra?.lengthMm != null && Number.isFinite(Number(extra.lengthMm)) && Number(extra.lengthMm) >= 1000
      ? Number(extra.lengthMm) / 1000
      : extractLengthM(rawText, norm);

  const dimensions = tokens.filter(isDimensionToken);
  const standards = new Set<string>(KNOWN_STANDARDS.filter((s) => tokens.includes(s)));
  if (tokens.includes("304l")) standards.add("304");
  if (tokens.includes("316l")) standards.add("316");
  if (norm.includes("هاش")) standards.add("ipb");
  // تفکیک کامل تیرآهن بال‌پهن (هاش / IPB / HEA / HEB) از تیرآهن معمولی IPE
  if (
    norm.includes("هاش") ||
    norm.includes("بال پهن") ||
    standards.has("ipb") ||
    standards.has("hea") ||
    standards.has("heb")
  ) {
    coatings.add("هاش");
  }
  // تفکیک کامل پروفیل زد (Z-purlin) از قوطی و پروفیل مربعی/مستطیلی
  if (
    /پروفیل\s+زد|\(\s*z\s*\)|(?:^|\s)زد\s+\d{1,2}(?=\s|$)|(?:^|\s)z\s*(?:14|16|18|20|22|24|25)(?=\s|$)/.test(
      norm,
    )
  ) {
    coatings.add("زد");
  }
  const schMatch = norm.match(/(?:^|\s)(?:رده|sch(?:edule)?)\s*(10|20|30|40|60|80|120|160)(?=\s|$)/);
  if (schMatch) {
    standards.add(`sch${schMatch[1]}`);
  } else if (norm.includes("لوله") && nominalSize === 4 && thicknessMm !== null) {
    // تفکیک دقیق رده‌های لوله ۴ اینچ بر اساس ضخامت جداره (۴٫۵=رده ۲۰، ۶٫۰۲=رده ۴۰، ۸٫۵۶=رده ۸۰)
    if (thicknessMm >= 5.8 && thicknessMm <= 6.2) standards.add("sch40");
    else if (thicknessMm >= 4.2 && thicknessMm <= 4.8) standards.add("sch20");
    else if (thicknessMm >= 8.2 && thicknessMm <= 8.9) standards.add("sch80");
  }

  let manufacturer: string | null = null;
  for (const m of KNOWN_MANUFACTURERS) {
    if (m.aliases.some((alias) => norm.includes(alias))) {
      manufacturer = m.canonical;
      break;
    }
  }

  return { coatings, thicknessMm, thicknessRange, nominalSize, lengthM, dimensions, standards, manufacturer };
}

const STRICT_SPECIALITY_TYPES = [
  "استیل",
  "الومینیوم",
  "گالوانیزه",
  "رنگی",
  "روغنی",
  "اسیدشویی",
  "عاجدار",
  "لانه زنبوری",
  "فلاشینگ",
  "شیروانی",
  "عرشه",
  "دکوراتیو",
  "مبلی",
  "کلاف",
  "هاش",
  "زد",
] as const;

/**
 * تطبیق سخت‌گیرانه بین ردیف منبع و محصول/تنوع سایت (۰ = رد).
 */
/**
 * نام محصول میزبان برای تطبیق تنوع‌ها: در خانوادهٔ ورق و پروفیل، نام محصول ممکن است بازهٔ سایز
 * داشته باشد («ورق روغنی ۰٫۴ تا ۱٫۲۵ میل»، «قوطی پروفیل مربع ۵۰×۵۰ تا ۱۰۰×۱۰۰»). اعداد و ابعاد این نام
 * نباید به تنوع دیگری نسبت داده شوند؛ سایز هر تنوع فقط از عنوان و فیلدهای خود تنوع می‌آید.
 * گریدها (۳۰۴، ST37 و …) حفظ می‌شوند. سایر کالاها (تیرآهن، میلگرد، لوله و …) دست نمی‌خورند.
 */
const FAMILY_SIZE_FILLER_TOKENS = new Set(["تا", "و", "میل", "میلی", "متر", "ضخامت", "عرض", "سایز"]);

export function familyNameForMatching(productName: string): string {
  const normalized = normalizeFa(productName);
  const tokens = normalized.split(" ").filter(Boolean);
  const isSheetOrProfile = tokens.some((t) => t === "ورق" || t === "پروفیل" || t === "قوطی");
  if (!isSheetOrProfile) return productName;
  return tokens
    .filter((token) => !isNumericToken(canonicalNumber(token.replace(/\.+$/, ""))))
    .filter((token) => !FAMILY_SIZE_FILLER_TOKENS.has(token))
    .join(" ");
}

export function scoreTargetMatch(label: string, target: BotProduct): number {
  const targetCombinedName = [
    target.name,
    target.dimensions ?? "",
    target.thicknessMm ? `ضخامت ${target.thicknessMm}` : "",
    target.standard ?? "",
    target.manufacturer ?? "",
  ]
    .filter(Boolean)
    .join(" ");

  const labelTokens = new Set(tokensOf(label));
  const productTokens = tokensOf(targetCombinedName);
  if (!labelTokens.size || !productTokens.length) return 0;
  if (!shareKeyword(labelTokens, productTokens)) return 0;

  const labelAttrs = extractAttributes(label);
  const targetAttrs = extractAttributes(target.name, target);

  // نرمال‌سازی توکن‌های سایز تیرآهن/ناودانی (مثلاً 140 <-> 14) برای شمارش اشتراک
  if (labelAttrs.nominalSize !== null && targetAttrs.nominalSize !== null) {
    labelTokens.add(String(labelAttrs.nominalSize));
  }
  const enrichedProductTokens = [...productTokens];
  if (targetAttrs.nominalSize !== null && !enrichedProductTokens.includes(String(targetAttrs.nominalSize))) {
    enrichedProductTokens.push(String(targetAttrs.nominalSize));
  }

  // ۱) کنترل تضاد پوشش/نوع و جداسازی کامل کالاهای تخصصی (استیل/گالوانیزه/روغنی/مبلی/فلاشینگ/شیروانی)
  const targetIsLightOiledProfile =
    (productTokens.includes("پروفیل") || productTokens.includes("قوطی")) &&
    productTokens.includes("سبک") &&
    targetAttrs.coatings.has("روغنی") &&
    targetAttrs.thicknessMm !== null &&
    targetAttrs.thicknessMm <= 1.5;

  for (const special of STRICT_SPECIALITY_TYPES) {
    if (labelAttrs.coatings.has(special) !== targetAttrs.coatings.has(special)) {
      // «ورق رنگی» در بازار همان «ورق گالوانیزه رنگی» است؛ اگر هر دو «رنگی» باشند، تفاوت ذکر «گالوانیزه» مانع نیست
      if (special === "گالوانیزه" && labelAttrs.coatings.has("رنگی") && targetAttrs.coatings.has("رنگی")) {
        continue;
      }
      // در بازار آهن ایران «پروفیل مبلی» همان قوطی سبک تولیدشده با ورق روغنی (ST12، ضخامت تا ۱٫۵ میل) است.
      if (
        (special === "مبلی" || special === "روغنی") &&
        labelAttrs.coatings.has("مبلی") &&
        targetIsLightOiledProfile
      ) {
        continue;
      }
      return 0;
    }
  }
  const hasColdRolledLightProfileMatch =
    labelAttrs.coatings.has("مبلی") && targetIsLightOiledProfile;
  if (labelAttrs.coatings.size > 0 && targetAttrs.coatings.size > 0 && !hasColdRolledLightProfileMatch) {
    const hasOverlap = [...labelAttrs.coatings].some((c) => targetAttrs.coatings.has(c));
    if (!hasOverlap) return 0;
    if (
      (labelAttrs.coatings.has("بگیر") || labelAttrs.coatings.has("نگیر")) &&
      (targetAttrs.coatings.has("بگیر") || targetAttrs.coatings.has("نگیر")) &&
      labelAttrs.coatings.has("بگیر") !== targetAttrs.coatings.has("بگیر")
    ) {
      return 0;
    }
  }

  // ۲) کنترل ضخامت صریح و بازهٔ ضخامت (فقط برای استیل هم‌گرید و غیردکوراتیو که نرخ کیلویی یکسان دارند انعطاف محدود مجاز است)
  const bothStainless = labelAttrs.coatings.has("استیل") && targetAttrs.coatings.has("استیل");
  const sameStainlessGrade =
    bothStainless &&
    ["201", "304", "316", "430"].some(
      (grade) => labelAttrs.standards.has(grade) && targetAttrs.standards.has(grade),
    );
  const isDecorative =
    labelAttrs.coatings.has("دکوراتیو") || targetAttrs.coatings.has("دکوراتیو");
  const sameCrossSectionDim =
    labelAttrs.dimensions.length > 0 &&
    targetAttrs.dimensions.length > 0 &&
    labelAttrs.dimensions.some((d) => targetAttrs.dimensions.includes(d));
  const thicknessTolerance =
    sameStainlessGrade && !isDecorative
      ? productTokens.includes("ورق")
        ? 0.25
        : (productTokens.includes("پروفیل") || productTokens.includes("قوطی")) && sameCrossSectionDim
          ? 0.5
          : 0.05
      : 0.05;

  if (labelAttrs.thicknessMm !== null && targetAttrs.thicknessMm !== null) {
    if (Math.abs(labelAttrs.thicknessMm - targetAttrs.thicknessMm) > thicknessTolerance) {
      return 0;
    }
  } else if (labelAttrs.thicknessRange !== null && targetAttrs.thicknessMm !== null) {
    const [lo, hi] = labelAttrs.thicknessRange;
    if (targetAttrs.thicknessMm < lo - 0.05 || targetAttrs.thicknessMm > hi + 0.05) {
      return 0;
    }
  }

  // ۳) کنترل سایز اسمی میلگرد / تیرآهن / ناودانی / لوله (میلگرد ۱۲ هیچ‌گاه با ۱۶ یا با ردیف بدون سایز صرفاً بر اساس طول ۶/۱۲ تطبیق نمی‌شود)
  if (targetAttrs.nominalSize !== null) {
    if (labelAttrs.nominalSize === null || Math.abs(labelAttrs.nominalSize - targetAttrs.nominalSize) > 0.05) {
      return 0;
    }
  }

  const labelHasNumbers = [...labelTokens].some(isNumericToken);

  // ۴) کنترل ابعاد (۴۰×۴۰ یا ۱۰۰۰×۲۰۰۰)؛ برای پروفیل/قوطیِ دارای ابعاد، ردیف عددی بدون ابعاد مجاز نیست
  const targetIsDimensionedHollow =
    (productTokens.includes("پروفیل") || productTokens.includes("قوطی")) &&
    targetAttrs.dimensions.length > 0;
  if (targetIsDimensionedHollow && labelAttrs.dimensions.length === 0 && labelHasNumbers) {
    return 0;
  }
  if (labelAttrs.dimensions.length > 0 && targetAttrs.dimensions.length > 0) {
    const dimOverlap = labelAttrs.dimensions.some((d) => targetAttrs.dimensions.includes(d));
    if (!dimOverlap) return 0;
  }

  // ۵) کنترل طول شاخهٔ صریح (تیرآهن ۶ متری با ۱۲ متری قاطی نشود)
  if (labelAttrs.lengthM !== null && targetAttrs.lengthM !== null) {
    if (Math.abs(labelAttrs.lengthM - targetAttrs.lengthM) > 0.5) {
      return 0;
    }
  }

  // ۶) کنترل استاندارد/گرید (ST37 vs ST52، A2 vs A3، IPE vs IPB، 304 vs 430، رده 40 vs رده 20)
  if (labelAttrs.standards.size > 0 && targetAttrs.standards.size > 0) {
    const stdOverlap = [...labelAttrs.standards].some((s) => targetAttrs.standards.has(s));
    if (!stdOverlap) return 0;
  }

  // ۷) کنترل کارخانه/برند در صورت مشخص‌بودن در کاتالوگ هدف
  if (targetAttrs.manufacturer && labelAttrs.manufacturer && targetAttrs.manufacturer !== labelAttrs.manufacturer) {
    return 0;
  }

  const shared = enrichedProductTokens.filter((token) => labelTokens.has(token));
  const sharedNumbers = shared.filter(isNumericToken);

  const stainlessApproxMatch =
    sameStainlessGrade &&
    !isDecorative &&
    labelAttrs.thicknessMm !== null &&
    targetAttrs.thicknessMm !== null &&
    Math.abs(labelAttrs.thicknessMm - targetAttrs.thicknessMm) <= thicknessTolerance;

  if (sharedNumbers.length === 0 && !stainlessApproxMatch) {
    if (labelHasNumbers) return 0;
    return WEAK_MATCH_SCORE;
  }

  // برای پروفیل/قوطی و ورق: اگر منبع هم ابعاد دارد و هم ضخامت، اما فقط یکی مشترک است و دیگری مغایر بوده قبلاً رد شده؛
  // اگر ضخامت منبع با ضخامت محصول فرق دارد ولی یکی از آن‌ها عدد دیگری داشته، چک مضاعف
  let score = 0;
  for (const token of shared) {
    if (!isNumericToken(token)) score += 1;
    else score += isDimensionToken(token) ? 5 : 3;
  }
  if (targetAttrs.thicknessMm !== null && labelAttrs.thicknessMm !== null) {
    score += 2;
  }
  if (targetAttrs.manufacturer && labelAttrs.manufacturer === targetAttrs.manufacturer) {
    score += 2;
  }
  if (target.variantId) {
    score += 1;
  }
  return score;
}

/**
 * A queue match is deliberately looser than evidence for a public price.
 * Keep separate factories, grades, profiles and coil/cut sheet observations apart.
 */
export function comparablePublicationKey(label: string, target: BotProduct): string | null {
  const name = normalizeFa(target.name);
  const sheet = name.includes("ورق");
  if (!sheet && !/(پروفیل|قوطی)/.test(name)) return null;
  if (scoreTargetMatch(label, target) < MIN_MATCH_SCORE) return null;
  const row = extractAttributes(label);
  const spec = extractAttributes(target.name, target);
  const text = normalizeFa(label);
  if (!row.thicknessMm || !spec.thicknessMm || Math.abs(row.thicknessMm - spec.thicknessMm) > 0.05) return null;
  // A catalogue standard code (e.g. EN 10219) is not always printed in market tables.
  // Absent grade on the source stays allowed; an explicit different grade is rejected.
  const targetStandard = target.standard ? normalizeFa(target.standard) : "";
  if (targetStandard && !text.includes(targetStandard) && row.standards.size > 0 &&
      ![...spec.standards].some((grade) => row.standards.has(grade))) return null;
  const factory = row.manufacturer;
  // Known catalogue factory must be declared by the source; labels without any factory
  // stay in the explicit "unknown" bucket so they never mix with named factories.
  if (spec.manufacturer && spec.manufacturer !== factory) return null;
  for (const raw of [target.manufacturer, target.brand]) {
    if (raw?.trim() && !extractAttributes(raw).manufacturer && !text.includes(normalizeFa(raw))) return null;
  }
  const factoryKey = factory ?? "unknown";
  const dimension = spec.dimensions.find((value) => row.dimensions.includes(value));
  const width = Number(target.widthMm);
  const explicitWidth = text.match(/(?:^|\s)عرض\s+(\d+(?:\.\d+)?)(?=\s|$)/)?.[1];
  // Width may be written in millimetres (1250), centimetres (125) or metres (1.25).
  const widthNumber = Number(explicitWidth);
  const widthMatches = sheet && width > 0 && explicitWidth != null &&
    (widthNumber === width || (width >= 100 && widthNumber * 10 === width) ||
      (width >= 1000 && widthNumber * 1000 === width));
  if (!dimension && !widthMatches) return null;
  if (!sheet && (!spec.lengthM || !row.lengthM || Math.abs(spec.lengthM - row.lengthM) > 0.01)) return null;
  const sheetForm = (value: string) => {
    const coil = /(?:^|\s)(?:رول|کویل)(?=\s|$)/.test(value);
    const cut = /(?:^|\s)(?:شیت|برش(?:ی|خورده)?|فابریک)(?=\s|$)/.test(value);
    return coil === cut ? null : coil ? "coil" : "cut";
  };
  let rowForm = sheetForm(text);
  if (sheet && !rowForm) {
    // Explicit full dimensions mean a cut sheet; a width-only label (e.g. «عرض 1250»)
    // is a coil listing, the same form as rows that say «رول».
    if (dimension) rowForm = "cut";
    else if (widthMatches) rowForm = "coil";
  }
  const specForm = sheetForm(name);
  if (sheet && (!rowForm || (specForm && rowForm !== specForm))) return null;
  if (sheet && rowForm === "cut" && !dimension) return null;
  return JSON.stringify([factoryKey, [...row.standards].sort(), sheet ? rowForm : row.lengthM]);
}

export function scoreMatch(label: string, productName: string): number {
  return scoreTargetMatch(label, { id: "inline", slug: "inline", name: productName });
}

export function bestMatch(label: string, products: BotProduct[]): { product: BotProduct; score: number } | null {
  let best: { product: BotProduct; score: number } | null = null;
  let runnerUp = 0;
  let runnerUpTarget: BotProduct | null = null;
  const weak: BotProduct[] = [];

  for (const product of products) {
    const score = scoreTargetMatch(label, product);
    if (score === WEAK_MATCH_SCORE) {
      weak.push(product);
      continue;
    }
    if (score <= 0) continue;
    if (!best || score > best.score) {
      runnerUp = best?.score ?? 0;
      runnerUpTarget = best?.product ?? null;
      best = { product, score };
    } else if (score > runnerUp) {
      runnerUp = score;
      runnerUpTarget = product;
    }
  }

  if (best && best.score >= MIN_MATCH_SCORE) {
    if (runnerUp === best.score && runnerUpTarget) {
      // اگر تساوی بین محصول پایه و تنوع پیش‌فرضِ همان محصول است، تنوع پیش‌فرض انتخاب می‌شود؛
      // اگر بین دو محصول کاملاً متفاوت است، رد می‌شود تا حدس نزند.
      const sameProduct = (best.product.productId ?? best.product.id) === (runnerUpTarget.productId ?? runnerUpTarget.id);
      if (sameProduct && (best.product.isDefault || runnerUpTarget.isDefault)) {
        const preferred = best.product.isDefault ? best.product : runnerUpTarget;
        return { product: preferred, score: best.score };
      }
      return null;
    }
    return best;
  }

  if (weak.length === 1) return { product: weak[0], score: WEAK_MATCH_SCORE };
  return null;
}

/**
 * مثل bestMatch، اما نرخ یک ضخامت را به «هم‌خانواده‌های ابعادی» همان تنوع هم می‌رساند: تنوع‌های همان محصول با
 * همان ضخامت، گرید، نوع پوشش و مشخصات عددی که فقط در ابعاد برگ (۱۰۰۰×۲۰۰۰، ۱۲۵۰×۲۵۰۰، ۱۵۰۰×۶۰۰۰) فرق دارند.
 * منابع بازار نرخ کیلویی ورق را برای همهٔ ابعاد برگ یک ضخامت یکسان اعلام می‌کنند؛ فراخوان فقط وقتی مبنای نرخ
 * کیلویی است از فهرست چندتایی استفاده می‌کند. تنوع‌های دارای ویژگی متمایز (ST14، پوشش روی ۲۲۰ گرم و …) جدا می‌مانند.
 */
const SHEET_SIZE_TOKEN = /^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/;

export function sizeSiblingSignature(target: BotProduct): string {
  const attrs = extractAttributes(target.name, target);
  const thickness = target.thicknessMm != null ? Number(target.thicknessMm) : attrs.thicknessMm;
  const numbers = tokensOf(target.name)
    .filter((token) => isNumericToken(token) && !SHEET_SIZE_TOKEN.test(token))
    .filter((token) => thickness === null || Math.abs(Number(token) - thickness) > 1e-9)
    .sort();
  return JSON.stringify([
    [...attrs.coatings].sort(),
    [...attrs.standards].sort(),
    attrs.manufacturer,
    thickness,
    [...new Set(numbers)],
  ]);
}

export function matchTargets(
  label: string,
  products: BotProduct[],
): { products: BotProduct[]; score: number; sizeFanOut: boolean } | null {
  const productKey = (target: BotProduct) => target.productId ?? target.id;
  const scored = products
    .filter((product) => product.variantId)
    .map((product) => ({ product, score: scoreTargetMatch(label, product) }))
    .filter((entry) => entry.score >= MIN_MATCH_SCORE);

  const siblingsOf = (anchor: BotProduct): BotProduct[] => {
    if (!anchor.variantId) return [anchor];
    const signature = sizeSiblingSignature(anchor);
    const siblings = scored
      .map((entry) => entry.product)
      .filter(
        (candidate) =>
          candidate.variantId !== anchor.variantId &&
          productKey(candidate) === productKey(anchor) &&
          sizeSiblingSignature(candidate) === signature,
      );
    return [anchor, ...siblings];
  };

  const single = bestMatch(label, products);
  if (single) {
    const all = siblingsOf(single.product);
    return { products: all, score: single.score, sizeFanOut: all.length > 1 };
  }

  // تساوی: اگر همهٔ برترها هم‌خانوادهٔ ابعادی یک تنوع باشند، تساوی واقعی نیست.
  const top = scored.reduce((max, entry) => Math.max(max, entry.score), 0);
  if (top < MIN_MATCH_SCORE) return null;
  const tied = scored.filter((entry) => entry.score === top).map((entry) => entry.product);
  const levelTargets = products.filter(
    (product) => !product.variantId && scoreTargetMatch(label, product) === top &&
      !tied.some((variant) => productKey(variant) === productKey(product)),
  );
  if (levelTargets.length > 0 || tied.length < 2) return null;
  const preferred = tied.find((variant) => variant.isDefault) ?? tied[0];
  const family = siblingsOf(preferred);
  if (!tied.every((variant) => family.includes(variant))) return null;
  return { products: family, score: top, sizeFanOut: family.length > 1 };
}

export function isKiloUnit(unit: string): boolean {
  return /کیلو/.test(normalizeFa(unit));
}

export function asBasis(value: string | null | undefined): PriceBasis | null {
  return asUnitBasis(value);
}

export function latestRunAt(sources: { lastRunAt: Date | null }[]): Date | null {
  return sources.reduce<Date | null>((latest, source) => {
    if (!source.lastRunAt) return latest;
    return !latest || source.lastRunAt > latest ? source.lastRunAt : latest;
  }, null);
}

/** بررسی آدرس‌های IP خصوصی، لوپ‌بک، متادیتای ابری و رزروشده برای جلوگیری از SSRF */
export function isPrivateOrReservedIp(rawIp: string): boolean {
  const ip = rawIp.trim().toLowerCase();
  if (!ip) return true;

  // IPv4-mapped IPv6 e.g. ::ffff:127.0.0.1
  if (ip.startsWith("::ffff:")) {
    return isPrivateOrReservedIp(ip.slice(7));
  }

  const version = isIP(ip);
  if (version === 4) {
    const octets = ip.split(".").map(Number);
    if (octets.length !== 4 || octets.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return true;
    const [a, b] = octets;
    if (a === 0) return true; // 0.0.0.0/8
    if (a === 10) return true; // 10.0.0.0/8
    if (a === 127) return true; // 127.0.0.0/8
    if (a === 169 && b === 254) return true; // 169.254.0.0/16 metadata / link-local
    if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12
    if (a === 192 && b === 168) return true; // 192.168.0.0/16
    if (a === 100 && b >= 64 && b <= 127) return true; // 100.64.0.0/10 CGNAT
    if (a >= 224) return true; // multicast / reserved
    return false;
  }

  if (version === 6) {
    if (ip === "::" || ip === "::1") return true;
    if (ip.startsWith("fc") || ip.startsWith("fd")) return true; // ULA fc00::/7
    if (ip.startsWith("fe8") || ip.startsWith("fe9") || ip.startsWith("fea") || ip.startsWith("feb")) return true; // fe80::/10
    return false;
  }

  return true;
}

/** نشانی منبع را با قواعد ضد SSRF معتبرسازی می‌کند (http/https عمومی بدون IP خصوصی/داخلی) */
export function normalizeSourceUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;

    const host = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "");
    if (!host || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".arpa")) {
      return null;
    }
    if (isIP(host) > 0) {
      if (isPrivateOrReservedIp(host)) return null;
    } else if (!host.includes(".")) {
      return null;
    }
    // جلوگیری از پورت‌های غیر وب روی شبکه داخلی
    if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
      return null;
    }

    parsed.hash = "";
    return parsed.href;
  } catch {
    return null;
  }
}

export type DnsResolver = (hostname: string) => Promise<{ address: string }[]>;

const defaultDnsResolver: DnsResolver = (hostname) => dnsLookupNative(hostname, { all: true });

async function resolveDnsWithTimeout(
  host: string,
  dnsResolver: DnsResolver,
  timeoutMs: number,
): Promise<{ address: string }[]> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      dnsResolver(host),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("DNS_LOOKUP_TIMEOUT")), Math.max(500, timeoutMs));
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function assertSafePublicUrl(
  rawUrl: string,
  dnsResolver: DnsResolver = defaultDnsResolver,
  timeoutMs = DNS_TIMEOUT_MS,
): Promise<string> {
  const normalized = normalizeSourceUrl(rawUrl);
  if (!normalized) {
    throw new Error("SSRF_BLOCKED_INVALID_URL");
  }
  const parsed = new URL(normalized);
  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (isIP(host) > 0) {
    if (isPrivateOrReservedIp(host)) throw new Error("SSRF_BLOCKED_PRIVATE_IP");
    return normalized;
  }
  const records = await resolveDnsWithTimeout(host, dnsResolver, timeoutMs);
  if (!records.length) {
    throw new Error("SSRF_DNS_EMPTY");
  }
  for (const record of records) {
    if (isPrivateOrReservedIp(record.address)) {
      throw new Error("SSRF_BLOCKED_DNS_PRIVATE_IP");
    }
  }
  return normalized;
}

export async function fetchSourceHtml(
  url: string,
  options: { dnsResolver?: DnsResolver; fetchImpl?: typeof fetch; timeoutMs?: number } = {},
): Promise<string> {
  const fetchFn = options.fetchImpl ?? fetch;
  const timeoutMs = options.timeoutMs ?? FETCH_TIMEOUT_MS;
  const deadlineMs = Date.now() + timeoutMs;
  const resolver = options.dnsResolver ?? defaultDnsResolver;
  let currentUrl = await assertSafePublicUrl(url, resolver, Math.min(DNS_TIMEOUT_MS, timeoutMs));

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const remainingMs = Math.max(500, deadlineMs - Date.now());
    let response: Response;
    try {
      response = await fetchFn(currentUrl, {
        headers: {
          "user-agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36",
          accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
          "accept-language": "fa-IR,fa;q=0.9,en;q=0.8",
        },
        signal: AbortSignal.timeout(remainingMs),
        cache: "no-store",
        redirect: "manual",
      });
    } catch (error) {
      // علت واقعی خطای شبکه را به پیام اضافه کن تا در پنل دیده شود
      if (error instanceof Error && error.cause) {
        const wrapped = new Error(sourceErrorMessage(error), { cause: error });
        wrapped.name = error.name;
        throw wrapped;
      }
      throw error;
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === MAX_REDIRECTS) {
        throw new Error(`تغییرمسیر غیرمجاز از ${currentUrl}`);
      }
      const nextUrl = new URL(location, currentUrl).href;
      const nextRemaining = Math.max(500, deadlineMs - Date.now());
      currentUrl = await assertSafePublicUrl(nextUrl, resolver, Math.min(DNS_TIMEOUT_MS, nextRemaining));
      continue;
    }

    if (!response.ok) {
      throw new Error(`پاسخ ${response.status} از ${currentUrl}`);
    }

    const contentType = (response.headers.get("content-type") ?? "").toLowerCase();
    if (
      contentType &&
      !contentType.includes("text/html") &&
      !contentType.includes("application/xhtml+xml") &&
      !contentType.includes("text/plain") &&
      !contentType.includes("application/json")
    ) {
      throw new Error(`نوع محتوای غیرمجاز (${contentType})`);
    }

    const contentLength = Number(response.headers.get("content-length") ?? "0");
    if (Number.isFinite(contentLength) && contentLength > MAX_RESPONSE_BYTES) {
      throw new Error("حجم پاسخ منبع بیش از سقف مجاز است");
    }

    const buffer = Buffer.from(await response.arrayBuffer());
    if (buffer.byteLength > MAX_RESPONSE_BYTES) {
      throw new Error("حجم پاسخ منبع بیش از سقف مجاز است");
    }
    return buffer.toString("utf8");
  }

  throw new Error("تغییرمسیرهای متوالی بیش از حد مجاز");
}

/**
 * خطاهای گذرا (تایم‌اوت، قطع شبکه، 429 و 5xx) ارزش یک تلاش دوباره دارند؛
 * خطاهای دائمی (SSRF، محتوای غیرمجاز، 4xx) دوباره تلاش نمی‌شوند.
 */
/**
 * پیام خوانا برای خطای شبکه/منبع، همراه با علت واقعی (`error.cause`).
 * مثلاً fetch در Node فقط «fetch failed» می‌دهد و کد واقعی (ENOTFOUND، ECONNRESET، CERT_HAS_EXPIRED) در cause است.
 */
export function sourceErrorMessage(error: unknown): string {
  if (!(error instanceof Error)) return "خطای نامشخص";
  const base = error.message || error.name || "خطای نامشخص";
  const details: string[] = [];
  let current: unknown = error.cause;
  for (let depth = 0; depth < 3 && current instanceof Error; depth += 1) {
    const code = (current as Error & { code?: unknown }).code;
    const codeText = typeof code === "string" && code ? `${code}: ` : "";
    const detail = `${codeText}${current.message}`.trim();
    if (detail && detail !== base && !details.includes(detail)) details.push(detail);
    current = (current as Error & { cause?: unknown }).cause;
  }
  return details.length > 0 ? `${base} (${details.join(" ← ")})` : base;
}

/** خطای سطح اتصال (DNS، TLS یا شبکه)؛ برای قطع بررسی بقیهٔ صفحه‌های همان دامنه */
export function isHostDownError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /(fetch failed|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|EHOSTUNREACH|ENETUNREACH|EPIPE|socket hang up|certificate|aborted|timeout)/i.test(
    message,
  );
}

export function isRetryableSourceError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const name = error instanceof Error ? error.name : "";
  if (name === "TimeoutError" || name === "AbortError") return true;
  if (message.startsWith("SSRF_BLOCKED")) return false;
  if (/^(تغییرمسیر|نوع محتوای|حجم پاسخ)/.test(message)) return false;
  const status = message.match(/^پاسخ (\d{3})/);
  if (status) {
    const code = Number(status[1]);
    return code === 408 || code === 425 || code === 429 || code >= 500;
  }
  return /(fetch failed|network|ECONNRESET|ECONNREFUSED|ETIMEDOUT|EAI_AGAIN|EPIPE|socket hang up|aborted|timeout)/i.test(
    message,
  );
}

/**
 * دریافت HTML منبع با یک تلاش دوباره برای خطای گذرا.
 * زمان هر تلاش و فاصلهٔ انتظار با بودجهٔ باقی‌ماندهٔ اجرا محدود می‌شود تا از سقف کل رد نشود.
 */
async function fetchSourceHtmlWithRetry(
  url: string,
  deadlineMs: number,
  fetchTimeoutMs: number = FETCH_TIMEOUT_MS,
): Promise<string> {
  let lastError: unknown = null;

  for (let attempt = 1; attempt <= FETCH_ATTEMPTS; attempt += 1) {
    if (deadlineMs - Date.now() < MIN_FETCH_BUDGET_MS) break;

    if (attempt > 1) {
      const delayMs = FETCH_RETRY_DELAY_MS + Math.floor(Math.random() * 400);
      if (deadlineMs - Date.now() - delayMs < MIN_FETCH_BUDGET_MS) break;
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }

    try {
      return await fetchSourceHtml(url, { timeoutMs: Math.min(fetchTimeoutMs, deadlineMs - Date.now()) });
    } catch (error) {
      lastError = error;
      if (!isRetryableSourceError(error) || attempt === FETCH_ATTEMPTS) break;
    }
  }

  if (lastError instanceof Error) throw lastError;
  throw new Error("زمان بررسی منابع به پایان رسید");
}

async function ensureDefaultSources(): Promise<void> {
  await prisma.priceSource.createMany({ data: DEFAULT_PRICE_SOURCES, skipDuplicates: true });
  if (DEPRECATED_DEFAULT_SOURCE_URLS.length > 0 && typeof prisma.priceSource.updateMany === "function") {
    await prisma.priceSource.updateMany({
      where: { url: { in: DEPRECATED_DEFAULT_SOURCE_URLS }, isActive: true },
      data: { isActive: false, lastError: "منبع قدیمی یا غیرفعال با منابع دقیق‌تر جایگزین شد" },
    });
  }
}

function isFocusSource(name: string): boolean {
  return isFocusProduct(name);
}

function sourceHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return url;
  }
}

/**
 * مرتب‌سازی منابع به صورت اولویت‌دار (ورق و پروفیل اول) و پخش گردشی بین دامنه‌ها
 * تا درخواست‌های هم‌زمان روی یک سایت متمرکز نشوند.
 */
function interleaveSourcesByDomain<T extends { name: string; url: string }>(items: T[]): T[] {
  const focus = items.filter((item) => isFocusSource(item.name));
  const rest = items.filter((item) => !isFocusSource(item.name));

  const roundRobin = (group: T[]): T[] => {
    const byHost = new Map<string, T[]>();
    for (const item of group) {
      const host = sourceHost(item.url);
      const list = byHost.get(host) ?? [];
      list.push(item);
      byHost.set(host, list);
    }
    const ordered: T[] = [];
    const queues = [...byHost.values()];
    let added = true;
    while (added) {
      added = false;
      for (const q of queues) {
        const next = q.shift();
        if (next) {
          ordered.push(next);
          added = true;
        }
      }
    }
    return ordered;
  };

  return [...roundRobin(focus), ...roundRobin(rest)];
}

const globalForBotLock = globalThis as unknown as {
  __ahanagrinBotRunning?: boolean;
  __ahanagrinBotStartedAt?: number;
};

/** منبع‌های ترب (جست‌وجوی JSON سریع) */
export function isTorobUrl(url: string): boolean {
  try {
    return new URL(url).hostname.toLowerCase() === "api.torob.com";
  } catch {
    return false;
  }
}

/** بیشترین عمر برداشت ثبت‌شدهٔ ترب که ربات می‌خواند */
export const TOROB_SNAPSHOT_MAX_AGE_MS = 26 * 3600_000;

/** آخرین برداشت ترب به همان شکل پاسخ JSON جست‌وجو؛ کهنه یا نبود برداشت = خطای منبع. */
async function readTorobSnapshot(now = Date.now()): Promise<string> {
  const latest = await prisma.externalPriceSnapshot.findFirst({
    where: { source: "torob" },
    orderBy: { createdAt: "desc" },
    select: { body: true, createdAt: true },
  });
  if (!latest) throw new Error("برداشت روزانهٔ ترب هنوز ثبت نشده است");
  if (now - latest.createdAt.getTime() > TOROB_SNAPSHOT_MAX_AGE_MS) {
    throw new Error("برداشت ترب کهنه است (بیش از ۲۶ ساعت)");
  }
  return latest.body;
}

export type BotRunOptions = {
  maxDurationMs?: number;
  /** مهلت هر تلاش خواندن یک صفحه؛ پیش‌فرض FETCH_TIMEOUT_MS */
  fetchTimeoutMs?: number;
  onProgress?: (progress: { completed: number; total: number; currentSource: string }) => void;
};

export async function runPriceBot(options: BotRunOptions = {}): Promise<BotRunResult> {
  const lockStartedAt = globalForBotLock.__ahanagrinBotStartedAt ?? 0;
  if (globalForBotLock.__ahanagrinBotRunning && Date.now() - lockStartedAt < BOT_LOCK_MAX_AGE_MS) {
    throw new Error("PRICE_BOT_ALREADY_RUNNING");
  }
  globalForBotLock.__ahanagrinBotRunning = true;
  globalForBotLock.__ahanagrinBotStartedAt = Date.now();

  try {
    await ensureDefaultSources();

    const runId = new Date().toISOString();
    const runDeadlineMs = Date.now() + (options.maxDurationMs ?? PRICE_BOT_RUN_BUDGET_MS);
    const rawSources = await prisma.priceSource.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
    const sources = interleaveSourcesByDomain(rawSources);

    const [productRows, variantRows] = await Promise.all([
      prisma.product.findMany({
        where: { isActive: true },
        select: {
          id: true,
          slug: true,
          name: true,
          manufacturer: true,
          brand: true,
          standard: true,
          dimensions: true,
          thicknessMm: true,
          widthMm: true,
          lengthMm: true,
          unitOfSale: true,
          category: { select: { name: true } },
        },
      }),
      prisma.productVariant.findMany({
        where: { isActive: true, product: { isActive: true } },
        select: {
          id: true,
          productId: true,
          displayTitle: true,
          manufacturer: true,
          standard: true,
          dimensions: true,
          thicknessMm: true,
          widthMm: true,
          lengthMm: true,
          unitOfSale: true,
          isDefault: true,
          product: { select: { name: true, slug: true, category: { select: { name: true } } } },
        },
      }),
    ]);

    const targets: BotProduct[] = [
      ...variantRows.map<BotProduct>((v) => ({
        id: v.productId,
        productId: v.productId,
        variantId: v.id,
        slug: v.product.slug,
        name: `${familyNameForMatching(v.product.name)} ${v.displayTitle}`,
        categoryName: v.product.category.name,
        manufacturer: v.manufacturer,
        standard: v.standard,
        dimensions: v.dimensions,
        thicknessMm: v.thicknessMm?.toString() ?? null,
        widthMm: v.widthMm?.toString() ?? null,
        lengthMm: v.lengthMm?.toString() ?? null,
        unitOfSale: v.unitOfSale,
        isDefault: v.isDefault,
      })),
      ...productRows.map<BotProduct>((p) => ({
        id: p.id,
        productId: p.id,
        variantId: null,
        slug: p.slug,
        name: familyNameForMatching(p.name),
        categoryName: p.category.name,
        manufacturer: p.manufacturer,
        brand: p.brand,
        standard: p.standard,
        dimensions: p.dimensions,
        thicknessMm: p.thicknessMm?.toString() ?? null,
        widthMm: p.widthMm?.toString() ?? null,
        lengthMm: p.lengthMm?.toString() ?? null,
        unitOfSale: p.unitOfSale,
        isDefault: false,
      })),
    ];

    type QuoteRow = {
      sourceId: string;
      productId: string | null;
      variantId: string | null;
      rawLabel: string;
      amount: number;
      unit: string;
      basis: PriceBasis | null;
      observedBasis: PriceBasis | null;
      observedTax: TaxStatus | null;
      observedDelivery: DeliveryLocation | null;
      matchScore: number;
      batchId: string;
      declaredAt: Date | null;
      declaredDateOnly: boolean;
    };
    const results: BotSourceResult[] = [];
    const rows: QuoteRow[] = [];
    let matched = 0;
    let matchedFocus = 0;
    let datedFocus = 0;
    const collectionDay = tehranDay(new Date(runId));

    let completedCount = 0;
    const hostFailures = new Map<string, number>();
    const hostInFlight = new Map<string, number>();
    const hostWaiters = new Map<string, Array<() => void>>();
    const acquireHost = async (host: string) => {
      while ((hostInFlight.get(host) ?? 0) >= PER_HOST_CONCURRENCY) {
        await new Promise<void>((resolve) => hostWaiters.set(host, [...(hostWaiters.get(host) ?? []), resolve]));
      }
      hostInFlight.set(host, (hostInFlight.get(host) ?? 0) + 1);
    };
    // کارگرهایی که منتظر آزاد شدن ظرفیت یک دامنه‌اند (هر دامنه‌ای).
    let anyHostWaiters: Array<() => void> = [];
    const releaseHost = (host: string) => {
      hostInFlight.set(host, Math.max(0, (hostInFlight.get(host) ?? 1) - 1));
      const waiters = hostWaiters.get(host) ?? [];
      const next = waiters.shift();
      hostWaiters.set(host, waiters);
      next?.();
      const idle = anyHostWaiters;
      anyHostWaiters = [];
      for (const wake of idle) wake();
    };
    const readSource = async (
      source: (typeof sources)[number],
    ): Promise<{ rows: QuoteRow[]; result: BotSourceResult; matched: number }> => {
      const localRows: QuoteRow[] = [];
      let localMatched = 0;
      const host = sourceHost(source.url);
      if ((hostFailures.get(host) ?? 0) >= MAX_HOST_FAILURES_PER_RUN) {
        completedCount += 1;
        options.onProgress?.({ completed: completedCount, total: sources.length, currentSource: source.name });
        return {
          rows: [],
          result: {
            name: source.name,
            url: source.url,
            count: 0,
            error: `دامنهٔ ${host} در این اجرا در دسترس نبود؛ این صفحه بررسی نشد.`,
          },
          matched: 0,
        };
      }
      try {
        await acquireHost(host);
        let html: string;
        try {
          // بعد از انتظار برای نوبت دامنه، شاید دامنه در همین اجرا از دسترس خارج شده باشد.
          if ((hostFailures.get(host) ?? 0) >= MAX_HOST_FAILURES_PER_RUN) {
            throw new Error(`دامنهٔ ${host} در این اجرا در دسترس نبود؛ این صفحه بررسی نشد.`);
          }
          html = isTorobUrl(source.url)
            ? await readTorobSnapshot()
            : await fetchSourceHtmlWithRetry(source.url, runDeadlineMs, options.fetchTimeoutMs ?? FETCH_TIMEOUT_MS);
        } finally {
          releaseHost(host);
        }
        const items = parserFor(source.url)(html);
        const pageBasis = detectPageBasis(html);
        const defaults = sourceDefaultsFor(source.url);

        for (const item of items) {
          const matchSet = matchTargets(item.label, targets);
          // فقط قیمت‌هایی که دقیقاً با محصولات یا تنوع‌های فعال داخل سایت تطبیق دارند بررسی و ذخیره می‌شوند.
          if (!matchSet || matchSet.score < MIN_MATCH_SCORE) continue;
          const basis = basisForSource(source.url, item.basis, pageBasis ?? defaults?.basis ?? null, item.amount);
          // نرخ یک ضخامت برای چند ابعاد برگ فقط وقتی پخش می‌شود که مبنای آن کیلویی باشد.
          if (matchSet.sizeFanOut && basis !== "KILO") continue;
          localMatched += 1;
          const focusTarget = matchSet.products[0];
          if (isFocusProduct(focusTarget.categoryName ?? "") || isFocusProduct(focusTarget.name)) {
            matchedFocus += 1;
            const declared = item.declaredAt;
            if (declared && tehranDay(declared) === collectionDay &&
                (item.declaredDateOnly || declared.getTime() <= Date.now())) datedFocus += 1;
          }
          for (const matchedTarget of matchSet.products) {
          const match = { product: matchedTarget, score: matchSet.score };
          localRows.push({
            sourceId: source.id,
            productId: match.product.productId ?? match.product.id,
            variantId: match.product.variantId ?? null,
            rawLabel: item.label,
            amount: item.amount,
            unit: "تومان",
            basis,
            observedBasis: basis,
            observedTax: item.taxStatus === "UNKNOWN" ? null : item.taxStatus,
            observedDelivery: item.deliveryLocation === "UNKNOWN" ? null : item.deliveryLocation,
            matchScore: match.score,
            batchId: runId,
            declaredAt: item.declaredAt ?? null,
            declaredDateOnly: item.declaredDateOnly ?? false,
          });
          }
        }
        const emptyNote = items.length === 0 ? "هیچ ردیف قیمتی پیدا نشد؛ ساختار صفحه تغییر کرده است؟" : null;
        await prisma.priceSource
          .update({
            where: { id: source.id },
            data: { lastRunAt: new Date(), lastError: emptyNote, lastCount: localRows.length, basis: pageBasis ?? defaults?.basis ?? null },
          })
          .catch((err) => {
            console.warn("[price-bot] failed to update source status:", source.id, err);
          });
        completedCount += 1;
        options.onProgress?.({ completed: completedCount, total: sources.length, currentSource: source.name });
        return {
          rows: localRows,
          result: { name: source.name, url: source.url, count: localRows.length, error: emptyNote },
          matched: localMatched,
        };
      } catch (error) {
        const message = sourceErrorMessage(error);
        if (isHostDownError(error)) {
          hostFailures.set(host, (hostFailures.get(host) ?? 0) + 1);
        }
        await prisma.priceSource
          .update({
            where: { id: source.id },
            data: { lastRunAt: new Date(), lastError: message.slice(0, 300), lastCount: 0 },
          })
          .catch((err) => {
            console.warn("[price-bot] failed to update source error:", source.id, err);
          });
        completedCount += 1;
        options.onProgress?.({ completed: completedCount, total: sources.length, currentSource: source.name });
        return {
          rows: [],
          result: { name: source.name, url: source.url, count: 0, error: message },
          matched: 0,
        };
      }
    };

    const workerCount = Math.min(FETCH_CONCURRENCY, sources.length);
    const orderedOutcomes: Array<{ rows: QuoteRow[]; result: BotSourceResult; matched: number }> = new Array(
      sources.length,
    );
    // زمان‌بندی آگاه از دامنه: هر کارگر اولین منبعی را برمی‌دارد که دامنه‌اش ظرفیت آزاد دارد،
    // تا کارگرها پشت صفحه‌های یک سایت پرمنبع (مثل آهن پرایس) معطل نمانند و منابع انتهای فهرست
    // (مثل آهن بازار) به‌خاطر تمام شدن بودجهٔ اجرا تایم‌اوت نخورند.
    const pending: number[] = sources.map((_, index) => index);
    const pickNextSourceIndex = (): number | null => {
      for (let i = 0; i < pending.length; i += 1) {
        const host = sourceHost(sources[pending[i]].url);
        const blocked = (hostFailures.get(host) ?? 0) >= MAX_HOST_FAILURES_PER_RUN;
        if (blocked || (hostInFlight.get(host) ?? 0) < PER_HOST_CONCURRENCY) {
          return pending.splice(i, 1)[0];
        }
      }
      return null;
    };

    await Promise.all(
      Array.from({ length: workerCount }, async () => {
        while (pending.length > 0) {
          const currentIndex = pickNextSourceIndex();
          if (currentIndex === null) {
            await new Promise<void>((resolve) => anyHostWaiters.push(resolve));
            continue;
          }
          // readSource ظرفیت دامنه را هم‌زمان (پیش از اولین await) رزرو می‌کند.
          orderedOutcomes[currentIndex] = await readSource(sources[currentIndex]);
        }
      }),
    );

    for (const item of orderedOutcomes) {
      if (!item) continue;
      rows.push(...item.rows);
      results.push(item.result);
      matched += item.matched;
    }

    // حذف پیشنهادهای متفرقهٔ غیرمرتبط با محصولات سایت (فقط محصولات کاتالوگ نگه داشته می‌شوند)
    if (rows.length > 0) {
      await prisma.$transaction(
        async (tx) => {
          if (typeof tx.priceQuote.deleteMany === "function") {
            await tx.priceQuote.deleteMany({
              where: {
                OR: [{ productId: null }, { matchScore: { lt: MIN_MATCH_SCORE } }],
              },
            });
          }
          for (let i = 0; i < rows.length; i += 250) {
            const chunk = rows.slice(i, i + 250);
            await tx.priceQuote.updateMany({
              where: {
                status: "PENDING",
                batchId: { not: runId },
                matchScore: { lt: MANUAL_MATCH_SCORE },
                OR: chunk.map(({ sourceId, rawLabel, productId, variantId, basis, matchScore }) =>
                  productId && matchScore >= MIN_MATCH_SCORE
                    ? { sourceId, productId, variantId, basis }
                    : { sourceId, rawLabel, productId, variantId, basis, matchScore: { lt: MIN_MATCH_SCORE } },
                ),
              },
              data: { status: "IGNORED" },
            });
            await tx.priceQuote.createMany({ data: chunk });
          }
        },
        { maxWait: 10_000, timeout: 30_000 },
      );
    }

    return { runId, total: rows.length, matched, matchedFocus, datedFocus, sources: results };
  } finally {
    globalForBotLock.__ahanagrinBotRunning = false;
    globalForBotLock.__ahanagrinBotStartedAt = 0;
  }
}
