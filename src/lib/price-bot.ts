import { prisma } from "@/lib/db";
import { toEnglishDigits } from "@/lib/format";

/**
 * ربات سادهٔ قیمت روز.
 *
 * ۱) هر منبع فعال را می‌خواند، ۲) ردیف‌های «نام کالا + مبلغ» را از HTML بیرون می‌کشد،
 * ۳) هر ردیف را با نام محصولات سایت تطبیق می‌دهد و ۴) به‌صورت «پیشنهاد» ذخیره می‌کند.
 * هیچ قیمتی تا کلیک مدیر روی «انتشار همه» روی سایت نمی‌رود.
 */

/** مبنای قیمت منبع: هر کیلوگرم یا هر واحد/شاخه */
export type PriceBasis = "KILO" | "UNIT";

export type ExtractedQuote = { label: string; amount: number; basis: PriceBasis | null };
export type BotProduct = { id: string; slug: string; name: string };
export type BotSourceResult = { name: string; url: string; count: number; error: string | null };
export type BotRunResult = {
  runId: string;
  total: number;
  matched: number;
  sources: BotSourceResult[];
};

/** منابع پیش‌فرض؛ فقط بار اول که جدول خالی است ساخته می‌شوند. */
export const DEFAULT_PRICE_SOURCES = [
  { name: "آهن ملل", url: "https://ahanmelal.com" },
  // صفحهٔ اصلی آهن آنلاین فقط لینک است؛ جدول‌های قیمت در صفحهٔ هر دسته‌اند.
  { name: "آهن آنلاین", url: "https://ahanonline.com/product-category/میلگرد/قیمت-میلگرد/" },
];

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

/**
 * کلماتی که در تطبیق نام کالا اطلاعاتی ندارند:
 * واحدها و واژه‌های تزئینی (اعداد آن‌ها حفظ می‌شوند).
 */
const STOPWORDS = new Set([
  "قیمت",
  "روز",
  "امروز",
  "هر",
  "کیلو",
  "کیلوگرم",
  "شاخه",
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
const MAX_QUOTES_PER_SOURCE = 500;
/** کمینهٔ مبلغ (تومان) برای رد کردن اعداد بی‌ربط مثل سال یا تعداد */
const MIN_AMOUNT_TOMAN = 5_000;
const MAX_AMOUNT_TOMAN = 500_000_000;
/** حداقل امتیاز تطبیق برای انتشار خودکار */
export const MIN_MATCH_SCORE = 3;
/** امتیاز انتخاب دستی مدیر؛ از هر تطبیق خودکاری بالاتر است تا همان پیشنهاد منتشر شود */
export const MANUAL_MATCH_SCORE = 99;
/** امتیاز «هم‌نوع بودن بدون تأیید سایز»؛ ذخیره می‌شود ولی هرگز خودکار منتشر نمی‌شود */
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

/** «۱۴۰,۰۰۰» یا «140٬000» را به عدد تبدیل می‌کند */
function parseAmount(raw: string): number | null {
  const digits = toEnglishDigits(raw).replace(/[^\d]/g, "");
  if (!digits) return null;
  const value = Number(digits);
  if (!Number.isFinite(value) || value <= 0) return null;
  return value;
}

const KILO_BASIS_WORDS = ["کیلو", "کیلوگرم", "کیلویی", "kg"];
const UNIT_BASIS_WORDS = ["شاخه", "برگ", "عدد", "متر", "تخته", "شیت", "حلقه"];
const BASIS_WORDS_PATTERN = [...KILO_BASIS_WORDS, ...UNIT_BASIS_WORDS].join("|");

/** مبنای قیمت را از متن تشخیص می‌دهد؛ اگر هیچ یا هر دو پهلو باشد، نامشخص است. */
export function detectBasis(text: string): PriceBasis | null {
  const tokens = new Set(normalizeFa(text).split(" ").filter(Boolean));
  const isKilo = KILO_BASIS_WORDS.some((word) => tokens.has(word));
  const isUnit = UNIT_BASIS_WORDS.some((word) => tokens.has(word));
  if (isKilo === isUnit) return null;
  return isKilo ? "KILO" : "UNIT";
}

/**
 * مبنای قیمت در سطح صفحه (مثل «قیمت‌ها بر پایه واحد کیلوگرم سنجیده می‌شوند»).
 * فقط برای ردیف‌هایی به‌کار می‌رود که خودشان مبنا ندارند.
 */
export function detectPageBasis(html: string): PriceBasis | null {
  const text = normalizeFa(stripTags(html));
  // منوی سایت و عنوان‌های کوتاه هم «قیمت» و واژهٔ واحد را کنار هم دارند؛
  // پس اولین جملهٔ روشن (نه اولین تطبیق) ملاک است.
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
) {
  if (out.length >= MAX_QUOTES_PER_SOURCE) return;
  const cleaned = cleanLabel(label);
  if (!cleaned || !hasKeyword(cleaned)) return;
  const parsed = parseAmount(rawAmount);
  if (parsed == null) return;
  // واحد منبع «ریال» باشد، تومان می‌شود؛ سایت همیشه تومان نمایش می‌دهد.
  const amount = /ریال/.test(rowText) ? Math.round(parsed / 10) : parsed;
  if (amount < MIN_AMOUNT_TOMAN || amount > MAX_AMOUNT_TOMAN) return;
  const key = `${cleaned}|${amount}`;
  if (seen.has(key)) return;
  seen.add(key);
  out.push({ label: cleaned, amount, basis: detectBasis(cleaned) });
}

/** نزدیک‌ترین برچسب کالا پیش از مبلغ در همان بلوک HTML */
function labelBefore(html: string, index: number): string {
  const window = html.slice(Math.max(0, index - 900), index);
  const paragraphs = [...window.matchAll(/<p[^>]*>([\s\S]{1,300}?)<\/p>/gi)];
  for (let i = paragraphs.length - 1; i >= 0; i -= 1) {
    const text = stripTags(paragraphs[i][1]);
    if (text && hasKeyword(text)) return text;
  }
  return "";
}

/** «نام کالا ... ۱۲۳,۴۵۶ تومان» را از یک خط متنی بیرون می‌کشد */
function amountFromLine(line: string): string | null {
  if (!hasKeyword(line)) return null;
  const amounts = [...toEnglishDigits(line).matchAll(/\d{1,3}(?:[,٬]\d{3})+|\d{5,}/g)];
  if (!amounts.length) return null;
  return amounts[amounts.length - 1][0];
}

/** متن صفحه را خط به خط می‌کند و مرزهای بلوک را حفظ می‌کند */
function htmlToLines(html: string): string[] {
  const withBreaks = html.replace(/<\/(p|div|li|td|th|tr|h[1-6]|section|article)>/gi, "\n");
  return stripTagsPreservingBreaks(withBreaks)
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function stripTagsPreservingBreaks(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#\d+;/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/[ \t\u00a0]+/g, " ");
}

/**
 * استخراج قیمت‌ها از HTML یک صفحه.
 * سه الگو پشتیبانی می‌شود: بلوک‌های span (رایج در سایت‌های قیمت)، جدول، و خطوط متنی.
 */
export function extractQuotes(html: string): ExtractedQuote[] {
  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();

  // الگوی ۱: <span class="...font-weight-bold...">140000</span> ... <span class="unit">تومان</span>
  const spanPattern = /<span[^>]*>([\s\S]{1,40}?)<\/span>[\s\S]{0,160}?<span[^>]*>\s*(ریال|تومان)\s*<\/span>/gi;
  for (const match of cleaned.matchAll(spanPattern)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const index = match.index ?? 0;
    const label = labelBefore(cleaned, index);
    if (!label) continue;
    pushQuote(out, seen, label, match[1], match[2]);
  }

  // الگوی ۲: ردیف‌های جدول
  for (const row of cleaned.matchAll(/<tr[^>]*>([\s\S]{1,2000}?)<\/tr>/gi)) {
    if (out.length >= MAX_QUOTES_PER_SOURCE) break;
    const cells = [...row[1].matchAll(/<t[dh][^>]*>([\s\S]*?)<\/t[dh]>/gi)]
      .map((cell) => stripTags(cell[1]))
      .filter(Boolean);
    if (cells.length < 2) continue;
    const line = cells.join(" | ");
    const amount = amountFromLine(line);
    if (amount) pushQuote(out, seen, line, amount, line);
  }

  // الگوی ۳: خطوط متنی ساده
  if (out.length < 5) {
    for (const line of htmlToLines(cleaned)) {
      if (out.length >= MAX_QUOTES_PER_SOURCE) break;
      const amount = amountFromLine(line);
      if (amount) pushQuote(out, seen, line, amount, line);
    }
  }

  return out;
}

/**
 * آهن آنلاین (ووکامرس): هر ردیف جدول یک نام کامل در data-name و یک مبلغ در data-price دارد.
 * متن نمایشی تومان است و data-price ریال، پس همان متن خوانده می‌شود.
 */
function parseAhanOnline(html: string): ExtractedQuote[] {
  const names = [...html.matchAll(/data-name="([^"]{2,160})"/g)];
  const out: ExtractedQuote[] = [];
  const seen = new Set<string>();
  let nameIndex = -1;

  for (const price of html.matchAll(/data-price="\d+"[^>]*>\s*([\d۰-۹,٬.]{3,})\s*</g)) {
    const index = price.index ?? 0;
    // نزدیک‌ترین نام پیش از مبلغ، نام همان ردیف است
    while (nameIndex + 1 < names.length && (names[nameIndex + 1].index ?? 0) < index) nameIndex += 1;
    if (nameIndex < 0) continue;
    pushQuote(out, seen, names[nameIndex][1], price[1], names[nameIndex][1]);
  }

  return out;
}

type SourceParser = (html: string) => ExtractedQuote[];

/** استخراج‌گر مخصوص هر منبع؛ کلید = دامنهٔ منبع (بدون www) */
const SOURCE_PARSERS: Record<string, SourceParser> = {
  "ahanonline.com": parseAhanOnline,
};

/** استخراج‌گر مناسب یک منبع؛ منابع ناشناس با استخراج عمومی خوانده می‌شوند */
export function parserFor(url: string): SourceParser {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, "");
    return SOURCE_PARSERS[hostname] ?? extractQuotes;
  } catch {
    return extractQuotes;
  }
}

/** «۲٫۵» → «2.5» و «2.50» → «2.5»؛ عدد را یکدست می‌کند */
function canonicalNumber(value: string): string {
  if (!/^\d+(?:\.\d+)?$/.test(value)) return value;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? String(parsed) : value;
}

/**
 * یکسان‌سازی فارسی/عربی، اعداد، اعشار و ابعاد برای تطبیق نام کالا.
 * «۴۰×۴۰»، «40*40»، «40X40» و «40 در 40» همه به «40x40» تبدیل می‌شوند و ترتیب
 * دو عدد یکسان می‌شود تا «۸۰×۴۰» و «40x80» یکی حساب شوند.
 */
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

/** آیا ردیف منبع و نام محصول حداقل یک واژهٔ نوع کالا (میلگرد، ورق، …) مشترک دارند؟ */
function shareKeyword(labelTokens: Set<string>, productTokens: string[]): boolean {
  return productTokens.some((token) => KEYWORDS.includes(token) && labelTokens.has(token));
}

/**
 * امتیاز تطبیق (۰ = رد).
 *
 * قاعده‌ها:
 * ۱) واژهٔ نوع کالا باید مشترک باشد؛ ورق با میلگرد تطبیق نمی‌خورد.
 * ۲) اگر منبع اندازه/ضخامت دارد و محصول هم عدد دارد، حداقل یک عدد باید دقیقاً یکی باشد؛
 *    عدد متفاوت یعنی کالای متفاوت، حتی اگر بقیهٔ واژه‌ها یکی باشند.
 * ۳) نام کارخانه/برند لازم نیست یکی باشد و امتیاز فقط تشویقی است، پس «میلگرد ۱۲ ذوب آهن»
 *    با «میلگرد آجدار ۱۲» تطبیق می‌خورد.
 * امتیاز ۱ یعنی «هم‌نوع بودن بدون تأیید سایز»؛ این حالت خودکار منتشر نمی‌شود.
 */
export function scoreMatch(label: string, productName: string): number {
  const labelTokens = new Set(tokensOf(label));
  const productTokens = tokensOf(productName);
  if (!labelTokens.size || !productTokens.length) return 0;
  if (!shareKeyword(labelTokens, productTokens)) return 0;

  const shared = productTokens.filter((token) => labelTokens.has(token));
  const sharedNumbers = shared.filter(isNumericToken);
  const labelHasNumbers = [...labelTokens].some(isNumericToken);

  if (sharedNumbers.length === 0) {
    // منبع سایز/ضخامت دارد ولی محصول یا عدد ندارد یا عددش نمی‌خواند → قابل تأیید نیست
    if (labelHasNumbers) return 0;
    // منبع هیچ سایزی ندارد؛ فقط بر پایهٔ نوع کالا (تطبیق ضعیف)
    return WEAK_MATCH_SCORE;
  }

  let score = 0;
  for (const token of shared) {
    if (!isNumericToken(token)) score += 1;
    else score += isDimensionToken(token) ? 5 : 3;
  }
  return score;
}

/** بهترین محصول برای یک ردیف؛ در صورت ابهام (امتیاز برابر) تطبیق انجام نمی‌شود. */
export function bestMatch(label: string, products: BotProduct[]): { product: BotProduct; score: number } | null {
  let best: { product: BotProduct; score: number } | null = null;
  let runnerUp = 0;

  const weak: BotProduct[] = [];

  for (const product of products) {
    const score = scoreMatch(label, product.name);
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

  // تطبیق ضعیف فقط وقتی که در کل کاتالوگ تنها یک محصول از آن نوع باشد
  if (weak.length === 1) return { product: weak[0], score: WEAK_MATCH_SCORE };
  return null;
}

/** واحد فروش کیلوگرمی است؟ (کیلو، کیلوگرم، ...) */
export function isKiloUnit(unit: string): boolean {
  return /کیلو/.test(normalizeFa(unit));
}

/** مقدار رشته‌ای دیتابیس را به مبنای معتبر تبدیل می‌کند (بدون cast) */
export function asBasis(value: string | null | undefined): PriceBasis | null {
  return value === "KILO" || value === "UNIT" ? value : null;
}

/** آخرین زمان اجرا در میان منابع */
export function latestRunAt(sources: { lastRunAt: Date | null }[]): Date | null {
  return sources.reduce<Date | null>((latest, source) => {
    if (!source.lastRunAt) return latest;
    return !latest || source.lastRunAt > latest ? source.lastRunAt : latest;
  }, null);
}

/** نشانی منبع را معتبارسنجی می‌کند و شکل یکدست برمی‌گرداند (http/https فقط) */
export function normalizeSourceUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (!parsed.hostname.includes(".")) return null;
    parsed.hash = "";
    return parsed.href;
  } catch {
    return null;
  }
}

export async function fetchSourceHtml(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: {
      "user-agent": "Mozilla/5.0 (compatible; AhanAgrinPriceBot/1.0; +https://ahanagrin.ir)",
      accept: "text/html,application/xhtml+xml",
      "accept-language": "fa-IR,fa;q=0.9",
    },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
    cache: "no-store",
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`پاسخ ${response.status} از ${url}`);
  }
  return response.text();
}

async function ensureDefaultSources(): Promise<void> {
  const count = await prisma.priceSource.count();
  if (count > 0) return;
  await prisma.priceSource.createMany({ data: DEFAULT_PRICE_SOURCES, skipDuplicates: true });
}

/**
 * اجرای کامل ربات: خواندن همهٔ منابع فعال و ذخیرهٔ قیمت‌های پیشنهادی.
 * پیشنهادهای قبلیِ تأییدنشده پاک می‌شوند تا فقط نتیجهٔ آخرین اجرا دیده شود.
 */
export async function runPriceBot(): Promise<BotRunResult> {
  await ensureDefaultSources();

  const runId = new Date().toISOString();
  const sources = await prisma.priceSource.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });
  const products = await prisma.product.findMany({
    where: { isActive: true },
    select: { id: true, slug: true, name: true },
  });

  await prisma.priceQuote.deleteMany({ where: { status: "PENDING" } });

  const results: BotSourceResult[] = [];
  const rows: {
    sourceId: string;
    productId: string | null;
    rawLabel: string;
    amount: number;
    unit: string;
    basis: PriceBasis | null;
    matchScore: number;
    batchId: string;
  }[] = [];
  let matched = 0;

  for (const source of sources) {
    try {
      const html = await fetchSourceHtml(source.url);
      const items = parserFor(source.url)(html);
      const pageBasis = detectPageBasis(html);
      for (const item of items) {
        const match = bestMatch(item.label, products);
        if (match) matched += 1;
        rows.push({
          sourceId: source.id,
          productId: match?.product.id ?? null,
          rawLabel: item.label,
          amount: item.amount,
          unit: "تومان",
          // مبنای ردیف اولویت دارد؛ وگرنه مبنای اعلام‌شدهٔ خود صفحه
          basis: item.basis ?? pageBasis,
          matchScore: match?.score ?? 0,
          batchId: runId,
        });
      }
      const emptyNote = items.length === 0 ? "هیچ ردیف قیمتی پیدا نشد؛ ساختار صفحه تغییر کرده است؟" : null;
      await prisma.priceSource.update({
        where: { id: source.id },
        data: { lastRunAt: new Date(), lastError: emptyNote, lastCount: items.length, basis: pageBasis },
      });
      results.push({ name: source.name, url: source.url, count: items.length, error: emptyNote });
    } catch (error) {
      const message = error instanceof Error ? error.message : "خطای نامشخص";
      await prisma.priceSource.update({
        where: { id: source.id },
        data: { lastRunAt: new Date(), lastError: message.slice(0, 300), lastCount: 0 },
      });
      results.push({ name: source.name, url: source.url, count: 0, error: message });
    }
  }

  if (rows.length) {
    await prisma.priceQuote.createMany({ data: rows });
  }

  return { runId, total: rows.length, matched, sources: results };
}

/** دلیل منتشر نشدن یک محصول */
export type PublishBlock = "ambiguous" | "unclearBasis" | "unitMismatch";

/**
 * قاعدهٔ انتخاب پیشنهاد برای یک محصول (پیشنهادها از قبل بر اساس امتیاز نزولی مرتب‌اند):
 * ۱) پیشنهادهای هم‌امتیاز مجموعاً یک مبلغ ندارند → متناقض، منتشر نکن.
 * ۲) مبنای منبع روشن نیست → منتشر نکن.
 * ۳) مبنا با واحد فروش محصول نمی‌خواند → منتشر نکن.
 * وگرنه تنها پیشنهاد بالاترین امتیاز منتشر می‌شود. انتخاب دستی مدیر امتیاز
 * MANUAL_MATCH_SCORE را دارد، پس همیشه تنها برندهٔ سطح بالا و قابل انتشار است.
 */
export function chooseQuote<Q extends { matchScore: number; amount: unknown; basis: string | null }>(
  group: Q[],
  unitOfSale: string,
): { quote: Q } | { blocked: PublishBlock } {
  const best = group[0];
  const conflicting = group.some(
    (quote) => quote.matchScore === best.matchScore && Number(quote.amount) !== Number(best.amount),
  );
  if (conflicting) return { blocked: "ambiguous" };

  const basis = asBasis(best.basis);
  if (!basis) return { blocked: "unclearBasis" };
  if ((basis === "KILO") !== isKiloUnit(unitOfSale)) return { blocked: "unitMismatch" };

  return { quote: best };
}

/**
 * انتشار همهٔ قیمت‌های پیشنهادیِ متصل به محصول.
 * برای هر محصول فقط پیشنهاد برنده اعمال می‌شود و بقیه نادیده گرفته می‌شوند.
 */
export async function publishPendingQuotes(
  userId: string | null,
): Promise<{
  applied: number;
  unmatched: number;
  ambiguous: number;
  unclearBasis: number;
  unitMismatch: number;
  slugs: string[];
}> {
  const [settingsRow, quotes] = await Promise.all([
    prisma.siteSetting.findUnique({ where: { id: "singleton" }, select: { priceStaleHours: true } }).catch(() => null),
    prisma.priceQuote.findMany({
      // فقط تطبیق‌های تأییدشده (سایز/ضخامت هم‌خوان یا انتخاب دستی مدیر) منتشر می‌شوند
      where: { status: "PENDING", productId: { not: null }, matchScore: { gte: MIN_MATCH_SCORE } },
      orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }],
      include: { source: { select: { name: true } } },
    }),
  ]);

  const now = new Date();
  const hours = settingsRow?.priceStaleHours && settingsRow.priceStaleHours > 0 ? settingsRow.priceStaleHours : 24;
  const expiresAt = new Date(now.getTime() + hours * 3600 * 1000);

  const grouped = new Map<string, typeof quotes>();
  for (const quote of quotes) {
    const productId = quote.productId as string;
    const list = grouped.get(productId) ?? [];
    list.push(quote);
    grouped.set(productId, list);
  }

  const productRows = await prisma.product.findMany({
    where: { id: { in: [...grouped.keys()] } },
    select: { id: true, slug: true, unitOfSale: true },
  });
  const productById = new Map(productRows.map((product) => [product.id, product]));

  let applied = 0;
  const blocked: Record<PublishBlock, number> = { ambiguous: 0, unclearBasis: 0, unitMismatch: 0 };
  const slugs: string[] = [];
  for (const [productId, group] of grouped) {
    const unitOfSale = productById.get(productId)?.unitOfSale?.trim() || "شاخه";
    const decision = chooseQuote(group, unitOfSale);
    if ("blocked" in decision) {
      blocked[decision.blocked] += 1;
      continue;
    }
    const best = decision.quote;
    const sourceName = `ربات قیمت — ${best.source.name}`;
    try {
      await prisma.$transaction(async (tx) => {
        await tx.priceEntry.create({
          data: {
            productId,
            amount: best.amount,
            unit: unitOfSale,
            source: sourceName,
            note: best.rawLabel.slice(0, 300),
            published: true,
            expiresAt,
            createdById: userId,
          },
        });
        await tx.product.update({
          where: { id: productId },
          data: {
            priceMode: "FIXED",
            priceAmount: best.amount,
            priceUnit: unitOfSale,
            priceSource: sourceName,
            pricePublished: true,
            priceUpdatedAt: now,
            priceExpiresAt: expiresAt,
          },
        });
        await tx.priceQuote.update({ where: { id: best.id }, data: { status: "APPLIED", appliedAt: now } });
        const rest = group.slice(1).map((quote) => quote.id);
        if (rest.length) {
          await tx.priceQuote.updateMany({ where: { id: { in: rest } }, data: { status: "IGNORED" } });
        }
      });
      applied += 1;
      const slug = productById.get(productId)?.slug;
      if (slug) slugs.push(slug);
    } catch (error) {
      console.error("[price-bot] publish failed", productId, error);
    }
  }

  if (applied > 0) {
    await prisma.siteSetting
      .upsert({
        where: { id: "singleton" },
        create: { id: "singleton", pricesEnabled: true },
        update: { pricesEnabled: true },
      })
      .catch(() => null);
  }

  const unmatched = await prisma.priceQuote.count({ where: { status: "PENDING" } });
  return { applied, unmatched, ...blocked, slugs };
}
