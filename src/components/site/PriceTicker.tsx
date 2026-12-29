import type React from "react";
import Link from "next/link";

export type PriceTickerItem = {
  id: string;
  name: string;
  slug: string;
  variantSku?: string;
  unit: string;
  priceText: string;
};

/**
 * نوار باریک و خودکار قیمت روز زیر هدر صفحهٔ اصلی.
 * فقط از ردیف‌های قیمت منتشرشدهٔ همان تابلوی قیمت صفحهٔ اصلی تغذیه می‌شود (هیچ قیمتی ساخته نمی‌شود).
 * با هاور/فوکوس متوقف می‌شود و در حالت prefers-reduced-motion به نوار قابل‌اسکرول ثابت تبدیل می‌شود.
 */
export function PriceTicker({ items, href }: { items: PriceTickerItem[]; href: string }) {
  if (!items.length) return null;

  // برای نوارهای کوتاه، فهرست تکرار می‌شود تا عرض نوار پر شود (همان داده‌ها، بدون قیمت جدید)
  const loop: PriceTickerItem[] = [];
  while (loop.length < Math.max(8, items.length)) loop.push(...items);
  // سرعت نصف شد تا نرخ‌ها راحت خوانده شوند (۱۰ ثانیه برای هر مورد).
  const duration = `${Math.max(60, loop.length * 10)}s`;

  const renderItems = (copy: 0 | 1) =>
    loop.map((item, index) => {
      const itemHref = item.variantSku
        ? `/products/${item.slug}?variant=${encodeURIComponent(item.variantSku)}`
        : `/products/${item.slug}`;
      return (
        <li key={`${copy}-${index}-${item.id}`} className="flex shrink-0 items-center">
          <Link
            href={itemHref}
            tabIndex={copy === 1 || index >= items.length ? -1 : undefined}
            className="inline-flex items-center gap-2 px-4 py-2 text-[0.72rem] transition-colors hover:text-[#FF8A3D] focus-visible:text-[#FF8A3D]"
          >
            <span className="font-medium text-[#CDD1D6]">{item.name}</span>
            <span className="font-bold text-[#FF8A3D] tabular-nums">{item.priceText}</span>
            {item.unit ? <span className="text-[#858D97]">/ {item.unit}</span> : null}
          </Link>
          <span className="h-3 w-px bg-[#353B43]" aria-hidden="true" />
        </li>
      );
    });

  return (
    <section
      aria-label="نوار قیمت روز"
      className="price-ticker relative border-b border-[#2A2F36] bg-[#15181C] text-[#F4F4F2]"
    >
      <div className="flex items-stretch">
        <Link
          href={href}
          className="relative z-10 flex shrink-0 items-center gap-2 bg-[#F26B1D] px-3 text-[0.72rem] font-bold text-[#15181C] transition-colors hover:bg-[#FF8A3D] sm:px-4"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#15181C]" aria-hidden="true" />
          قیمت روز
        </Link>
        <div className="price-ticker-viewport relative min-w-0 flex-1 overflow-hidden">
          <div
            className="price-ticker-track flex w-max"
            style={{ "--ticker-duration": duration } as React.CSSProperties}
          >
            <ul className="flex shrink-0 items-center">{renderItems(0)}</ul>
            <ul className="price-ticker-clone flex shrink-0 items-center" aria-hidden="true">
              {renderItems(1)}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
