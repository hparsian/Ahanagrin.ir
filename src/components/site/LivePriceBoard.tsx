"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { formatNumber } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { ButtonLink } from "@/components/ui/Button";
import { WhatsAppIcon } from "@/components/ui/SocialIcons";

export type LivePublishedPriceRow = {
  id: string;
  productSlug: string;
  variantSku?: string;
  title: string;
  subtitle?: string | null;
  categoryName: string;
  categorySlug: string;
  priceText: string;
  unit: string;
  source?: string | null;
  updatedAtText: string | null;
  expiresAtText: string | null;
};

export type LiveQuoteProductRow = {
  id: string;
  slug: string;
  name: string;
  categoryName: string;
  categorySlug: string;
  dimensions: string | null;
  standard: string | null;
  brand: string | null;
  variantCount: number;
  searchTokens: string;
};

export function LivePriceBoard({
  categories,
  publishedRows,
  quoteProducts,
  pricesEnabled,
  disclaimer,
  initialQuery = "",
  initialCategory = "",
  whatsappBaseHref,
}: {
  categories: { slug: string; name: string; shortName: string | null }[];
  publishedRows: LivePublishedPriceRow[];
  quoteProducts: LiveQuoteProductRow[];
  pricesEnabled: boolean;
  disclaimer: string;
  initialQuery?: string;
  initialCategory?: string;
  whatsappBaseHref?: string | null;
}) {
  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [modeFilter, setModeFilter] = useState<"all" | "published" | "quote">("all");
  const [sortBy, setSortBy] = useState<"default" | "name">("default");

  const normalizedQ = query.trim().toLowerCase();

  const filteredPublished = useMemo(() => {
    if (modeFilter === "quote") return [];
    const list = publishedRows.filter((row) => {
      if (selectedCategory && row.categorySlug !== selectedCategory) return false;
      if (!normalizedQ) return true;
      const haystack = `${row.title} ${row.subtitle ?? ""} ${row.categoryName} ${row.variantSku ?? ""}`.toLowerCase();
      return haystack.includes(normalizedQ);
    });
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.title.localeCompare(b.title, "fa"));
    }
    return list;
  }, [publishedRows, selectedCategory, normalizedQ, modeFilter, sortBy]);

  const filteredQuote = useMemo(() => {
    if (modeFilter === "published") return [];
    const list = quoteProducts.filter((row) => {
      if (selectedCategory && row.categorySlug !== selectedCategory) return false;
      if (!normalizedQ) return true;
      return row.searchTokens.toLowerCase().includes(normalizedQ);
    });
    if (sortBy === "name") {
      return [...list].sort((a, b) => a.name.localeCompare(b.name, "fa"));
    }
    return list;
  }, [quoteProducts, selectedCategory, normalizedQ, modeFilter, sortBy]);

  const hasActiveRates = pricesEnabled && publishedRows.length > 0;
  const hasFilters = Boolean(query.trim() || selectedCategory || modeFilter !== "all" || sortBy !== "default");

  return (
    <div className="min-w-0 space-y-8" data-testid="live-price-board">
      {/* اطلاعیه شفافیت قیمت */}
      <div className="rounded-md border border-[#CDD1D6] bg-[#FFFFFF] p-5 text-xs leading-7 text-[#353B43]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-bold text-[#15181C]">ضوابط اعلام قیمت در آهن آگرین</p>
          <span className="font-mono text-[0.7rem] text-[#C2410C]">
            {hasActiveRates ? "نرخ منتشرشده و استعلام" : "فقط استعلام قیمت"}
          </span>
        </div>
        <p className="mt-1.5">{disclaimer}</p>
        {!hasActiveRates ? (
          <p className="mt-2 font-semibold text-[#1E2228]">
            در حال حاضر نرخ فعالی منتشر نشده است. برای دریافت قیمت روز و تأیید موجودی استعلام بگیرید.
          </p>
        ) : null}
      </div>

      {/* نوار جست‌وجو و فیلتر زنده */}
      <div className="rounded-md border border-[#CDD1D6] bg-[#FFFFFF] p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative min-w-0 md:col-span-6">
            <label htmlFor="live-price-search" className="sr-only">
              جست‌وجوی محصول، سایز یا کد SKU
            </label>
            <Search
              className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5B6470]"
              strokeWidth={1.8}
              aria-hidden="true"
            />
            <input
              id="live-price-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجوی آنی: قوطی ۴۰×۴۰، ورق ۲ میل، IPE 16، یا کد SKU…"
              className="w-full rounded-md border border-[#CDD1D6] bg-white py-2.5 pe-9 ps-10 text-xs text-[#15181C] placeholder:text-[#858D97] focus:border-[#1E2228] focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="پاک کردن عبارت جست‌وجو"
                className="absolute end-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-[#5B6470] hover:text-[#15181C]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div className="min-w-0 md:col-span-3">
            <label htmlFor="live-price-cat" className="sr-only">
              گروه فولادی
            </label>
            <select
              id="live-price-cat"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full rounded-md border border-[#CDD1D6] bg-white px-3 py-2.5 text-xs text-[#15181C] focus:border-[#1E2228] focus:outline-none"
            >
              <option value="">همهٔ گروه‌های فولادی</option>
              {categories.map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex min-w-0 flex-wrap items-center gap-1.5 md:col-span-3">
            <SlidersHorizontal className="hidden h-4 w-4 shrink-0 text-[#5B6470] lg:block" aria-hidden="true" />
            {(
              [
                { key: "all", label: "همه" },
                { key: "published", label: "نرخ روز" },
                { key: "quote", label: "استعلامی" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setModeFilter(tab.key)}
                className={`flex-1 rounded-md border px-2.5 py-2 text-2xs font-medium transition-colors ${
                  modeFilter === tab.key
                    ? "border-[#1E2228] bg-[#1E2228] text-[#F4F4F2]"
                    : "border-[#CDD1D6] bg-white text-[#474E58] hover:border-[#1E2228]"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* تب سریع گروه‌ها */}
        <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-[#CDD1D6] pt-3">
          <button
            type="button"
            onClick={() => setSelectedCategory("")}
            className={`rounded border px-2.5 py-1 text-2xs font-medium transition-colors ${
              selectedCategory === ""
                ? "border-[#15181C] bg-[#15181C] text-[#F4F4F2]"
                : "border-[#CDD1D6] bg-white text-[#474E58] hover:border-[#1E2228]"
            }`}
          >
            همهٔ گروه‌ها
          </button>
          {categories.map((cat) => (
            <button
              key={cat.slug}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded border px-2.5 py-1 text-2xs font-medium transition-colors ${
                selectedCategory === cat.slug
                  ? "border-[#15181C] bg-[#15181C] text-[#F4F4F2]"
                  : "border-[#CDD1D6] bg-white text-[#474E58] hover:border-[#1E2228]"
              }`}
            >
              {cat.shortName ?? cat.name}
            </button>
          ))}
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setSelectedCategory("");
                setModeFilter("all");
                setSortBy("default");
              }}
              className="ms-auto text-2xs font-medium text-[#C2410C] underline"
            >
              بازنشانی فیلترها
            </button>
          ) : null}
        </div>
      </div>

      {/* جدول قیمت‌های روز منتشرشده */}
      {modeFilter !== "quote" ? (
        <section aria-labelledby="published-prices">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 id="published-prices" className="text-lg font-bold text-[#15181C]">
                نرخ‌های منتشرشدهٔ فعال
              </h2>
              <p className="mt-1 text-2xs text-[#5B6470] tabular-nums">
                {formatNumber(filteredPublished.length)} ردیف دارای نرخ فعال · قیمت‌های بازار بدون مالیات ارزش افزوده‌اند؛ نمایش با مالیات ۱۰٪ در صفحهٔ همان محصول
              </p>
            </div>
            <div className="flex items-center gap-2 text-2xs">
              <label htmlFor="live-price-sort" className="text-[#5B6470]">
                مرتب‌سازی:
              </label>
              <select
                id="live-price-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "default" | "name")}
                className="rounded-md border border-[#CDD1D6] bg-white px-2.5 py-1.5 text-2xs text-[#15181C] focus:border-[#1E2228] focus:outline-none"
              >
                <option value="default">پیش‌فرض کاتالوگ</option>
                <option value="name">حروف الفبا</option>
              </select>
            </div>
          </div>

          {filteredPublished.length ? (
            <>
              <div className="mt-4 grid min-w-0 gap-2.5 lg:hidden" data-testid="published-price-cards">
                {filteredPublished.map((item) => (
                  <article
                    key={item.id}
                    className="min-w-0 rounded-md border border-[#CDD1D6] bg-white p-3.5"
                  >
                    <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-3 gap-y-1">
                      <div className="min-w-0">
                        <Link
                          href={
                            item.variantSku
                              ? `/products/${item.productSlug}?variant=${encodeURIComponent(item.variantSku)}`
                              : `/products/${item.productSlug}`
                          }
                          className="break-words text-xs font-bold text-[#15181C] hover:text-[#C2410C]"
                        >
                          {item.title}
                        </Link>
                        {item.subtitle ? <p className="mt-0.5 break-words text-2xs text-[#5B6470]">{item.subtitle}</p> : null}
                      </div>
                      <Link
                        href={`/products/category/${item.categorySlug}`}
                        className="min-w-0 break-words text-2xs text-[#5B6470] hover:text-[#15181C]"
                      >
                        {item.categoryName}
                      </Link>
                    </div>
                    <div className="mt-3 flex flex-wrap items-end justify-between gap-2 border-t border-[#F4F4F2] pt-2.5">
                      <div className="min-w-0 break-words tabular-nums">
                        <p className="text-sm font-bold text-[#15181C]">
                          {item.priceText}
                          {!item.priceText.includes("/") ? (
                            <span className="text-2xs font-normal text-[#5B6470]"> / {item.unit}</span>
                          ) : null}
                        </p>
                        {item.updatedAtText ? (
                          <p className="mt-0.5 text-[0.7rem] text-[#5B6470]">به‌روزرسانی: {item.updatedAtText}</p>
                        ) : null}
                        {item.expiresAtText ? (
                          <p className="mt-0.5 text-[0.7rem] text-[#5B6470]">اعتبار تا: {item.expiresAtText}</p>
                        ) : null}
                      </div>
                      <Link
                        href={
                          item.variantSku
                            ? `/quote?product=${item.productSlug}&variant=${encodeURIComponent(item.variantSku)}`
                            : `/quote?product=${item.productSlug}`
                        }
                        rel="nofollow"
                        className="rounded-md bg-[#1E2228] px-3 py-1.5 text-2xs font-semibold text-[#F4F4F2] hover:bg-[#15181C]"
                      >
                        استعلام
                      </Link>
                    </div>
                    {item.source ? (
                      <details className="mt-2 border-t border-[#F4F4F2] pt-1.5 text-xs text-[#474E58]">
                        <summary className="min-h-9 cursor-pointer rounded py-2 font-semibold text-[#C2410C] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E2228]">
                          منبع نرخ
                        </summary>
                        <p className="pb-1 break-words">{item.source}</p>
                      </details>
                    ) : null}
                  </article>
                ))}
              </div>
              <div className="mt-4 hidden min-w-0 rounded-md border border-[#CDD1D6] bg-[#FFFFFF] lg:block">
              <table className="w-full table-fixed break-words text-xs">
                <caption className="sr-only">جدول قیمت منتشرشدهٔ محصولات و سایزها</caption>
                <colgroup>
                  <col className="w-[26%]" />
                  <col className="w-[14%]" />
                  <col className="w-[18%]" />
                  <col className="w-[9%]" />
                  <col className="w-[22%]" />
                  <col className="w-[11%]" />
                </colgroup>
                <thead className="border-b border-[#CDD1D6] bg-[#F4F4F2] text-[#353B43]">
                  <tr>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">محصول / سایز</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">گروه</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">قیمت</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">واحد</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">به‌روزرسانی / اعتبار</th>
                    <th scope="col" className="px-4 py-3 text-start font-semibold">اقدام</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#CDD1D6] bg-white">
                  {filteredPublished.map((item) => (
                    <tr key={item.id} className="transition-colors hover:bg-[#FFFFFF]/70">
                      <td className="px-4 py-3">
                        <Link
                          href={
                            item.variantSku
                              ? `/products/${item.productSlug}?variant=${encodeURIComponent(item.variantSku)}`
                              : `/products/${item.productSlug}`
                          }
                          className="font-semibold text-[#15181C] hover:text-[#C2410C]"
                        >
                          {item.title}
                        </Link>
                        {item.subtitle ? <p className="mt-0.5 text-2xs text-[#5B6470]">{item.subtitle}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-[#474E58]">
                        <Link href={`/products/category/${item.categorySlug}`} className="hover:text-[#15181C]">
                          {item.categoryName}
                        </Link>
                      </td>
                      <td className="px-4 py-3 font-bold text-[#15181C] tabular-nums">
                        {item.priceText}
                        {item.source ? (
                          <span className="mt-0.5 block text-2xs font-normal text-[#5B6470]">منبع: {item.source}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-[#474E58]">{item.unit}</td>
                      <td className="px-4 py-3 text-[#5B6470] tabular-nums">
                        <span>{item.updatedAtText ?? "—"}</span>
                        {item.expiresAtText ? (
                          <span className="mt-0.5 block text-2xs text-[#858D97]">اعتبار تا: {item.expiresAtText}</span>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={
                            item.variantSku
                              ? `/quote?product=${item.productSlug}&variant=${encodeURIComponent(item.variantSku)}`
                              : `/quote?product=${item.productSlug}`
                          }
                          rel="nofollow"
                          className="inline-flex rounded-md bg-[#1E2228] px-3 py-1.5 text-2xs font-semibold text-[#F4F4F2] transition-colors hover:bg-[#15181C]"
                        >
                          استعلام
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          ) : (
            <div className="mt-4 rounded-md border border-dashed border-[#CDD1D6] bg-[#FFFFFF] p-8 text-center">
              <p className="text-sm font-semibold text-[#15181C]">
                در حال حاضر قیمت معتبر و منتشرشده‌ای مطابق این فیلتر ثبت نشده است.
              </p>
              <p className="mt-2 text-xs text-[#474E58]">
                قیمت روز آهن‌آلات بر اساس لحظهٔ استعلام، کارخانه و تناژ سفارش اعلام می‌شود. برای دریافت نرخ لحظه‌ای استعلام ثبت کنید.
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <ButtonLink href={PUBLIC_ROUTES.quote}>ثبت درخواست استعلام قیمت</ButtonLink>
                {whatsappBaseHref ? (
                  <a
                    href={whatsappBaseHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-[#CDD1D6] bg-white px-4 py-2.5 text-sm font-medium text-[#15181C] transition-colors hover:border-[#1E2228]"
                  >
                    <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                    استعلام در واتس‌اپ
                  </a>
                ) : (
                  <ButtonLink href={PUBLIC_ROUTES.contact} variant="outline">
                    تماس با واحد فروش
                  </ButtonLink>
                )}
              </div>
            </div>
          )}
        </section>
      ) : null}

      {/* فهرست اقلام استعلامی */}
      {modeFilter !== "published" ? (
        <section aria-labelledby="quote-products">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-[#CDD1D6] pb-3">
            <div>
              <h2 id="quote-products" className="text-lg font-bold text-[#15181C]">
                اقلام در وضعیت استعلامی روزانه
              </h2>
              <p className="mt-1 text-xs text-[#5B6470] tabular-nums">
                {formatNumber(filteredQuote.length)} محصول فعال — نرخ دقیق پس از بررسی مشخصات و حجم سفارش اعلام می‌شود.
              </p>
            </div>
            <Link href="/products" className="text-xs font-semibold text-[#C2410C] hover:underline">
              کاتالوگ کامل محصولات ←
            </Link>
          </div>
          {filteredQuote.length ? (
            <ul className="mt-4 grid min-w-0 grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredQuote.slice(0, 42).map((item) => (
                <li
                  key={item.id}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-md border border-[#CDD1D6] bg-[#FFFFFF] px-4 py-3 transition-colors hover:border-[#1E2228]"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/products/${item.slug}`}
                      className="block [overflow-wrap:anywhere] text-xs font-bold text-[#15181C] hover:text-[#C2410C]"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 [overflow-wrap:anywhere] text-2xs text-[#5B6470] tabular-nums">
                      {[
                        item.categoryName,
                        item.dimensions,
                        item.variantCount > 1 ? `${formatNumber(item.variantCount)} سایز` : null,
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </div>
                  <Link
                    href={`/quote?product=${item.slug}`}
                    rel="nofollow"
                    className="shrink-0 rounded-md bg-[#1E2228] px-3 py-1.5 text-2xs font-semibold text-[#F4F4F2] transition-colors hover:bg-[#15181C]"
                  >
                    استعلام
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-xs text-[#5B6470]">موردی مطابق این جست‌وجو یافت نشد.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
