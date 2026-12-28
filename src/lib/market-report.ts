import { prisma } from "@/lib/db";
import { formatJalali } from "@/lib/format";
import { tehranDay } from "@/lib/price-series";

/**
 * گزارش روزانهٔ بازار آهن: برای هر روزِ تهران، آخرین نرخ منتشرشدهٔ هر تنوع در همان روز
 * در برابر آخرین نرخ پیش از آن روز. فقط نرخ‌های واقعیِ ثبت‌شده (PriceEntry منتشرشده، مبدأ SELLER)
 * حساب می‌شوند؛ هیچ عدد یا تغییری ساخته نمی‌شود.
 */

const DAY_MS = 86_400_000;
/** حداکثر فاصلهٔ نرخ «قبلی» برای محاسبهٔ تغییر */
const PREVIOUS_LOOKBACK_DAYS = 7;
/** بایگانی گزارش‌ها (فهرست، نقشهٔ سایت و آدرس‌های معتبر) */
export const REPORT_ARCHIVE_DAYS = 60;
const MAX_ROWS = 20_000;

export type ReportEntry = {
  productId: string;
  variantId: string | null;
  productName: string;
  productSlug: string;
  variantTitle: string | null;
  categoryName: string;
  categorySlug: string;
  unit: string;
  amount: number;
  effectiveAt: Date;
};

export type ReportRow = {
  key: string;
  title: string;
  productSlug: string;
  categoryName: string;
  categorySlug: string;
  unit: string;
  amount: number;
  previous: number | null;
  change: number | null;
  changePercent: number | null;
  updatedAt: Date;
};

export type MarketReport = {
  day: number;
  slug: string;
  dateLabel: string;
  rows: ReportRow[];
  up: ReportRow[];
  down: ReportRow[];
  unchangedCount: number;
  firstAt: Date;
  updatedAt: Date;
};

const slugFormatter = new Intl.DateTimeFormat("en-US-u-ca-persian-nu-latn", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** نامک شمسی روز تهران، مثلاً «1405-10-07» */
export function reportSlug(date: Date): string {
  const parts = slugFormatter.formatToParts(date);
  const get = (type: "year" | "month" | "day") => (parts.find((part) => part.type === type)?.value ?? "").replace(/\D/g, "");
  return `${get("year")}-${get("month").padStart(2, "0")}-${get("day").padStart(2, "0")}`;
}

/** ظهرِ یک روز تهران (برای تبدیل شمارهٔ روز به تاریخ بدون خطای مرز روز) */
export function dayToDate(day: number): Date {
  return new Date(day * DAY_MS + 12 * 3600_000 - 3.5 * 3600_000);
}

/** نامک شمسی → شمارهٔ روز تهران؛ فقط در بازهٔ بایگانی (بقیه نامعتبر). */
export function parseReportSlug(slug: string, now = new Date()): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(slug)) return null;
  const today = tehranDay(now);
  for (let offset = 0; offset < REPORT_ARCHIVE_DAYS; offset += 1) {
    const day = today - offset;
    if (reportSlug(dayToDate(day)) === slug) return day;
  }
  return null;
}

/** «تومان / کیلوگرم» → «کیلوگرم» */
export function reportUnit(unit: string): string {
  return unit.replace(/^\s*(تومان|ریال)\s*\/\s*/, "").trim() || unit;
}

function entryTitle(entry: ReportEntry): string {
  if (!entry.variantTitle || entry.productName.includes(entry.variantTitle)) return entry.productName;
  return `${entry.productName} — ${entry.variantTitle}`;
}

/** تابع خالص: ساخت گزارش روز از نرخ‌های ثبت‌شده (به هر ترتیبی). */
export function buildMarketReport(entries: readonly ReportEntry[], day: number): MarketReport | null {
  const latestToday = new Map<string, ReportEntry>();
  const firstToday = new Map<string, ReportEntry>();
  const latestBefore = new Map<string, ReportEntry>();

  for (const entry of entries) {
    if (!Number.isFinite(entry.amount) || entry.amount <= 0) continue;
    const key = JSON.stringify([entry.productId, entry.variantId, entry.unit]);
    const entryDay = tehranDay(entry.effectiveAt);
    const ts = entry.effectiveAt.getTime();
    if (entryDay === day) {
      const current = latestToday.get(key);
      if (!current || ts > current.effectiveAt.getTime()) latestToday.set(key, entry);
      const first = firstToday.get(key);
      if (!first || ts < first.effectiveAt.getTime()) firstToday.set(key, entry);
    } else if (entryDay < day && entryDay >= day - PREVIOUS_LOOKBACK_DAYS) {
      const current = latestBefore.get(key);
      if (!current || ts > current.effectiveAt.getTime()) latestBefore.set(key, entry);
    }
  }
  if (latestToday.size === 0) return null;

  const rows: ReportRow[] = [...latestToday.entries()].map(([key, entry]) => {
    const previous = latestBefore.get(key)?.amount ?? null;
    const change = previous !== null ? entry.amount - previous : null;
    return {
      key,
      title: entryTitle(entry),
      productSlug: entry.productSlug,
      categoryName: entry.categoryName,
      categorySlug: entry.categorySlug,
      unit: entry.unit,
      amount: entry.amount,
      previous,
      change,
      changePercent: previous ? Math.round(((entry.amount - previous) / previous) * 1000) / 10 : null,
      updatedAt: entry.effectiveAt,
    };
  });
  rows.sort((a, b) => a.categoryName.localeCompare(b.categoryName, "fa") || a.title.localeCompare(b.title, "fa"));

  const byPercent = (a: ReportRow, b: ReportRow) => Math.abs(b.changePercent ?? 0) - Math.abs(a.changePercent ?? 0);
  const up = rows.filter((row) => (row.change ?? 0) > 0).sort(byPercent);
  const down = rows.filter((row) => (row.change ?? 0) < 0).sort(byPercent);
  const unchangedCount = rows.filter((row) => row.change === 0).length;
  const times = [...firstToday.values()].map((entry) => entry.effectiveAt.getTime());
  const updates = rows.map((row) => row.updatedAt.getTime());

  return {
    day,
    slug: reportSlug(dayToDate(day)),
    dateLabel: formatJalali(dayToDate(day)),
    rows,
    up,
    down,
    unchangedCount,
    firstAt: new Date(Math.min(...times)),
    updatedAt: new Date(Math.max(...updates)),
  };
}

function historyWhere(from: Date, to: Date) {
  return {
    published: true,
    origin: "SELLER",
    amount: { gt: 0 },
    currency: { in: ["TOMAN", "RIAL"] },
    effectiveAt: { gte: from, lte: to },
    product: { isActive: true, category: { isActive: true } },
    OR: [{ variantId: null }, { variant: { isActive: true } }],
  };
}

/** گزارش یک روز از پایگاه داده؛ اگر آن روز نرخی منتشر نشده باشد null. */
export async function getMarketReport(day: number, now = new Date()): Promise<MarketReport | null> {
  const dayEnd = new Date(Math.min(now.getTime(), (day + 1) * DAY_MS - 3.5 * 3600_000));
  const from = new Date((day - PREVIOUS_LOOKBACK_DAYS) * DAY_MS - 3.5 * 3600_000);
  try {
    const rows = await prisma.priceEntry.findMany({
      where: historyWhere(from, dayEnd),
      orderBy: { effectiveAt: "desc" },
      take: MAX_ROWS,
      select: {
        productId: true,
        variantId: true,
        amount: true,
        unit: true,
        currency: true,
        effectiveAt: true,
        product: { select: { name: true, slug: true, category: { select: { name: true, slug: true } } } },
        variant: { select: { displayTitle: true } },
      },
    });
    return buildMarketReport(
      rows.map((row) => ({
        productId: row.productId,
        variantId: row.variantId,
        productName: row.product.name,
        productSlug: row.product.slug,
        variantTitle: row.variant?.displayTitle ?? null,
        categoryName: row.product.category.name,
        categorySlug: row.product.category.slug,
        unit: reportUnit(row.unit),
        // نرخ ریالی به تومان تبدیل می‌شود تا همهٔ ردیف‌ها یک واحد پول داشته باشند.
        amount: row.currency === "RIAL" ? Math.round(Number(row.amount) / 10) : Number(row.amount),
        effectiveAt: row.effectiveAt,
      })),
      day,
    );
  } catch {
    return null;
  }
}

/** روزهایی از بایگانی که نرخ منتشرشده دارند، جدیدترین اول، همراه با آخرین زمان به‌روزرسانی. */
export async function getReportDays(now = new Date()): Promise<{ day: number; slug: string; dateLabel: string; updatedAt: Date }[]> {
  const today = tehranDay(now);
  const from = new Date((today - REPORT_ARCHIVE_DAYS + 1) * DAY_MS - 3.5 * 3600_000);
  try {
    const rows = await prisma.priceEntry.findMany({
      where: historyWhere(from, now),
      orderBy: { effectiveAt: "desc" },
      take: MAX_ROWS,
      select: { effectiveAt: true },
    });
    const days = new Map<number, Date>();
    for (const row of rows) {
      const day = tehranDay(row.effectiveAt);
      const current = days.get(day);
      if (!current || row.effectiveAt > current) days.set(day, row.effectiveAt);
    }
    return [...days.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([day, updatedAt]) => ({ day, slug: reportSlug(dayToDate(day)), dateLabel: formatJalali(dayToDate(day)), updatedAt }));
  } catch {
    return [];
  }
}
