import { displayPrice } from "@/lib/catalog";
import { formatNumber } from "@/lib/format";
import { jalaliDay } from "@/lib/landing-prices";
import type { PublicSettings } from "@/lib/settings";

type PriceFields = Parameters<typeof displayPrice>[0];

export type ProductLivePrice = {
  /** کمترین نرخ زنده بین محصول و تنوع‌ها (با همان واحدِ تنوع پیش‌فرض) */
  minAmount: number;
  unit: string | null;
  /** تازه‌ترین به‌روزرسانی واقعی نرخ زنده */
  latestUpdatedAt: Date;
};

/**
 * نرخ زندهٔ یک محصول برای عنوان و توضیح سئو.
 * فقط نرخ‌هایی حساب می‌شوند که روی صفحه هم «قیمت» نمایش داده می‌شوند (منتشرشده، تازه، منقضی‌نشده)،
 * پس عنوان هیچ‌وقت قیمت یا تاریخی جلوتر از دادهٔ صفحه نشان نمی‌دهد.
 */
export function productLivePrice(
  items: PriceFields[],
  settings: PublicSettings,
): ProductLivePrice | null {
  const live = items
    .filter((item) => displayPrice(item, settings).kind === "price")
    .map((item) => ({
      amount: Number(item.priceAmount),
      unit: item.priceUnit ?? null,
      updatedAt: item.priceUpdatedAt ? new Date(item.priceUpdatedAt) : null,
    }))
    .filter((item) => Number.isFinite(item.amount) && item.amount > 0 && item.updatedAt);
  if (!live.length) return null;

  // واحدها (کیلو، شاخه، برگ) قابل مقایسه نیستند؛ «از X» فقط بین نرخ‌های هم‌واحدِ اولین تنوع زنده.
  const unit = live[0].unit;
  const sameUnit = live.filter((item) => item.unit === unit);
  const minAmount = Math.min(...sameUnit.map((item) => item.amount));
  const latestUpdatedAt = new Date(Math.max(...live.map((item) => item.updatedAt!.getTime())));
  return { minAmount, unit, latestUpdatedAt };
}

const TITLE_SOFT_LIMIT = 60;

/** «قیمت ورق روغنی ضخامت ۲ امروز ۷ دی ۱۴۰۵ | از ۲۱۰٬۹۰۰ تومان» */
export function productDatedTitle(name: string, live: ProductLivePrice | null, fallback: string): string {
  if (!live) return fallback;
  const cleanName = name.replace(/^قیمت\s+/, "").trim();
  const head = `قیمت ${cleanName} امروز ${jalaliDay(live.latestUpdatedAt)}`;
  const withPrice = `${head} | از ${formatNumber(live.minAmount)} تومان`;
  return withPrice.length <= TITLE_SOFT_LIMIT ? withPrice : head;
}

/** توضیح متا با قیمت و تاریخ روز در ابتدا؛ بقیه از توضیح فعلی محصول. */
export function productDatedDescription(
  live: ProductLivePrice | null,
  description: string,
  maxLength = 160,
): string {
  if (!live) return description;
  const unit = live.unit ? ` هر ${live.unit}` : "";
  const lead = `قیمت امروز ${jalaliDay(live.latestUpdatedAt)}: از ${formatNumber(live.minAmount)} تومان${unit}.`;
  const full = `${lead} ${description}`.trim();
  if (full.length <= maxLength) return full;
  const cut = full.slice(0, maxLength - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${lastSpace > lead.length ? cut.slice(0, lastSpace) : cut}…`;
}
