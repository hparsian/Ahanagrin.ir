/**
 * موتور اجماع وزن‌دار چند مرجع مستقل برای قیمت روز.
 *
 * اصول:
 * ۱) حداقل ۳ دامنهٔ مستقل و معتبر برای انتشار خودکار لازم است (MIN_SOURCES = 3).
 * ۲) وزن مراجع بر پایهٔ دسته‌بندی (ورق / پروفیل / عمومی) و اعتبار منبع تعریف و در لحظه نرمال می‌شود.
 * ۳) واحد فروش، وضعیت مالیات (ارزش افزوده)، تازگی داده و محل تحویل نباید با هم مخلوط شوند.
 * ۴) مقادیر پرت بر پایهٔ میانه (Median) حذف و علت آن ثبت می‌شود.
 * ۵) انتخاب دستی مدیر (امتیاز ۹۹) با ثبت دلیل معتبر در AuditLog اعمال می‌شود.
 */

import { tehranDay } from "@/lib/price-series";

export type TaxStatus = "INCLUDED" | "EXCLUDED" | "UNKNOWN";
export type DeliveryLocation = "FACTORY" | "TEHRAN_WAREHOUSE" | "DESTINATION" | "UNKNOWN";
export type PriceUnitBasis = "KILO" | "TON" | "SHEET" | "BRANCH" | "METER" | "UNIT";

export type ConsensusQuote = {
  id: string;
  sourceName: string;
  sourceUrl: string;
  amount: number;
  matchScore: number;
  basis: string | null;
  weight?: number;
  taxStatus?: TaxStatus;
  deliveryLocation?: DeliveryLocation;
  fetchedAt?: Date | string;
  declaredAt?: Date | string | null;
  declaredDateOnly?: boolean;
};

export type ConsensusUse = {
  sourceName: string;
  domain: string;
  amount: number;
  weight: number;
};

export type ConsensusDropped = {
  sourceName: string;
  domain?: string;
  amount: number;
  reason: "outlier" | "stale" | "tax" | "delivery";
};

export type ConsensusBlock =
  | "noSources"
  | "unclearBasis"
  | "unitMismatch"
  | "insufficientSources"
  | "unclearTax"
  | "deliveryMismatch"
  | "staleQuote"
  | "noAgreement";

export type ConsensusResult =
  | {
      ok: true;
      amount: number;
      low: number;
      high: number;
      median: number;
      used: ConsensusUse[];
      dropped: ConsensusDropped[];
      /** انتخاب دستی مدیر؛ میانگین چند منبع نیست */
      manual: boolean;
      taxStatus: TaxStatus;
      deliveryLocation: DeliveryLocation;
    }
  | {
      ok: false;
      reason: ConsensusBlock;
      sourceCount?: number;
      dropped?: ConsensusDropped[];
    };

/** امتیاز تطبیق دستی مدیر (از صفحهٔ ربات) */
export const MANUAL_SCORE = 99;
/** حداقل امتیاز تطبیق خودکار برای ورود به اجماع */
export const MIN_MATCH_SCORE = 3;
/** کمینهٔ تعداد سایت‌های مستقل هم‌خوان برای ساختن میانگین وزن‌دار */
export const MIN_SOURCES = 3;
/** بیشترین فاصلهٔ مجاز هر قیمت از میانه (۲۰٪) */
export const MAX_DEVIATION = 0.2;
/** بیشترین پراکندگی مجاز میان قیمت‌های پذیرفته‌شده (۲۵٪) */
export const MAX_SPREAD = 0.25;
/** حداکثر سن مجاز قیمت منبع (ساعت) */
export const DEFAULT_MAX_AGE_HOURS = 48;

/** وزن‌های پایهٔ مراجع مستقل (در صورت نبود منبع در دسته‌بندی، بین منابع فعال نرمال می‌شود) */
export const DEFAULT_DOMAIN_WEIGHTS: Record<string, number> = {
  "ahanonline.com": 0.3,
  "pivan.co": 0.25,
  "ahanmelal.com": 0.2,
  "ahanprice.com": 0.2,
  "ahanbazar.com": 0.1,
  "markazeahan.com": 0.1,
  "ahanassa.com": 0.15,
  "sabaprofile.com": 0.15,
  "asroon.com": 0.1,
};

export const CATEGORY_DOMAIN_WEIGHTS: Record<"sheet" | "profile" | "general", Record<string, number>> = {
  sheet: {
    "ahanonline.com": 0.3,
    "pivan.co": 0.25,
    "ahanmelal.com": 0.2,
    "ahanprice.com": 0.2,
    "ahanbazar.com": 0.1,
    "markazeahan.com": 0.1,
  },
  profile: {
    "ahanonline.com": 0.3,
    "pivan.co": 0.25,
    "ahanmelal.com": 0.2,
    "ahanprice.com": 0.2,
    "ahanbazar.com": 0.1,
    "markazeahan.com": 0.1,
  },
  general: {
    "ahanonline.com": 0.3,
    "pivan.co": 0.25,
    "ahanmelal.com": 0.2,
    "ahanprice.com": 0.2,
    "ahanbazar.com": 0.1,
    "markazeahan.com": 0.1,
  },
};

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

export function detectProductGroup(name: string): "sheet" | "profile" | "general" {
  const clean = plain(name);
  if (/ورق/.test(clean)) return "sheet";
  if (/(پروفیل|قوطی|لوله)/.test(clean)) return "profile";
  return "general";
}

/** کلید سایت منبع؛ صفحه‌های مختلف یک دامنه یک مرجع مستقل حساب می‌شوند */
export function siteKeyOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return url.trim().toLowerCase();
  }
}

export function expectedBasisForUnitOfSale(unitOfSale: string): PriceUnitBasis {
  const normalized = plain(unitOfSale);
  if (/کیلو/.test(normalized)) return "KILO";
  if (/تن/.test(normalized)) return "TON";
  if (/برگ|شیت/.test(normalized)) return "SHEET";
  if (/شاخه/.test(normalized)) return "BRANCH";
  if (/متر/.test(normalized)) return "METER";
  return "UNIT";
}

export function basisLabelFa(basis: PriceUnitBasis): string {
  switch (basis) {
    case "KILO":
      return "کیلوگرم";
    case "TON":
      return "تن";
    case "SHEET":
      return "برگ";
    case "BRANCH":
      return "شاخه";
    case "METER":
      return "متر";
    default:
      return "عدد";
  }
}

const VALID_BASIS = new Set<PriceUnitBasis>(["KILO", "TON", "SHEET", "BRANCH", "METER", "UNIT"]);

export function asUnitBasis(value: string | null | undefined): PriceUnitBasis | null {
  if (!value) return null;
  const upper = value.trim().toUpperCase() as PriceUnitBasis;
  return VALID_BASIS.has(upper) ? upper : null;
}

/**
 * جداسازی سخت‌گیرانهٔ واحدهای قیمت:
 * کیلوگرم، تن، شاخه، برگ، متر و واحد عمومی بدون تبدیل وزن صریح با هم مخلوط نمی‌شوند.
 */
export function basisMatches(basis: string, unitOfSale: string): boolean {
  const sourceBasis = asUnitBasis(basis);
  if (!sourceBasis) return false;
  const targetBasis = expectedBasisForUnitOfSale(unitOfSale);
  return sourceBasis === targetBasis;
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

export function resolveSourceWeight(
  quote: Pick<ConsensusQuote, "sourceUrl" | "weight">,
  group: "sheet" | "profile" | "general" = "general",
): number {
  if (typeof quote.weight === "number" && Number.isFinite(quote.weight) && quote.weight > 0) {
    return quote.weight;
  }
  const domain = siteKeyOf(quote.sourceUrl);
  return CATEGORY_DOMAIN_WEIGHTS[group][domain] ?? DEFAULT_DOMAIN_WEIGHTS[domain] ?? 0.1;
}

/** بهترین ردیف هر سایت؛ دامنهٔ تکراری فقط یک بار (مستقل) شمرده می‌شود */
function bestPerSite(quotes: ConsensusQuote[]): ConsensusQuote[] {
  const sorted = [...quotes]
    .filter((quote) => quote.matchScore >= MIN_MATCH_SCORE && Number.isFinite(quote.amount) && quote.amount > 0)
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

function distinctSiteCount(quotes: ConsensusQuote[]): number {
  return new Set(quotes.map((quote) => siteKeyOf(quote.sourceUrl))).size;
}

export type ConsensusOptions = {
  minSources?: number;
  maxAgeHours?: number;
  now?: Date;
  productName?: string;
  requireKnownTax?: boolean;
  requireCurrentTehranDay?: boolean;
};

/**
 * اجماع وزن‌دار قیمت چند مرجع مستقل برای یک محصول یا تنوع.
 */
export function consensusFor(
  quotes: ConsensusQuote[],
  unitOfSale: string,
  options: ConsensusOptions = {},
): ConsensusResult {
  if (!quotes.length) return { ok: false, reason: "noSources" };

  const minSources = Math.max(1, options.minSources ?? MIN_SOURCES);
  const maxAgeHours = options.maxAgeHours ?? DEFAULT_MAX_AGE_HOURS;
  const nowMs = (options.now ?? new Date()).getTime();
  const group = options.productName ? detectProductGroup(options.productName) : "general";

  // انتخاب دستی مدیر بر اجماع خودکار اولویت دارد (مشروط به هم‌خوانی واحد)
  const manual = options.requireCurrentTehranDay ? undefined : quotes.find((quote) => quote.matchScore >= MANUAL_SCORE);
  if (manual && manual.amount > 0) {
    const basis = asUnitBasis(manual.basis);
    if (basis && !basisMatches(basis, unitOfSale)) {
      return { ok: false, reason: "unitMismatch" };
    }
    const amount = roundPrice(manual.amount);
    const domain = siteKeyOf(manual.sourceUrl);
    return {
      ok: true,
      amount,
      low: amount,
      high: amount,
      median: amount,
      used: [{ sourceName: manual.sourceName, domain, amount, weight: 1 }],
      dropped: [],
      manual: true,
      taxStatus: manual.taxStatus ?? "UNKNOWN",
      deliveryLocation: manual.deliveryLocation ?? "UNKNOWN",
    };
  }

  const valid = quotes.filter(
    (quote) => quote.matchScore >= MIN_MATCH_SCORE && Number.isFinite(quote.amount) && quote.amount > 0,
  );
  if (!valid.length) {
    return { ok: false, reason: "noSources" };
  }

  const validSiteCount = distinctSiteCount(valid);
  const hasAnyUnclearBasis = valid.some((quote) => !quote.basis);
  const basisMatchedRaw = valid.filter((quote) => Boolean(quote.basis && basisMatches(quote.basis, unitOfSale)));
  const basisSiteCount = distinctSiteCount(basisMatchedRaw);

  if (basisSiteCount === 0) {
    return { ok: false, reason: hasAnyUnclearBasis ? "unclearBasis" : "unitMismatch" };
  }
  if (basisSiteCount < minSources && validSiteCount > basisSiteCount) {
    const unmatchedSites = valid.filter((q) => !q.basis || !basisMatches(q.basis, unitOfSale));
    const missingBasis = unmatchedSites.some((q) => !q.basis);
    return { ok: false, reason: missingBasis ? "unclearBasis" : "unitMismatch" };
  }

  // فیلتر تازگی (Freshness) بر اساس تاریخ اعلام منبع یا تاریخ دریافت ربات
  const freshRaw: ConsensusQuote[] = [];
  const dropped: ConsensusDropped[] = [];
  for (const quote of basisMatchedRaw) {
    const maxAgeMs = maxAgeHours * 3600_000;
    const sourceMs = quote.declaredAt == null ? NaN : new Date(quote.declaredAt).getTime();
    const fetchedMs = quote.fetchedAt == null ? NaN : new Date(quote.fetchedAt).getTime();
    const inWindow = (ts: number) => Number.isFinite(ts) && ts <= nowMs && nowMs - ts <= maxAgeMs;
    const fallbackMs = Number.isFinite(sourceMs) ? sourceMs : fetchedMs;
    const stale = options.requireCurrentTehranDay
      ? !inWindow(fetchedMs) ||
        !Number.isFinite(sourceMs) ||
        tehranDay(new Date(sourceMs)) !== tehranDay(new Date(nowMs)) ||
        (!quote.declaredDateOnly && (!inWindow(sourceMs) || sourceMs > fetchedMs))
      : Number.isFinite(fallbackMs) && nowMs - fallbackMs > maxAgeMs;
    if (stale) {
      dropped.push({
        sourceName: quote.sourceName,
        domain: siteKeyOf(quote.sourceUrl),
        amount: quote.amount,
        reason: "stale",
      });
      continue;
    }
    freshRaw.push(quote);
  }

  const freshSiteCount = distinctSiteCount(freshRaw);
  if (freshSiteCount === 0 && dropped.some((d) => d.reason === "stale")) {
    return { ok: false, reason: "staleQuote", sourceCount: 0, dropped };
  }

  // کنترل سازگاری وضعیت مالیات (ارزش افزوده) با انتخاب بزرگ‌ترین خوشهٔ معتبر
  const explicitTaxes = new Set(
    freshRaw.map((q) => q.taxStatus).filter((t): t is TaxStatus => Boolean(t && t !== "UNKNOWN")),
  );
  let taxPool = freshRaw;
  let resolvedTax: TaxStatus = explicitTaxes.size === 1 ? [...explicitTaxes][0] : "UNKNOWN";

  if (options.requireKnownTax && explicitTaxes.size === 0) {
    return { ok: false, reason: "unclearTax", sourceCount: freshSiteCount, dropped };
  }

  if (explicitTaxes.size > 1 || (options.requireKnownTax && freshRaw.some((q) => !q.taxStatus || q.taxStatus === "UNKNOWN"))) {
    const taxCandidates: TaxStatus[] = ["EXCLUDED", "INCLUDED"];
    let chosenTax: TaxStatus | null = null;
    let chosenPool: ConsensusQuote[] = [];
    for (const candidate of taxCandidates) {
      const subset = options.requireKnownTax
        ? freshRaw.filter((q) => q.taxStatus === candidate)
        : freshRaw.filter((q) => q.taxStatus === candidate || !q.taxStatus || q.taxStatus === "UNKNOWN");
      if (distinctSiteCount(subset) >= minSources && distinctSiteCount(subset) > distinctSiteCount(chosenPool)) {
        chosenTax = candidate;
        chosenPool = subset;
      }
    }
    if (!chosenTax) {
      return { ok: false, reason: "unclearTax", sourceCount: freshSiteCount, dropped };
    }
    for (const q of freshRaw) {
      if (!chosenPool.includes(q)) {
        dropped.push({
          sourceName: q.sourceName,
          domain: siteKeyOf(q.sourceUrl),
          amount: q.amount,
          reason: "tax",
        });
      }
    }
    taxPool = chosenPool;
    resolvedTax = chosenTax;
  }

  // کنترل سازگاری محل تحویل (انبار تهران / کارخانه / مقصد) روی ردیف‌های هر سایت
  const explicitDeliveries = new Set(
    taxPool
      .map((q) => q.deliveryLocation)
      .filter((d): d is DeliveryLocation => Boolean(d && d !== "UNKNOWN")),
  );
  let deliveryPool = taxPool;
  let resolvedDelivery: DeliveryLocation =
    explicitDeliveries.size === 1 ? [...explicitDeliveries][0] : "UNKNOWN";

  if (explicitDeliveries.size > 1) {
    const deliveryPreference: DeliveryLocation[] = ["TEHRAN_WAREHOUSE", "FACTORY", "DESTINATION"];
    let chosenDelivery: DeliveryLocation | null = null;
    let chosenSubset: ConsensusQuote[] = [];
    let chosenExplicitCount = 0;
    for (const loc of deliveryPreference) {
      const subset = taxPool.filter((q) => q.deliveryLocation === loc || !q.deliveryLocation || q.deliveryLocation === "UNKNOWN");
      const count = distinctSiteCount(subset);
      const explicitCount = distinctSiteCount(subset.filter((q) => q.deliveryLocation === loc));
      const bestCount = distinctSiteCount(chosenSubset);
      if (
        explicitCount > 0 &&
        count >= minSources &&
        (count > bestCount || (count === bestCount && explicitCount > chosenExplicitCount))
      ) {
        chosenDelivery = loc;
        chosenSubset = subset;
        chosenExplicitCount = explicitCount;
      }
    }
    if (!chosenDelivery) {
      return { ok: false, reason: "deliveryMismatch", sourceCount: distinctSiteCount(taxPool), dropped };
    }
    const chosenDomains = new Set(chosenSubset.map((q) => siteKeyOf(q.sourceUrl)));
    for (const q of taxPool) {
      if (!chosenDomains.has(siteKeyOf(q.sourceUrl))) {
        dropped.push({
          sourceName: q.sourceName,
          domain: siteKeyOf(q.sourceUrl),
          amount: q.amount,
          reason: "delivery",
        });
      }
    }
    deliveryPool = chosenSubset;
    resolvedDelivery = chosenDelivery;
  }

  const strong = bestPerSite(deliveryPool);
  if (strong.length < minSources) {
    return { ok: false, reason: "insufficientSources", sourceCount: strong.length, dropped };
  }

  const center = median(strong.map((quote) => quote.amount));
  const kept: ConsensusQuote[] = [];
  for (const quote of strong) {
    if (Math.abs(quote.amount - center) / center > MAX_DEVIATION) {
      dropped.push({
        sourceName: quote.sourceName,
        domain: siteKeyOf(quote.sourceUrl),
        amount: quote.amount,
        reason: "outlier",
      });
      continue;
    }
    kept.push(quote);
  }

  if (kept.length < minSources) {
    return { ok: false, reason: "noAgreement", sourceCount: kept.length, dropped };
  }

  const amounts = kept.map((quote) => quote.amount);
  const low = Math.min(...amounts);
  const high = Math.max(...amounts);
  const keptMedian = median(amounts);
  if ((high - low) / keptMedian > MAX_SPREAD) {
    return { ok: false, reason: "noAgreement", sourceCount: kept.length, dropped };
  }

  const rawWeights = kept.map((quote) => resolveSourceWeight(quote, group));
  const weightSum = rawWeights.reduce((sum, w) => sum + w, 0) || 1;
  const normalizedWeights = rawWeights.map((w) => w / weightSum);

  const weightedMean = kept.reduce(
    (sum, quote, idx) => sum + quote.amount * normalizedWeights[idx],
    0,
  );

  return {
    ok: true,
    amount: roundPrice(weightedMean),
    low: roundPrice(low),
    high: roundPrice(high),
    median: roundPrice(keptMedian),
    used: kept.map((quote, idx) => ({
      sourceName: quote.sourceName,
      domain: siteKeyOf(quote.sourceUrl),
      amount: quote.amount,
      weight: Number(normalizedWeights[idx].toFixed(4)),
    })),
    dropped,
    manual: false,
    taxStatus: resolvedTax,
    deliveryLocation: resolvedDelivery,
  };
}

/**
 * اجماع برای محصول/تنوع سایت:
 * ۱) ابتدا بر مبنای واحد فروشِ کاتالوگ (مثلاً شاخه برای تیرآهن) محاسبه می‌شود؛
 * ۲) اگر محصول با «برگ/شاخه» تعریف شده اما بازار قیمت را بر مبنای «کیلوگرم» اعلام می‌کند،
 *    اجماع کیلویی به‌صورت شفاف با واحد «کیلوگرم» (بدون تبدیل فرضی) ارائه می‌شود.
 */
export function consensusForProductTarget(
  quotes: ConsensusQuote[],
  unitOfSale: string,
  options: ConsensusOptions = {},
): ConsensusResult & { resolvedUnit: string } {
  const primary = consensusFor(quotes, unitOfSale, options);
  if (primary.ok) {
    return { ...primary, resolvedUnit: unitOfSale };
  }
  const targetBasis = expectedBasisForUnitOfSale(unitOfSale);
  if (targetBasis !== "KILO" && (primary.reason === "unitMismatch" || primary.reason === "insufficientSources")) {
    const hasKiloQuotes = quotes.some((q) => q.matchScore >= MIN_MATCH_SCORE && asUnitBasis(q.basis) === "KILO");
    if (hasKiloQuotes) {
      const kiloResult = consensusFor(quotes, "کیلوگرم", options);
      if (kiloResult.ok) {
        return { ...kiloResult, resolvedUnit: "کیلوگرم" };
      }
      if (primary.reason === "unitMismatch") {
        return { ...kiloResult, resolvedUnit: "کیلوگرم" };
      }
    }
  }
  return { ...primary, resolvedUnit: unitOfSale };
}

/** توضیح کوتاه دلیل منتشرنشدن، برای پیام پنل */
export const CONSENSUS_BLOCK_LABEL: Record<ConsensusBlock, string> = {
  noSources: "هیچ ردیف معتبری از منابع پیدا نشد",
  unclearBasis: "مبنای قیمت (کیلو، تن، شاخه، برگ یا واحد) روشن نیست",
  unitMismatch: "مبنای قیمت با واحد فروش محصول/تنوع نمی‌خواند",
  insufficientSources: "حداقل ۳ منبع مستقل معتبر یافت نشد",
  unclearTax: "وضعیت مالیات ارزش افزوده بین منابع نامشخص یا ناهمخوان است",
  deliveryMismatch: "محل تحویل (کارخانه / انبار تهران) بین منابع یکسان نیست",
  staleQuote: "تاریخ اعلام منبع برای امروز تهران معتبر نیست یا ثبت نشده است",
  noAgreement: "قیمت مراجع با هم اختلاف بیش از حد مجاز دارد",
};

/** متن منبع برای ثبت در تاریخچهٔ قیمت */
export function consensusSourceLabel(result: Extract<ConsensusResult, { ok: true }>): string {
  if (result.manual) return `ویرایش مدیر — ${result.used[0]?.sourceName ?? "بدون منبع"}`;
  const names = result.used.map((item) => item.sourceName).join("، ");
  return `میانگین وزن‌دار ${result.used.length} منبع: ${names}`;
}
