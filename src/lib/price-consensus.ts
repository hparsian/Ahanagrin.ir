/**
 * قاعدهٔ «میانگین چند مرجع» برای قیمت روز.
 *
 * هدف: هیچ قیمت تک‌منبعی روی سایت نرود. برای هر محصول:
 * ۱) از هر سایت معتبر فقط بهترین ردیف نگه داشته می‌شود،
 * ۲) قیمت‌های پرت (دور از میانه بیش از حد مجاز) کنار گذاشته می‌شوند،
 * ۳) اگر حداقل دو سایت هم‌خوان بمانند، میانگین آن‌ها منتشر می‌شود.
 *
 * انتخاب دستی مدیر (امتیاز ۹۹) همیشه برنده است؛ چون خود مدیر آن را دیده و تأیید کرده.
 */

export type ConsensusQuote = {
  id: string;
  sourceName: string;
  sourceUrl: string;
  amount: number;
  matchScore: number;
  basis: string | null;
};

export type ConsensusUse = { sourceName: string; amount: number };

export type ConsensusBlock =
  | "noSources"
  | "unclearBasis"
  | "unitMismatch"
  | "singleSource"
  | "noAgreement";

export type ConsensusResult =
  | {
      ok: true;
      amount: number;
      low: number;
      high: number;
      used: ConsensusUse[];
      dropped: ConsensusUse[];
      /** انتخاب دستی مدیر؛ میانگین نیست */
      manual: boolean;
    }
  | { ok: false; reason: ConsensusBlock };

/** امتیاز تطبیق دستی مدیر (از صفحهٔ ربات) */
export const MANUAL_SCORE = 99;
/** حداقل امتیاز تطبیق خودکار برای ورود به میانگین */
export const MIN_MATCH_SCORE = 3;
/** کمینهٔ تعداد سایت‌های هم‌خوان برای ساختن میانگین */
export const MIN_SOURCES = 2;
/** بیشترین فاصلهٔ مجاز هر قیمت از میانه (۲۰٪) */
export const MAX_DEVIATION = 0.2;
/** بیشترین پراکندگی مجاز میان قیمت‌های پذیرفته‌شده (۲۵٪) */
export const MAX_SPREAD = 0.25;

/** دسته‌های اولویت‌دار سایت: ورق و پروفیل */
const FOCUS_PATTERN = /(ورق|پروفیل|قوطی)/;

function plain(input: string): string {
  return input
    .replace(/\u064A/g, "ی")
    .replace(/\u0643/g, "ک")
    .replace(/[\u200c\u200e\u200f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** آیا این محصول در دستهٔ اولویت‌دار (ورق/پروفیل) است؟ */
export function isFocusProduct(name: string): boolean {
  return FOCUS_PATTERN.test(plain(name));
}

/** کلید سایت منبع؛ صفحه‌های مختلف یک سایت یک مرجع حساب می‌شوند */
export function siteKeyOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

function isKiloUnit(unitOfSale: string): boolean {
  return /کیلو/.test(plain(unitOfSale));
}

function basisMatches(basis: string, unitOfSale: string): boolean {
  return (basis === "KILO") === isKiloUnit(unitOfSale);
}

/** قیمت را به نزدیک‌ترین ۱۰۰ تومان گرد می‌کند تا ارقام ساختگی دیده نشود */
export function roundPrice(value: number): number {
  return Math.round(value / 100) * 100;
}

function median(values: number[]): number {
  const sorted = [...values].sort((left, right) => left - right);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

/** بهترین ردیف هر سایت؛ سایت تکراری یک بار شمرده می‌شود */
function bestPerSite(quotes: ConsensusQuote[]): ConsensusQuote[] {
  const sorted = [...quotes]
    .filter((quote) => quote.matchScore >= MIN_MATCH_SCORE && quote.amount > 0)
    .sort((left, right) => right.matchScore - left.matchScore || left.amount - right.amount);
  const seen = new Set<string>();
  const best: ConsensusQuote[] = [];
  for (const quote of sorted) {
    const key = siteKeyOf(quote.sourceUrl);
    if (seen.has(key)) continue;
    seen.add(key);
    best.push(quote);
  }
  return best;
}

/**
 * میانگین قیمت معتبر چند مرجع برای یک محصول.
 * خروجی `ok: false` یعنی قیمت منتشر نمی‌شود؛ دلیلش برای مدیر نمایش داده می‌شود.
 */
export function consensusFor(quotes: ConsensusQuote[], unitOfSale: string): ConsensusResult {
  if (!quotes.length) return { ok: false, reason: "noSources" };

  // انتخاب دستی مدیر بر همه چیز اولویت دارد
  const manual = quotes.find((quote) => quote.matchScore >= MANUAL_SCORE);
  if (manual && manual.amount > 0) {
    const basis = manual.basis === "KILO" || manual.basis === "UNIT" ? manual.basis : null;
    if (basis && !basisMatches(basis, unitOfSale)) return { ok: false, reason: "unitMismatch" };
    const amount = roundPrice(manual.amount);
    return {
      ok: true,
      amount,
      low: amount,
      high: amount,
      used: [{ sourceName: manual.sourceName, amount }],
      dropped: [],
      manual: true,
    };
  }

  const strong = bestPerSite(quotes);
  if (!strong.length) {
    const hasBasis = quotes.some((quote) => !quote.basis);
    return { ok: false, reason: hasBasis ? "unclearBasis" : "noSources" };
  }

  const usable: ConsensusQuote[] = [];
  for (const quote of strong) {
    if (!quote.basis) return { ok: false, reason: "unclearBasis" };
    if (!basisMatches(quote.basis, unitOfSale)) return { ok: false, reason: "unitMismatch" };
    usable.push(quote);
  }

  if (usable.length < MIN_SOURCES) return { ok: false, reason: "singleSource" };

  const center = median(usable.map((quote) => quote.amount));
  const kept: ConsensusQuote[] = [];
  const dropped: ConsensusUse[] = [];
  for (const quote of usable) {
    if (Math.abs(quote.amount - center) / center > MAX_DEVIATION) {
      dropped.push({ sourceName: quote.sourceName, amount: quote.amount });
      continue;
    }
    kept.push(quote);
  }

  if (kept.length < MIN_SOURCES) return { ok: false, reason: "noAgreement" };

  const amounts = kept.map((quote) => quote.amount);
  const low = Math.min(...amounts);
  const high = Math.max(...amounts);
  const mean = amounts.reduce((sum, value) => sum + value, 0) / amounts.length;
  if ((high - low) / median(amounts) > MAX_SPREAD) return { ok: false, reason: "noAgreement" };

  return {
    ok: true,
    amount: roundPrice(mean),
    low: roundPrice(low),
    high: roundPrice(high),
    used: kept.map((quote) => ({ sourceName: quote.sourceName, amount: quote.amount })),
    dropped,
    manual: false,
  };
}

/** توضیح کوتاه دلیل منتشرنشدن، برای پیام پنل */
export const CONSENSUS_BLOCK_LABEL: Record<ConsensusBlock, string> = {
  noSources: "هیچ ردیف معتبری از منابع پیدا نشد",
  unclearBasis: "مبنای قیمت (کیلو یا واحد) روشن نیست",
  unitMismatch: "مبنای قیمت با واحد فروش نمی‌خواند",
  singleSource: "فقط یک مرجع قیمت داده است",
  noAgreement: "قیمت مراجع با هم اختلاف زیاد دارد",
};

/** متن منبع برای ثبت در تاریخچهٔ قیمت */
export function consensusSourceLabel(result: Extract<ConsensusResult, { ok: true }>): string {
  if (result.manual) return `ویرایش مدیر — ${result.used[0]?.sourceName ?? "بدون منبع"}`;
  const names = result.used.map((item) => item.sourceName).join("، ");
  return `میانگین ${result.used.length} منبع: ${names}`;
}
