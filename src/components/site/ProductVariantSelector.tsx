"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { AvailabilityStatus } from "@prisma/client";
import type { ProductVariantDetail } from "@/lib/catalog";
import { AVAILABILITY_LABEL, AVAILABILITY_STYLE } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { buildInquiryWhatsAppLink, type WhatsAppSettingsLike } from "@/lib/whatsapp";
import { ProfileVisual } from "./ProfileVisual";
import type { VariantSelectionEventDetail } from "./InquiryForm";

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
  computedPrice: ComputedPriceSummary;
  formattedDimensions: { label: string; value: string }[];
  specRows: { key: string; label: string; value: string; unit: string | null }[];
};

export function ProductVariantSelector({
  product,
  variants,
  initialVariantId,
  whatsappSettings,
}: {
  product: ProductConfiguratorBase;
  variants: SerializableVariant[];
  initialVariantId?: string;
  whatsappSettings: WhatsAppSettingsLike;
}) {
  const defaultVariant =
    (initialVariantId ? variants.find((v) => v.id === initialVariantId || v.sku === initialVariantId) : null) ??
    variants.find((v) => v.isDefault) ??
    variants[0] ??
    null;

  const [selectedId, setSelectedId] = useState<string>(defaultVariant?.id ?? "");
  const selected = variants.find((v) => v.id === selectedId) ?? defaultVariant;

  const activePrice = selected ? selected.computedPrice : product.computedPrice;
  const activeAvailability = selected ? selected.availability : product.availability;
  const activeStandard = selected?.standard || product.standard;
  const activeBrand = selected?.manufacturer || product.brand;
  const activeUnit = selected?.unitOfSale || product.unitOfSale;
  const activeWeight = selected?.unitWeightKg ?? product.unitWeightKg;
  const activeDimensions = selected?.formattedDimensions.length
    ? selected.formattedDimensions
    : product.formattedDimensions;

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

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="relative overflow-hidden rounded-2xl border border-steel-200 bg-gradient-to-b from-steel-50 to-steel-100/60">
          {product.image ? (
            <Image
              src={product.image.url}
              alt={product.image.alt}
              width={720}
              height={540}
              className="h-full w-full object-cover"
              priority
            />
          ) : (
            <ProfileVisual kind={product.categoryIconKey} className="h-full min-h-[15rem] w-full" />
          )}
        </div>

        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-2xs">
            <span className={`rounded-md px-2.5 py-1 font-medium ring-1 ring-inset ${AVAILABILITY_STYLE[activeAvailability]}`}>
              {AVAILABILITY_LABEL[activeAvailability]}
            </span>
            {activeStandard ? <span className="font-medium text-steel-600">استاندارد {activeStandard}</span> : null}
            {activeBrand ? <span className="text-steel-500">· {activeBrand}</span> : null}
          </div>

          {variants.length > 0 ? (
            <div className="rounded-2xl border border-steel-200 bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-2xs font-medium text-steel-500">انتخاب مشخصه / سایز (تنوع محصول)</p>
                {selected ? (
                  <span className="font-mono text-2xs text-steel-400" dir="ltr">
                    {selected.sku}
                  </span>
                ) : null}
              </div>
              <div className="mt-2.5 grid gap-2" role="radiogroup" aria-label="انتخاب تنوع محصول">
                {variants.map((variant) => {
                  const isActive = selected?.id === variant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => handleSelect(variant)}
                      className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-start transition-colors ${
                        isActive
                          ? "border-ember-500 bg-ember-50/80 text-ink-950"
                          : "border-steel-200 bg-white text-ink-800 hover:border-steel-400 hover:bg-steel-50/70"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-xs font-semibold text-ink-950">
                          {variant.displayTitle}
                        </span>
                        <span className="mt-0.5 block text-2xs text-steel-500">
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
            {activePrice.kind === "price" ? (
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
            <p className="mt-2 text-2xs leading-5 text-steel-500">
              واحد فروش: {activeUnit}
              {activeWeight ? ` · وزن نظری واحد: ${formatNumber(Number(activeWeight), 2)} کیلوگرم` : ""}
            </p>
            <div className="mt-4 grid gap-2">
              <Link
                href={`/quote?product=${product.slug}${variantQuery}`}
                className="inline-flex w-full items-center justify-center rounded-xl bg-ember-500 px-5 py-2.5 text-sm font-semibold text-ink-950 shadow-sm transition-colors hover:bg-ember-400"
              >
                استعلام قیمت این مشخصه
              </Link>
              <Link
                href={`/pre-invoice?product=${product.slug}${variantQuery}`}
                className="inline-flex w-full items-center justify-center rounded-xl border border-steel-300 bg-white px-5 py-2.5 text-sm font-medium text-ink-900 transition-colors hover:border-ink-700 hover:bg-steel-50"
              >
                درخواست پیش‌فاکتور
              </Link>
              {waHref ? (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center rounded-xl border border-steel-200 bg-steel-50 px-5 py-2 text-xs font-medium text-ink-900 transition-colors hover:border-ember-500 hover:bg-ember-50"
                >
                  استعلام فوری همین مشخصه در واتس‌اپ
                </a>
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

      <section className="mt-8" aria-labelledby="specs">
        <h2 id="specs" className="text-lg">
          مشخصات فنی {selected ? `— ${selected.displayTitle}` : ""}
        </h2>
        {activeSpecRows.length ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-steel-200 bg-white">
            <table className="w-full text-xs">
              <caption className="sr-only">جدول مشخصات فنی {product.name}</caption>
              <tbody className="divide-y divide-steel-100">
                {activeSpecRows.map((row) => (
                  <tr key={row.key} className="odd:bg-steel-50/50">
                    <th scope="row" className="w-1/2 px-4 py-2.5 text-start font-medium text-steel-600">
                      {row.label}
                    </th>
                    <td className="px-4 py-2.5 text-ink-900 tabular-nums">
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
        <p className="mt-3 text-2xs leading-6 text-steel-400">
          مشخصات جدول بر اساس الگوی فنی گروه «{product.categoryName}» نمایش داده می‌شود. اگر مشخصه‌ای برای
          این محصول ثبت نشده باشد، نمایش داده نمی‌شود.
        </p>
      </section>
    </>
  );
}
