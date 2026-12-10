import { lookup as dnsLookupNative } from "node:dns/promises";
import { isIP } from "node:net";
import { prisma } from "@/lib/db";
import { toEnglishDigits } from "@/lib/format";
import {
  asUnitBasis,
  consensusFor,
  consensusSourceLabel,
  isFocusProduct,
  type ConsensusBlock,
  type ConsensusQuote,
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
 * ۴) به‌صورت غیرمخرب در صف `PENDING` ذخیره می‌کند و تنها با تأیید صریح و پس از اجماع ۳ مرجع مستقل منتشر می‌کند.
 */

export type PriceBasis = PriceUnitBasis;

export type ExtractedQuote = {
  label: string;
  amount: number;
  basis: PriceBasis | null;
  taxStatus: TaxStatus;
  deliveryLocation: DeliveryLocation;
  parserVersion: string;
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
};

export type BotSourceResult = { name: string; url: string; count: number; error: string | null };
export type BotRunResult = {
  runId: string;
  total: number;
  matched: number;
  sources: BotSourceResult[];
};

export type SourceMetadataRule = {
  basis: PriceBasis;
  defaultTaxStatus: TaxStatus;
  defaultDeliveryLocation: DeliveryLocation;
};

export const DEFAULT_PRICE_SOURCES = [
  // ورق
  { name: "آهن ملل — ورق", url: "https://ahanmelal.com/steel-sheet" },
  { name: "آهن آنلاین — ورق سیاه", url: "https://ahanonline.com/product-category/انواع-ورق/ورق-سیاه/" },
  { name: "پیوان — ورق سیاه", url: "https://pivan.co/product-category/sheet/st37-sheet" },
  { name: "پیوان — ورق گالوانیزه", url: "https://pivan.co/product-category/sheet/galvanize-sheet" },
  { name: "پیوان — ورق رنگی", url: "https://pivan.co/product-category/sheet/color-sheet" },
  { name: "آهن آسا — ورق", url: "https://www.ahanassa.com/product-category/sheet/" },
  // پروفیل
  { name: "آهن ملل — پروفیل", url: "https://ahanmelal.com/steel-profile-square-tube" },
  { name: "آهن آنلاین — پروفیل", url: "https://ahanonline.com/product-category/انواع-پروفیل/پروفیل/" },
  { name: "پیوان — پروفیل", url: "https://pivan.co/product-category/profile" },
  { name: "صبا پروفیل — پروفیل", url: "https://sabaprofile.com/" },
  // سایر مقاطع
  { name: "آهن ملل — میلگرد", url: "https://ahanmelal.com" },
  { name: "آهن آنلاین — میلگرد", url: "https://ahanonline.com/product-category/میلگرد/قیمت-میلگرد/" },
];

export const SOURCE_BASIS: Record<string, PriceBasis> = {
  "ahanmelal.com": "KILO",
  "ahanonline.com": "KILO",
  "pivan.co": "KILO",
  "ahanassa.com": "KILO",
  "sabaprofile.com": "KILO",
  "asroon.com": "KILO",
};

export const SOURCE_METADATA: Record<string, SourceMetadataRule> = {
  "ahanmelal.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "ahanonline.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "pivan.co": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "TEHRAN_WAREHOUSE" },
  "ahanassa.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "UNKNOWN" },
  "sabaprofile.com": { basis: "KILO", defaultTaxStatus: "EXCLUDED", defaultDeliveryLocation: "FACTORY" },
  "asroon.com": { basis: "KILO", defaultTaxStatus: "INCLUDED", defaultDeliveryLocation: "UNKNOWN" },
};

export function basisForSource(
  url: string,
  rowBasis: PriceBasis | null,
  pageBasis: PriceBasis | null,
): PriceBasis | null {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    if (SOURCE_BASIS[host]) return SOURCE_BASIS[host];
  } catch {
    // نشانی نامعتبر
  }
  return rowBasis ?? pageBasis;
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
];

const COATING_OR_TYPE_GROUPS = [
  ["سیاه", "st37", "st52", "گرم"],
  ["گالوانیزه"],
  ["روغنی", "سرد"],
  ["رنگی"],
  ["اسیدشویی", "اسید شویی"],
  ["آجدار", "a3", "a4", "a2"],
  ["ساده"],
  ["درزدار", "مبلی"],
  ["مانیسمان", "بدون درز"],
  ["استیل"],
  ["آلومینیوم"],
] as const;

const KNOWN_MANUFACTURERS: { canonical: string; aliases: string[] }[] = [
  { canonical: "مبارکه", aliases: ["مبارکه", "فولاد مبارکه"] },
  { canonical: "کاویان", aliases: ["کاویان", "فولاد کاویان"] },
  { canonical: "اکسین", aliases: ["اکسین", "اکسین اهواز"] },
  { canonical: "گیلان", aliases: ["گیلان", "فولاد گیلان"] },
  { canonical: "هفت الماس", aliases: ["هفت الماس"] },
  { canonical: "ذوب آهن", aliases: ["ذوب آهن", "اصفهان ذوب", "ذوب اهن"] },
  { canonical: "کویر", aliases: ["کویر", "کویر کاشان"] },
  { canonical: "میانه", aliases: ["میانه", "آذربایجان میانه"] },
  { canonical: "بناب", aliases: ["بناب", "شاهین بناب", "ظفر بناب"] },
  { canonical: "آیین صنعت", aliases: ["آیین صنعت"] },
  { canonical: "صبا", aliases: ["صبا", "صبا پروفیل"] },
  { canonical: "جهان پروفیل", aliases: ["جهان پروفیل", "جهان"] },
  { canonical: "تهران شرق", aliases: ["تهران شرق"] },
  { canonical: "سپاهان", aliases: ["سپاهان", "فولاد سپاهان"] },
  { canonical: "نیشابور", aliases: ["نیشابور", "فولاد خراسان"] },
  { canonical: "اهواز", aliases: ["اهواز", "گروه ملی"] },
  { canonical: "فولاد غرب", aliases: ["فولاد غرب"] },
];

const KNOWN_STANDARDS = ["st37", "st52", "a2", "a3", "a4", "s235", "s355"] as const;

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
  "تومان",
  "ریال",
  "کارخانه",
  "کارگاه",
  "شرکت",
  "تولید",
  "نوع",
  "سایز",
  "آهن",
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
  "آنالیز",
  "در",
  "با",
  "و",
  "از",
  "به",
  "بر",
  "این",
  "آن",
]);

const FETCH_TIMEOUT_MS = 15_000;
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
    .replace(/&#\d+;/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function cleanLabel(input: string): string {
  return stripTags(input)
    .replace(/^[\s|:•\-–]+/, "")
    .replace(/[\s|:•\-–]+$/, "")
    .slice(0, 200);
}

function hasKeyword(label: string): boolean {
  return KEYWORDS.some((word) => label.includes(word));
}

function parseAmount(raw: string): number | null {
  const digits = toEnglishDigits(raw).replace(/[^\d]/g, "");
  if (!digits) return null;
  const value = Number(digits);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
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

/** تشخیص دقیق مبنای قیمت: کیلو، تن، برگ/شیت، شاخه، متر یا واحد عمومی */
export function detectBasis(text: string): PriceBasis | null {
  const tokens = new Set(normalizeFa(text).split(" ").filter(Boolean));
  const matched: PriceBasis[] = [];
  if (KILO_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("KILO");
  if (TON_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("TON");
  if (SHEET_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("SHEET");
  if (BRANCH_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("BRANCH");
  if (METER_BASIS_WORDS.some((w) => tokens.has(w))) matched.push("METER");
  if (GENERIC_UNIT_WORDS.some((w) => tokens.has(w))) matched.push("UNIT");

  if (matched.length !== 1) return null;
  return matched[0];
}

export function detectTaxStatus(text: string): TaxStatus {
  const clean = normalizeFa(text);
  if (/(با ارزش افزوده|شامل ارزش افزوده|با مالیات|شامل مالیات|با احتساب ارزش افزوده)/.test(clean)) {
    return "INCLUDED";
  }
  if (/(بدون ارزش افزوده|بدون مالیات|غیرشامل ارزش افزوده|خالص بدون مالیات)/.test(clean)) {
    return "EXCLUDED";
  }
  return "UNKNOWN";
}

export function detectDeliveryLocation(text: string): DeliveryLocation {
  const clean = normalizeFa(text);
  if (/(انبار تهران|بنگاه تهران|بنگاه شاداباد|شاداباد)/.test(clean)) return "TEHRAN_WAREHOUSE";
  if (/(تحویل کارخانه|کارخانه)/.test(clean)) return "FACTORY";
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
) {
  if (out.length >= MAX_QUOTES_PER_SOURCE) return;
  const cleaned = cleanLabel(label);
  if (!cleaned || !hasKeyword(cleaned)) return;
  const parsed = parseAmount(rawAmount);
  if (parsed == null) return;
  const amount = /ریال/.test(rowText) ? Math.round(parsed / 10) : parsed;
  if (amount < MIN_AMOUNT_TOMAN || amount > MAX_AMOUNT_TOMAN) return;
  const key = `${cleaned}|${amount}`;
  if (seen.has(key)) return;
  seen.add(key);
  out.push({
    label: cleaned,
    amount,
    basis: detectBasis(cleaned) ?? detectBasis(rowText),
    taxStatus: detectTaxStatus(rowText),
    deliveryLocation: detectDeliveryLocation(rowText),
    parserVersion,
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
  if (!hasKeyword(line)) return null;
  const amounts = [...toEnglishDigits(line).matchAll(/\d{1,3}(?:[,٬]\d{3})+|\d{5,}/g)];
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

function parseAhanOnline(html: string): ExtractedQuote[] {
  const names = [...html.matchAll(/data-name="([^"]{2,160})"/g)];
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  let nameIndex = -1;

  for (const price of html.matchAll(/data-price="\d+"[^>]*>\s*([\d۰-۹,٬.]{3,})\s*</g)) {
    const index = price.index ?? 0;
    while (nameIndex + 1 < names.length && (names[nameIndex + 1].index ?? 0) < index) nameIndex += 1;
    if (nameIndex < 0) continue;
    pushQuote(out, seen, names[nameIndex][1], price[1], names[nameIndex][1], "ahanonline-v2");
  }

  return out;
}

function parseAhanMelal(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  const chunks = html.split(/class="tr trbody[^"]*"/).slice(1);

  for (const chunk of chunks) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const price = chunk.match(/priceText"?[^>]*>\s*([\d۰-۹,٬.]+)\s*</);
    if (!price) continue;
    const cells = [...chunk.matchAll(/class="?td"?[^>]*>([\s\S]{1,200}?)<\/div>/g)].map((cell) =>
      stripTags(cell[1]),
    );
    const label = cells.find((text) => text && hasKeyword(text));
    if (!label) continue;
    pushQuote(out, seen, label, price[1], chunk, "ahanmelal-v2");
  }

  return out.length >= 3 ? out : extractQuotes(html);
}

function parsePivan(html: string): ExtractedQuote[] {
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();

  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const contextText = stripTags((titleMatch?.[1] ?? "") + " " + (h1Match?.[1] ?? ""));
  const contextKeyword = KEYWORDS.find((keyword) => contextText.includes(keyword)) ?? "";

  for (const row of html.matchAll(/<tr[^>]*>([\s\S]{0,3000}?)<\/tr>/gi)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)]
      .map((cell) => stripTags(cell[1]))
      .filter(Boolean);
    if (cells.length < 4) continue;
    if (cells.some((cell) => cell === "واحد" || cell === "قیمت (تومان)" || cell === "قیمت(تومان)")) continue;

    const line = cells.join(" | ");
    const amounts = [...toEnglishDigits(line).matchAll(/\d{1,3}(?:[,٬]\d{3})+|\d{5,}/g)];
    if (amounts.length === 0) continue;
    const rawAmount = amounts[amounts.length - 1][0];

    const label = contextKeyword ? `${contextKeyword} ${line}` : line;
    pushQuote(out, seen, label, rawAmount, line, "pivan-v2");
  }

  return out.length > 0 ? out : extractQuotes(html);
}

type SourceParser = (html: string) => ExtractedQuote[];

const SOURCE_PARSERS: Record<string, SourceParser> = {
  "ahanonline.com": parseAhanOnline,
  "ahanmelal.com": parseAhanMelal,
  "pivan.co": parsePivan,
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

  text = text.replace(
    /(\d+(?:\.\d+)?)\s*(?:×|x|\*|در|به)\s*(\d+(?:\.\d+)?)/g,
    (_match, first: string, second: string) => {
      const pair = [canonicalNumber(first), canonicalNumber(second)].sort(
        (left, right) => Number(left) - Number(right),
      );
      return ` ${pair[0]}x${pair[1]} `;
    },
  );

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
  return /\d/.test(token);
}

function isDimensionToken(token: string): boolean {
  return /^\d+(?:\.\d+)?x\d+(?:\.\d+)?$/.test(token);
}

function shareKeyword(labelTokens: Set<string>, productTokens: string[]): boolean {
  // «پروفیل» و «قوطی» در بازار ایران هر دو یک خانوادهٔ مقطع توخالی هستند
  const isHollow = (t: string) => t === "پروفیل" || t === "قوطی";
  if (productTokens.some(isHollow) && ([...labelTokens].some(isHollow))) {
    return true;
  }
  return productTokens.some((token) => KEYWORDS.includes(token) && labelTokens.has(token));
}

type ExtractedAttributes = {
  coatings: Set<string>;
  thicknessMm: number | null;
  dimensions: string[];
  standards: Set<string>;
  manufacturer: string | null;
};

function extractThicknessMm(normalized: string): number | null {
  const m1 = normalized.match(/ضخامت\s+(\d+(?:\.\d+)?)/);
  if (m1) return Number(m1[1]);
  const m2 = normalized.match(/(\d+(?:\.\d+)?)\s*(?:میل|میلی\s*متر|میلیمتر|mm)\b/);
  if (m2) return Number(m2[1]);
  return null;
}

function extractAttributes(
  rawText: string,
  extra?: Partial<Pick<BotProduct, "manufacturer" | "brand" | "standard" | "dimensions" | "thicknessMm">>,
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
  const coatings = new Set<string>();
  for (const group of COATING_OR_TYPE_GROUPS) {
    const canon = group[0];
    if (group.some((alias) => norm.includes(alias))) {
      coatings.add(canon);
    }
  }

  let thicknessMm =
    extra?.thicknessMm != null && Number.isFinite(Number(extra.thicknessMm))
      ? Number(extra.thicknessMm)
      : extractThicknessMm(norm);
  if (thicknessMm != null && !Number.isFinite(thicknessMm)) thicknessMm = null;

  const dimensions = tokens.filter(isDimensionToken);
  const standards = new Set<string>(KNOWN_STANDARDS.filter((s) => tokens.includes(s)));

  let manufacturer: string | null = null;
  for (const m of KNOWN_MANUFACTURERS) {
    if (m.aliases.some((alias) => norm.includes(alias))) {
      manufacturer = m.canonical;
      break;
    }
  }

  return { coatings, thicknessMm, dimensions, standards, manufacturer };
}

/**
 * تطبیق سخت‌گیرانه بین ردیف منبع و محصول/تنوع سایت (۰ = رد).
 */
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

  // ۱) کنترل تضاد پوشش/نوع (ورق سیاه vs گالوانیزه vs روغنی؛ میلگرد آجدار vs ساده)
  if (labelAttrs.coatings.size > 0 && targetAttrs.coatings.size > 0) {
    const hasOverlap = [...labelAttrs.coatings].some((c) => targetAttrs.coatings.has(c));
    if (!hasOverlap) return 0;
  }

  // ۲) کنترل ضخامت صریح
  if (labelAttrs.thicknessMm !== null && targetAttrs.thicknessMm !== null) {
    if (Math.abs(labelAttrs.thicknessMm - targetAttrs.thicknessMm) > 0.05) {
      return 0;
    }
  }

  // ۳) کنترل ابعاد (۴۰×۴۰ یا ۱۰۰۰×۲۰۰۰)
  if (labelAttrs.dimensions.length > 0 && targetAttrs.dimensions.length > 0) {
    const dimOverlap = labelAttrs.dimensions.some((d) => targetAttrs.dimensions.includes(d));
    if (!dimOverlap) return 0;
  }

  // ۴) کنترل استاندارد/گرید (ST37 vs ST52، A2 vs A3)
  if (labelAttrs.standards.size > 0 && targetAttrs.standards.size > 0) {
    const stdOverlap = [...labelAttrs.standards].some((s) => targetAttrs.standards.has(s));
    if (!stdOverlap) return 0;
  }

  // ۵) کنترل کارخانه/برند در صورت مشخص‌بودن در کاتالوگ هدف
  if (targetAttrs.manufacturer && labelAttrs.manufacturer && targetAttrs.manufacturer !== labelAttrs.manufacturer) {
    return 0;
  }

  const shared = productTokens.filter((token) => labelTokens.has(token));
  const sharedNumbers = shared.filter(isNumericToken);
  const labelHasNumbers = [...labelTokens].some(isNumericToken);

  if (sharedNumbers.length === 0) {
    if (labelHasNumbers) return 0;
    return WEAK_MATCH_SCORE;
  }

  let score = 0;
  for (const token of shared) {
    if (!isNumericToken(token)) score += 1;
    else score += isDimensionToken(token) ? 5 : 3;
  }
  if (targetAttrs.manufacturer && labelAttrs.manufacturer === targetAttrs.manufacturer) {
    score += 2;
  }
  if (target.variantId) {
    score += 1;
  }
  return score;
}

export function scoreMatch(label: string, productName: string): number {
  return scoreTargetMatch(label, { id: "inline", slug: "inline", name: productName });
}

export function bestMatch(label: string, products: BotProduct[]): { product: BotProduct; score: number } | null {
  let best: { product: BotProduct; score: number } | null = null;
  let runnerUp = 0;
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
      best = { product, score };
    } else if (score > runnerUp) {
      runnerUp = score;
    }
  }

  if (best && best.score >= MIN_MATCH_SCORE) {
    if (runnerUp === best.score) return null;
    return best;
  }

  if (weak.length === 1) return { product: weak[0], score: WEAK_MATCH_SCORE };
  return null;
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

export async function assertSafePublicUrl(
  rawUrl: string,
  dnsResolver: DnsResolver = defaultDnsResolver,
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
  const records = await dnsResolver(host);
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
  options: { dnsResolver?: DnsResolver; fetchImpl?: typeof fetch } = {},
): Promise<string> {
  const fetchFn = options.fetchImpl ?? fetch;
  let currentUrl = await assertSafePublicUrl(url, options.dnsResolver);

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const response = await fetchFn(currentUrl, {
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; AhanAgrinPriceBot/2.0; +https://ahanagrin.ir)",
        accept: "text/html,application/xhtml+xml",
        "accept-language": "fa-IR,fa;q=0.9",
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cache: "no-store",
      redirect: "manual",
    });

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location || hop === MAX_REDIRECTS) {
        throw new Error(`تغییرمسیر غیرمجاز از ${currentUrl}`);
      }
      const nextUrl = new URL(location, currentUrl).href;
      currentUrl = await assertSafePublicUrl(nextUrl, options.dnsResolver);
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
      !contentType.includes("text/plain")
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

async function ensureDefaultSources(): Promise<void> {
  await prisma.priceSource.createMany({ data: DEFAULT_PRICE_SOURCES, skipDuplicates: true });
}

function isFocusSource(name: string): boolean {
  return isFocusProduct(name);
}

const globalForBotLock = globalThis as unknown as {
  __ahanagrinBotRunning?: boolean;
};

export async function runPriceBot(): Promise<BotRunResult> {
  if (globalForBotLock.__ahanagrinBotRunning) {
    throw new Error("PRICE_BOT_ALREADY_RUNNING");
  }
  globalForBotLock.__ahanagrinBotRunning = true;

  try {
    await ensureDefaultSources();

    const runId = new Date().toISOString();
    const sources = await prisma.priceSource.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "asc" },
    });
    sources.sort((left, right) => Number(isFocusSource(right.name)) - Number(isFocusSource(left.name)));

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
          product: { select: { slug: true, category: { select: { name: true } } } },
        },
      }),
    ]);

    const targets: BotProduct[] = [
      ...variantRows.map<BotProduct>((v) => ({
        id: v.productId,
        productId: v.productId,
        variantId: v.id,
        slug: v.product.slug,
        name: v.displayTitle,
        categoryName: v.product.category.name,
        manufacturer: v.manufacturer,
        standard: v.standard,
        dimensions: v.dimensions,
        thicknessMm: v.thicknessMm?.toString() ?? null,
        widthMm: v.widthMm?.toString() ?? null,
        lengthMm: v.lengthMm?.toString() ?? null,
        unitOfSale: v.unitOfSale,
      })),
      ...productRows.map<BotProduct>((p) => ({
        id: p.id,
        productId: p.id,
        variantId: null,
        slug: p.slug,
        name: p.name,
        categoryName: p.category.name,
        manufacturer: p.manufacturer,
        brand: p.brand,
        standard: p.standard,
        dimensions: p.dimensions,
        thicknessMm: p.thicknessMm?.toString() ?? null,
        widthMm: p.widthMm?.toString() ?? null,
        lengthMm: p.lengthMm?.toString() ?? null,
        unitOfSale: p.unitOfSale,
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
      matchScore: number;
      batchId: string;
    };
    const results: BotSourceResult[] = [];
    const rows: QuoteRow[] = [];
    let matched = 0;

    const readSource = async (
      source: (typeof sources)[number],
    ): Promise<{ rows: QuoteRow[]; result: BotSourceResult; matched: number }> => {
      const localRows: QuoteRow[] = [];
      let localMatched = 0;
      try {
        const html = await fetchSourceHtml(source.url);
        const items = parserFor(source.url)(html);
        const pageBasis = detectPageBasis(html);
        const defaults = sourceDefaultsFor(source.url);

        for (const item of items) {
          const match = bestMatch(item.label, targets);
          if (match) localMatched += 1;
          const basis = basisForSource(source.url, item.basis, pageBasis ?? defaults?.basis ?? null);
          localRows.push({
            sourceId: source.id,
            productId: match?.product.productId ?? match?.product.id ?? null,
            variantId: match?.product.variantId ?? null,
            rawLabel: item.label,
            amount: item.amount,
            unit: "تومان",
            basis,
            matchScore: match?.score ?? 0,
            batchId: runId,
          });
        }
        const emptyNote = items.length === 0 ? "هیچ ردیف قیمتی پیدا نشد؛ ساختار صفحه تغییر کرده است؟" : null;
        await prisma.priceSource.update({
          where: { id: source.id },
          data: { lastRunAt: new Date(), lastError: emptyNote, lastCount: items.length, basis: pageBasis ?? defaults?.basis ?? null },
        });
        return {
          rows: localRows,
          result: { name: source.name, url: source.url, count: items.length, error: emptyNote },
          matched: localMatched,
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : "خطای نامشخص";
        await prisma.priceSource.update({
          where: { id: source.id },
          data: { lastRunAt: new Date(), lastError: message.slice(0, 300), lastCount: 0 },
        });
        return {
          rows: [],
          result: { name: source.name, url: source.url, count: 0, error: message },
          matched: 0,
        };
      }
    };

    const FETCH_CONCURRENCY = 2;
    for (let index = 0; index < sources.length; index += FETCH_CONCURRENCY) {
      const chunk = await Promise.all(sources.slice(index, index + FETCH_CONCURRENCY).map(readSource));
      for (const item of chunk) {
        rows.push(...item.rows);
        results.push(item.result);
        matched += item.matched;
      }
    }

    // تنها اگر حداقل یک منبع داده برگرداند، صف PENDING به‌صورت اتمیک جایگزین می‌شود؛
    // در قطعی کامل شبکه یا همهٔ منابع، داده‌های قبلی حفظ می‌شوند.
    if (rows.length > 0) {
      await prisma.$transaction(async (tx) => {
        await tx.priceQuote.deleteMany({ where: { status: "PENDING" } });
        await tx.priceQuote.createMany({ data: rows });
      });
    }

    return { runId, total: rows.length, matched, sources: results };
  } finally {
    globalForBotLock.__ahanagrinBotRunning = false;
  }
}

export type PublishBlock = ConsensusBlock;

/**
 * انتشار قیمت‌های تأییدشده برای محصولات/تنوع‌های دارای اجماع ۳ مرجع مستقل.
 * نکته مهم: هرگز وضعیت `SiteSetting.pricesEnabled` را به‌صورت خودکار تغییر نمی‌دهد.
 */
export async function publishPendingQuotes(
  userId: string | null,
  options: {
    productId?: string;
    variantId?: string | null;
    batchId?: string;
    overrideAmount?: number;
    overrideReason?: string;
  } = {},
): Promise<{
  applied: number;
  unmatched: number;
  blocked: Record<ConsensusBlock, number>;
  slugs: string[];
}> {
  const [settingsRow, quotes] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "singleton" }, select: { priceStaleHours: true } }).catch(() => null),
    prisma.priceQuote.findMany({
      where: {
        status: "PENDING",
        productId: options.productId ? options.productId : { not: null },
        ...(options.variantId !== undefined ? { variantId: options.variantId } : {}),
        ...(options.batchId ? { batchId: options.batchId } : {}),
        matchScore: { gte: MIN_MATCH_SCORE },
      },
      orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }],
      include: { source: { select: { name: true, url: true } } },
    }),
  ]);

  const now = new Date();
  const hours = settingsRow?.priceStaleHours && settingsRow.priceStaleHours > 0 ? settingsRow.priceStaleHours : 24;
  const expiresAt = new Date(now.getTime() + hours * 3600 * 1000);

  const grouped = new Map<string, typeof quotes>();
  for (const quote of quotes) {
    const key = `${quote.productId}::${quote.variantId ?? ""}`;
    const list = grouped.get(key) ?? [];
    list.push(quote);
    grouped.set(key, list);
  }

  const productIds = [...new Set(quotes.map((q) => q.productId).filter(Boolean) as string[])];
  const variantIds = [...new Set(quotes.map((q) => q.variantId).filter(Boolean) as string[])];

  const [productRows, variantRows] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: productIds } },
      select: { id: true, slug: true, name: true, unitOfSale: true },
    }),
    variantIds.length
      ? prisma.productVariant.findMany({
          where: { id: { in: variantIds } },
          select: { id: true, displayTitle: true, unitOfSale: true },
        })
      : Promise.resolve([]),
  ]);

  const productById = new Map(productRows.map((product) => [product.id, product]));
  const variantById = new Map(variantRows.map((variant) => [variant.id, variant]));

  const order = [...grouped.keys()].sort((left, right) => {
    const leftName = productById.get(left.split("::")[0])?.name ?? "";
    const rightName = productById.get(right.split("::")[0])?.name ?? "";
    return Number(isFocusProduct(rightName)) - Number(isFocusProduct(leftName));
  });

  let applied = 0;
  const blocked: Record<ConsensusBlock, number> = {
    noSources: 0,
    unclearBasis: 0,
    unitMismatch: 0,
    insufficientSources: 0,
    unclearTax: 0,
    deliveryMismatch: 0,
    staleQuote: 0,
    noAgreement: 0,
  };
  const slugs: string[] = [];

  for (const key of order) {
    const [productId, rawVariantId] = key.split("::");
    const variantId = rawVariantId || null;
    const group = grouped.get(key) ?? [];
    const product = productById.get(productId);
    const variant = variantId ? variantById.get(variantId) : null;
    const unitOfSale = (variant?.unitOfSale ?? product?.unitOfSale)?.trim() || "شاخه";
    const targetName = variant?.displayTitle ?? product?.name ?? "";

    const decision = consensusFor(
      group.map<ConsensusQuote>((quote) => {
        const defaults = sourceDefaultsFor(quote.source.url);
        const rowTax = detectTaxStatus(quote.rawLabel);
        const rowDelivery = detectDeliveryLocation(quote.rawLabel);
        return {
          id: quote.id,
          sourceName: quote.source.name,
          sourceUrl: quote.source.url,
          amount: Number(quote.amount),
          matchScore: quote.matchScore,
          basis: quote.basis,
          taxStatus: rowTax !== "UNKNOWN" ? rowTax : (defaults?.defaultTaxStatus ?? "UNKNOWN"),
          deliveryLocation:
            rowDelivery !== "UNKNOWN" ? rowDelivery : (defaults?.defaultDeliveryLocation ?? "UNKNOWN"),
          fetchedAt: quote.fetchedAt,
        };
      }),
      unitOfSale,
      { maxAgeHours: hours, now, productName: targetName },
    );

    const hasExplicitOverride =
      Boolean(options.overrideAmount && options.overrideAmount > 0) &&
      options.productId === productId &&
      (options.variantId === undefined || options.variantId === variantId);

    if (!decision.ok && !hasExplicitOverride) {
      blocked[decision.reason] += 1;
      continue;
    }

    const consensusAmount = decision.ok ? decision.amount : 0;
    const amount = hasExplicitOverride ? (options.overrideAmount as number) : consensusAmount;
    const edited = !decision.ok || amount !== consensusAmount;
    const reasonSuffix = options.overrideReason ? ` (علت: ${options.overrideReason})` : "";

    const label = edited
      ? `ویرایش دستی مدیر${decision.ok ? ` — اجماع ${decision.used.length} منبع` : ""}`
      : consensusSourceLabel(decision as Extract<typeof decision, { ok: true }>);

    const note = edited
      ? `${decision.ok ? `اجماع ${decision.amount} تومان بود؛ ` : "انتشار دستی مدیر؛ "}مبلغ نهایی ${amount} تومان${reasonSuffix}`.slice(
          0,
          280,
        )
      : (decision as Extract<typeof decision, { ok: true }>).used
          .map((item) => `${item.sourceName}(w=${item.weight}): ${item.amount}`)
          .join(" | ")
          .slice(0, 280);

    const usedIds = new Set<string>();
    if (decision.ok) {
      for (const item of decision.used) {
        const found = group.find(
          (quote) => quote.source.name === item.sourceName && Number(quote.amount) === item.amount,
        );
        if (found) usedIds.add(found.id);
      }
    }

    try {
      await prisma.$transaction(async (tx) => {
        await tx.priceEntry.create({
          data: {
            productId,
            variantId,
            amount,
            unit: unitOfSale,
            source: label,
            note: note || null,
            published: true,
            expiresAt,
            createdById: userId,
          },
        });
        if (variantId) {
          await tx.productVariant.update({
            where: { id: variantId },
            data: {
              priceMode: "FIXED",
              priceAmount: amount,
              priceUnit: unitOfSale,
              priceSource: label,
              pricePublished: true,
              priceUpdatedAt: now,
              priceExpiresAt: expiresAt,
            },
          });
        } else {
          await tx.product.update({
            where: { id: productId },
            data: {
              priceMode: "FIXED",
              priceAmount: amount,
              priceUnit: unitOfSale,
              priceSource: label,
              pricePublished: true,
              priceUpdatedAt: now,
              priceExpiresAt: expiresAt,
            },
          });
        }
        if (usedIds.size) {
          await tx.priceQuote.updateMany({
            where: { id: { in: [...usedIds] } },
            data: { status: "APPLIED", appliedAt: now },
          });
        }
        const rest = group.filter((quote) => !usedIds.has(quote.id)).map((quote) => quote.id);
        if (rest.length) {
          await tx.priceQuote.updateMany({ where: { id: { in: rest } }, data: { status: "IGNORED" } });
        }
      });
      applied += 1;
      if (product?.slug) slugs.push(product.slug);
    } catch (error) {
      console.error("[price-bot] publish failed", productId, variantId, error);
    }
  }

  const unmatched = await prisma.priceQuote.count({ where: { status: "PENDING" } });
  return { applied, unmatched, blocked, slugs };
}
