"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Check, Copy } from "lucide-react";
import type { AvailabilityStatus } from "@prisma/client";
import type { ProductVariantDetail } from "@/lib/catalog";
import { AVAILABILITY_LABEL, AVAILABILITY_STYLE } from "@/lib/constants";
import { formatNumber, toEnglishDigits } from "@/lib/format";
import { buildInquiryWhatsAppLink, telegramLink, type WhatsAppSettingsLike } from "@/lib/whatsapp";
import { TelegramIcon, WhatsAppIcon } from "@/components/ui/SocialIcons";
import { ProductMediaViewer } from "./ProductMediaViewer";
import { getProductMedia, isLegacySharedImage } from "@/lib/category-media";
import type { VariantSelectionEventDetail } from "./InquiryForm";
import type { PriceHistorySeries } from "@/lib/price-series";
import { VatPriceToggle } from "@/components/ui/VatPriceToggle";
import { isMarketPriceSource } from "@/lib/market-price-labels";
import { AddToQuoteCartButton } from "./AddToQuoteCartButton";

const PriceTrendChart = dynamic(() => import("./PriceTrendChart").then((module) => module.PriceTrendChart));

export type ComputedPriceSummary = {
  kind: "price" | "stale" | "quote";
  text: string;
  detail: string | null;
  updatedAtText: string | null;
};

export type SerializableVariant = ProductVariantDetail & {
  computedPrice: ComputedPriceSummary;
  formattedDimensions: { label: string; value: string }[];
};

export type ProductConfiguratorBase = {
  id: string;
  slug: string;
  name: string;
  brand: string | null;
  standard: string | null;
  dimensions: string | null;
  unitWeightKg: string | null;
  unitOfSale: string;
  availability: AvailabilityStatus;
  categoryName: string;
  categoryIconKey: string | null;
  image: { url: string; alt: string } | null;
  images: { url: string; alt: string }[];
  priceAmount: string | null;
  priceUnit: string | null;
  priceSource: string | null;
  computedPrice: ComputedPriceSummary;
  formattedDimensions: { label: string; value: string }[];
  specRows: { key: string; label: string; value: string; unit: string | null }[];
};

function comparisonDimensions(variant: SerializableVariant) {
  return variant.dimensions ?? (variant.thicknessMm ? `${formatNumber(Number(variant.thicknessMm), 1)} mm` : "—");
}

function comparisonWeight(variant: SerializableVariant) {
  return variant.unitWeightKg ? `${formatNumber(Number(variant.unitWeightKg), 2)} kg` : "—";
}

function comparisonPrice(variant: SerializableVariant) {
  return variant.computedPrice.kind === "price" ? variant.computedPrice.text : "استعلام قیمت";
}

export function ProductVariantSelector({
  product,
  variants,
  initialVariantId,
  priceHistories,
  whatsappSettings,
  currency = "TOMAN",
}: {
  product: ProductConfiguratorBase;
  variants: SerializableVariant[];
  initialVariantId?: string;
  priceHistories: { variantId: string | null; series: PriceHistorySeries }[];
  whatsappSettings: WhatsAppSettingsLike;
  currency?: string;
}) {
  const defaultVariant =
    (initialVariantId ? variants.find((v) => v.id === initialVariantId || v.sku === initialVariantId) : null) ??
    variants.find((v) => v.isDefault) ??
    variants[0] ??
    null;

  const [selectedId, setSelectedId] = useState<string>(defaultVariant?.id ?? "");
  const [previewUnits, setPreviewUnits] = useState<string>("10");
  const [copiedSku, setCopiedSku] = useState(false);
  const selected = variants.find((v) => v.id === selectedId) ?? defaultVariant;

  const activeHistory = priceHistories.find((history) => history.variantId === (selected?.id ?? null));
  const activePrice = selected ? selected.computedPrice : product.computedPrice;
  const activeAmountRaw = selected ? selected.priceAmount : product.priceAmount;
  const activeAmount = activeAmountRaw != null && Number(activeAmountRaw) > 0 ? Number(activeAmountRaw) : null;
  const activePriceUnit = (selected ? selected.priceUnit : product.priceUnit) ?? (selected?.unitOfSale || product.unitOfSale);
  const activePriceSource = selected ? selected.priceSource : product.priceSource;
  const showVatToggle = isMarketPriceSource(activePriceSource);
  const activeAvailability = selected ? selected.availability : product.availability;
  const activeStandard = selected?.standard || product.standard;
  const activeBrand = selected?.manufacturer || product.brand;
  const activeUnit = selected?.unitOfSale || product.unitOfSale;
  const activeWeight = selected?.unitWeightKg ?? product.unitWeightKg;
  const activeDimensions = selected?.formattedDimensions.length
    ? selected.formattedDimensions
    : product.formattedDimensions;

  const numericUnitWeight = activeWeight ? Number(activeWeight) : null;
  const parsedUnits = Number(toEnglishDigits(previewUnits).replace(/[^\d.]/g, ""));
  const estimatedTotalKg =
    numericUnitWeight && Number.isFinite(parsedUnits) && parsedUnits > 0
      ? numericUnitWeight * parsedUnits
      : null;

  const activeSpecRows = (() => {
    if (selected && selected.specValues.length > 0) {
      return selected.specValues.map((sv) => ({
        key: sv.key,
        label: sv.label,
        value: sv.value,
        unit: sv.unit,
      }));
    }
    if (selected && Object.keys(selected.specs).length > 0) {
      const baseMap = new Map(product.specRows.map((row) => [row.key, row]));
      return Object.entries(selected.specs).map(([key, value]) => ({
        key,
        label: baseMap.get(key)?.label ?? key,
        value,
        unit: baseMap.get(key)?.unit ?? null,
      }));
    }
    return product.specRows;
  })();

  const variantQuery = selected ? `&variant=${encodeURIComponent(selected.sku)}` : "";
  const specsSummaryText = selected
    ? [
        selected.displayTitle,
        selected.dimensions,
        selected.standard ? `استاندارد ${selected.standard}` : null,
        selected.manufacturer,
      ]
        .filter(Boolean)
        .join(" — ")
    : [product.dimensions, product.standard ? `استاندارد ${product.standard}` : null, product.brand]
        .filter(Boolean)
        .join(" — ");

  const waHref = buildInquiryWhatsAppLink(whatsappSettings, {
    productName: product.name,
    variantTitle: selected?.displayTitle ?? null,
    specsSummary: specsSummaryText || null,
    unit: activeUnit,
  });
  const tgHref = telegramLink(whatsappSettings);

  function handleSelect(variant: SerializableVariant) {
    setSelectedId(variant.id);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("variant", variant.sku);
      window.history.replaceState(null, "", url.toString());

      const summary = [
        variant.displayTitle,
        variant.dimensions,
        variant.standard ? `استاندارد ${variant.standard}` : null,
      ]
        .filter(Boolean)
        .join(" — ");

      const detail: VariantSelectionEventDetail = {
        productId: product.id,
        variantId: variant.id,
        variantTitle: variant.displayTitle,
        specsText: summary,
        specsSnapshotJson: JSON.stringify({
          sku: variant.sku,
          displayTitle: variant.displayTitle,
          dimensions: variant.dimensions,
          standard: variant.standard,
          manufacturer: variant.manufacturer,
          specs: variant.specs,
        }),
        unit: variant.unitOfSale,
      };
      window.dispatchEvent(new CustomEvent("ahanagrin:variant-change", { detail }));
    }
  }

  const fallbackProductMedia = getProductMedia({
    slug: product.slug,
    name: product.name,
    category: { iconKey: product.categoryIconKey },
  });
  const validImages = product.images.filter((img) => img.url && !isLegacySharedImage(img.url));
  const viewerImages = validImages.length
    ? validImages
    : product.image && !isLegacySharedImage(product.image.url)
      ? [product.image]
      : fallbackProductMedia.src
        ? [{ url: fallbackProductMedia.src, alt: fallbackProductMedia.alt }]
        : [];

  return (
    <>
      <div className="grid min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
        <ProductMediaViewer
          productName={product.name}
          categoryName={product.categoryName}
          categoryIconKey={product.categoryIconKey}
          images={viewerImages}
        />

        <div className="min-w-0 space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-2xs">
            <span className={`rounded-md px-2.5 py-1 font-medium ring-1 ring-inset ${AVAILABILITY_STYLE[activeAvailability]}`}>
              {AVAILABILITY_LABEL[activeAvailability]}
            </span>
            {activeStandard ? <span className="font-medium text-steel-600">استاندارد {activeStandard}</span> : null}
            {activeBrand ? <span className="text-steel-500">· {activeBrand}</span> : null}
          </div>

          {variants.length > 0 ? (
            <div className="min-w-0 rounded-2xl border border-steel-200 bg-white p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-2xs font-medium text-steel-600">انتخاب مشخصه / سایز ({formatNumber(variants.length)} تنوع)</p>
                {selected ? (
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(selected.sku);
                        setCopiedSku(true);
                        window.setTimeout(() => setCopiedSku(false), 1800);
                      } catch {
                        // خطای دسترسی کلیپ‌بورد نادیده گرفته می‌شود
                      }
                    }}
                    title="کپی کد کالا"
                    className="inline-flex items-center gap-1 rounded border border-steel-200 px-2 py-0.5 font-mono text-2xs text-steel-500 transition-colors hover:border-steel-400 hover:text-ink-900"
                    dir="ltr"
                  >
                    {copiedSku ? (
                      <Check className="h-3 w-3 text-emerald-700" aria-hidden="true" />
                    ) : (
                      <Copy className="h-3 w-3" aria-hidden="true" />
                    )}
                    <span className="min-w-0 [overflow-wrap:anywhere]">{selected.sku}</span>
                  </button>
                ) : null}
              </div>
              <div
                className={`mt-2.5 grid min-w-0 grid-cols-1 gap-2 ${variants.length > 8 ? "max-h-96 overflow-y-auto overscroll-contain pe-1" : ""}`}
                role="radiogroup"
                aria-label="انتخاب تنوع محصول"
              >
                {variants.map((variant) => {
                  const isActive = selected?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => handleSelect(variant)}
                      className={`flex w-full min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                        isActive
                          ? "border-ember-500 bg-ember-50/80 text-ink-950"
                          : "border-steel-200 bg-white text-ink-800 hover:border-steel-400 hover:bg-steel-50/70"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block [overflow-wrap:anywhere] text-xs font-semibold text-ink-950">
                          {variant.displayTitle}
                        </span>
                        <span className="mt-0.5 block [overflow-wrap:anywhere] text-2xs text-steel-500 tabular-nums">
                          {[
                            variant.dimensions,
                            variant.manufacturer,
                            variant.unitWeightKg ? `${formatNumber(Number(variant.unitWeightKg), 2)} کیلوگرم/${variant.unitOfSale}` : null,
                          ]
                            .filter(Boolean)
                            .join(" · ") || AVAILABILITY_LABEL[variant.availability]}
                        </span>
                      </span>
                      <span className="shrink-0 text-end">
                        <span
                          className={`block text-2xs font-semibold tabular-nums ${
                            variant.computedPrice.kind === "price" ? "text-ink-950" : "text-ember-700"
                          }`}
                        >
                          {variant.computedPrice.kind === "price" ? variant.computedPrice.text : "استعلام قیمت"}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : null}

          <div className="rounded-2xl border border-steel-200 bg-white p-4">
            <p className="text-2xs text-steel-500">
              قیمت و شرایط {selected ? `(${selected.displayTitle})` : ""}
            </p>
            {activePrice.kind === "price" && activeAmount !== null && showVatToggle ? (
              <VatPriceToggle
                className="mt-1"
                amount={activeAmount}
                currency={currency}
                unit={activePriceUnit}
                updatedAtText={activePrice.updatedAtText ?? "—"}
              />
            ) : activePrice.kind === "price" ? (
              <>
                <p className="mt-1 text-xl font-bold text-ink-950 tabular-nums">{activePrice.text}</p>
                <p className="mt-1 text-2xs text-steel-500">
                  آخرین به‌روزرسانی قیمت: {activePrice.updatedAtText ?? "—"}
                </p>
              </>
            ) : (
              <>
                <p className={`mt-1 text-sm font-semibold ${activePrice.kind === "stale" ? "text-amber-700" : "text-ink-900"}`}>
                  {activePrice.text}
                </p>
                {activePrice.detail ? <p className="mt-1 text-2xs text-amber-700">{activePrice.detail}</p> : null}
              </>
            )}
            <p className="mt-2 text-2xs leading-5 text-steel-600 tabular-nums">
              واحد فروش: {activeUnit}
              {activeWeight ? ` · وزن نظری واحد: ${formatNumber(Number(activeWeight), 2)} کیلوگرم` : ""}
            </p>

            {numericUnitWeight ? (
              <div className="mt-3 rounded-md border border-[#CFD2C8] bg-[#E7E8E1]/80 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="pdp-weight-qty" className="text-2xs font-medium text-[#111412]">
                    برآورد سریع وزن ({activeUnit}):
                  </label>
                  <input
                    id="pdp-weight-qty"
                    type="text"
                    inputMode="decimal"
                    dir="ltr"
                    value={previewUnits}
                    onChange={(e) => setPreviewUnits(e.target.value)}
                    className="w-24 rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-center text-xs font-semibold text-[#111412] tabular-nums focus:border-[#24382F] focus:outline-none"
                  />
                </div>
                <p className="mt-2 text-2xs text-[#424744] tabular-nums">
                  وزن نظری تقریبی:{" "}
                  <strong className="text-[#111412]">
                    {estimatedTotalKg !== null ? `${formatNumber(estimatedTotalKg, 1)} کیلوگرم` : "—"}
                  </strong>
                  {estimatedTotalKg !== null && estimatedTotalKg >= 1000
                    ? ` (حدود ${formatNumber(estimatedTotalKg / 1000, 2)} تن)`
                    : ""}
                </p>
              </div>
            ) : null}

            <div className="mt-4 grid gap-2">
              <Link
                href={`/quote?product=${product.slug}${variantQuery}`}
                rel="nofollow"
                className="inline-flex w-full items-center justify-center rounded-md bg-[#24382F] px-5 py-2.5 text-sm font-semibold text-[#F0F0E9] shadow-sm transition-colors hover:bg-[#111412]"
              >
                استعلام قیمت این مشخصه
              </Link>
              <Link
                href={`/pre-invoice?product=${product.slug}${variantQuery}`}
                rel="nofollow"
                className="inline-flex w-full items-center justify-center rounded-xl border border-steel-300 bg-white px-5 py-2.5 text-sm font-medium text-ink-900 transition-colors hover:border-ink-700 hover:bg-steel-50"
              >
                درخواست پیش‌فاکتور
              </Link>
              <AddToQuoteCartButton
                productId={product.id}
                productSlug={product.slug}
                productName={product.name}
                variantId={selected?.id ?? null}
                variantTitle={selected?.displayTitle ?? null}
                specsText={specsSummaryText || null}
                unit={activeUnit}
                quantity={Number.isFinite(parsedUnits) && parsedUnits > 0 ? Math.round(parsedUnits) : 1}
              />
              {waHref || tgHref ? (
                <div className="flex items-center gap-2">
                  {waHref ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="استعلام فوری همین مشخصه در واتس‌اپ"
                      title="استعلام فوری در واتس‌اپ"
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-steel-200 bg-steel-50 px-4 py-2 text-xs font-medium text-ink-900 transition-colors hover:border-[#25D366]/60 hover:bg-[#25D366]/10"
                    >
                      <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                      <span>استعلام فوری همین مشخصه</span>
                    </a>
                  ) : null}
                  {tgHref ? (
                    <a
                      href={tgHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="ارتباط در تلگرام"
                      title="تلگرام"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-steel-200 bg-steel-50 transition-colors hover:border-[#229ED9]/60 hover:bg-[#229ED9]/10"
                    >
                      <TelegramIcon className="h-4 w-4 text-[#229ED9]" />
                      <span className="sr-only">تلگرام</span>
                    </a>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>

          {activeDimensions.length ? (
            <dl className="grid grid-cols-2 gap-2">
              {activeDimensions.map((item) => (
                <div key={item.label} className="rounded-xl border border-steel-200 bg-white px-3 py-2">
                  <dt className="text-2xs text-steel-500">{item.label}</dt>
                  <dd className="mt-0.5 text-xs font-medium text-ink-950 tabular-nums">{item.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>

      {variants.length > 1 ? (
        <section className="mt-8" aria-labelledby="variants-matrix">
          <h2 id="variants-matrix" className="text-lg">
            جدول مقایسهٔ تنوع‌ها و سایزهای {product.name}
          </h2>
          <ul className="mt-3 grid min-w-0 gap-2.5 lg:hidden" aria-label="مقایسهٔ تنوع‌ها در نمایشگر باریک">
            {variants.map((variant) => {
              const isActive = selected?.id === variant.id;
              return (
                <li
                  key={variant.id}
                  className={`min-w-0 rounded-md border p-3 ${isActive ? "border-[#3A5A3E] bg-ember-50/70" : "border-[#CFD2C8] bg-[#F0F0E9]"}`}
                >
                  <button
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleSelect(variant)}
                    className="flex min-h-[44px] w-full min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded px-1 text-start focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#24382F]"
                  >
                    <span className="min-w-0 break-words text-sm font-bold text-ink-950">{variant.displayTitle}</span>
                    <span className="text-xs font-semibold text-[#2D4831]" aria-hidden="true">
                      {isActive ? "انتخاب شده" : "انتخاب"}
                    </span>
                  </button>
                  <dl className="mt-2 grid min-w-0 grid-cols-2 gap-x-3 gap-y-2 border-t border-[#CFD2C8] px-1 pt-2 text-xs tabular-nums">
                    <div className="min-w-0">
                      <dt className="text-steel-600">ابعاد / ضخامت</dt>
                      <dd className="mt-0.5 break-words text-ink-900">{comparisonDimensions(variant)}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-steel-600">وزن نظری واحد</dt>
                      <dd className="mt-0.5 break-words text-ink-900">{comparisonWeight(variant)}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-steel-600">وضعیت</dt>
                      <dd className="mt-0.5 break-words text-ink-900">{AVAILABILITY_LABEL[variant.availability]}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="text-steel-600">قیمت</dt>
                      <dd className="mt-0.5 break-words font-semibold text-ink-900">{comparisonPrice(variant)}</dd>
                    </div>
                  </dl>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 hidden min-w-0 rounded-md border border-[#CFD2C8] bg-[#F0F0E9] lg:block">
            <table className="w-full table-fixed break-words text-xs">
              <caption className="sr-only">مقایسهٔ تنوع‌های {product.name}</caption>
              <thead className="border-b border-[#CFD2C8] bg-[#E7E8E1] text-[#343B36]">
                <tr>
                  <th scope="col" className="px-3.5 py-2.5 text-start font-semibold">مشخصه / سایز</th>
                  <th scope="col" className="px-3.5 py-2.5 text-start font-semibold">ابعاد / ضخامت</th>
                  <th scope="col" className="px-3.5 py-2.5 text-start font-semibold">وزن نظری واحد</th>
                  <th scope="col" className="px-3.5 py-2.5 text-start font-semibold">وضعیت</th>
                  <th scope="col" className="px-3.5 py-2.5 text-start font-semibold">قیمت</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100 tabular-nums">
                {variants.map((variant) => {
                  const isActive = selected?.id === variant.id;
                  return (
                    <tr
                      key={variant.id}
                      tabIndex={0}
                      aria-selected={isActive}
                      onClick={() => handleSelect(variant)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleSelect(variant);
                        }
                      }}
                      className={`cursor-pointer transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#24382F] ${
                        isActive ? "bg-ember-50/70" : "hover:bg-steel-50"
                      }`}
                    >
                      <td className="px-3.5 py-2.5 font-semibold text-ink-950">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className={`h-2 w-2 shrink-0 rounded-full ${isActive ? "bg-ember-500" : "bg-steel-300"}`}
                            aria-hidden="true"
                          />
                          <span className="min-w-0 break-words">{variant.displayTitle}</span>
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 text-steel-600">
                        {comparisonDimensions(variant)}
                      </td>
                      <td className="px-3.5 py-2.5 text-steel-700">
                        {comparisonWeight(variant)}
                      </td>
                      <td className="px-3.5 py-2.5">
                        <span className={`inline-flex rounded-md px-2 py-0.5 text-2xs ring-1 ring-inset ${AVAILABILITY_STYLE[variant.availability]}`}>
                          {AVAILABILITY_LABEL[variant.availability]}
                        </span>
                      </td>
                      <td className="px-3.5 py-2.5 font-medium text-ink-900">
                        {comparisonPrice(variant)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}

      {activeHistory ? (
        <PriceTrendChart
          key={activeHistory.variantId ?? product.id}
          title="نمودار نرخ‌های ثبت‌شدهٔ این محصول"
          series={activeHistory.series}
          quoteHref={`/quote?product=${encodeURIComponent(product.slug)}${variantQuery}`}
        />
      ) : null}

      <section className="mt-8" aria-labelledby="specs">
        <h2 id="specs" className="text-lg">
          مشخصات فنی {selected ? `— ${selected.displayTitle}` : ""}
        </h2>
        {activeSpecRows.length ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-steel-200 bg-white">
            <table className="w-full text-xs max-sm:table-fixed">
              <caption className="sr-only">جدول مشخصات فنی {product.name}</caption>
              <tbody className="divide-y divide-steel-100">
                {activeSpecRows.map((row) => (
                  <tr key={row.key} className="odd:bg-steel-50/50">
                    <th scope="row" className="w-1/2 px-4 py-2.5 text-start font-medium text-steel-600 max-sm:px-2 max-sm:[overflow-wrap:anywhere]">
                      {row.label}
                    </th>
                    <td className="px-4 py-2.5 text-ink-900 tabular-nums max-sm:px-2 max-sm:[overflow-wrap:anywhere]">
                      {row.value}
                      {row.unit ? <span className="ms-1 text-steel-400">{row.unit}</span> : null}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-3 rounded-xl bg-steel-50 p-4 text-xs leading-6 text-steel-500">
            مشخصات تفصیلی این محصول در حال تکمیل است؛ برای دریافت دیتاشیت یا مشخصات دقیق، استعلام ثبت کنید.
          </p>
        )}
        <p className="mt-3 text-2xs leading-6 text-steel-500">
          مشخصات جدول بر اساس الگوی فنی گروه «{product.categoryName}» نمایش داده می‌شود. وزن‌های نمایش‌داده‌شده
          برآورد نظری هستند و وزن معامله بر مبنای باسکول محاسبه می‌شود.
        </p>
      </section>

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-steel-200 bg-white/95 px-4 py-2.5 shadow-lift backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-content items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink-950">
              {selected?.displayTitle ?? product.name}
            </p>
            <p className="truncate text-2xs text-steel-600 tabular-nums">
              {activePrice.kind === "price" ? activePrice.text : "قیمت استعلامی"}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {waHref ? (
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="استعلام فوری در واتس‌اپ"
                title="واتس‌اپ"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-steel-300 bg-white transition-colors hover:border-[#25D366]/60 hover:bg-[#25D366]/10"
              >
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" />
                <span className="sr-only">واتس‌اپ</span>
              </a>
            ) : null}
            <Link
              href={`/quote?product=${product.slug}${variantQuery}`}
              rel="nofollow"
              className="rounded-md bg-[#24382F] px-3.5 py-2 text-xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
            >
              استعلام قیمت
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
