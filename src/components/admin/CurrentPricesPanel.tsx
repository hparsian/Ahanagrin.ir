"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { unpublishPriceAction } from "@/app/actions/admin";
import { SubmitButton } from "@/components/admin/ui";
import { formatJalali, formatNumber } from "@/lib/format";

export type CurrentPriceProductItem = {
  id: string;
  name: string;
  categoryName: string;
  priceMode: string;
  pricePublished: boolean;
  priceAmount: string | null;
  priceUnit: string | null;
  priceUpdatedAt: string | null;
  priceExpiresAt: string | null;
  isExpired: boolean;
  variants: {
    id: string;
    sku: string;
    displayTitle: string;
    pricePublished: boolean;
    priceAmount: string | null;
    priceUnit: string | null;
    isExpired: boolean;
  }[];
};

type FilterMode = "ALL" | "PUBLISHED" | "EXPIRED" | "QUOTE";

export function CurrentPricesPanel({ products }: { products: CurrentPriceProductItem[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterMode>("ALL");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const hasPublished = p.pricePublished || p.variants.some((v) => v.pricePublished);
      const hasExpired =
        (p.pricePublished && p.isExpired) || p.variants.some((v) => v.pricePublished && v.isExpired);

      if (filter === "PUBLISHED" && !hasPublished) return false;
      if (filter === "EXPIRED" && !hasExpired) return false;
      if (filter === "QUOTE" && hasPublished) return false;

      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        p.variants.some(
          (v) => v.displayTitle.toLowerCase().includes(q) || v.sku.toLowerCase().includes(q),
        )
      );
    });
  }, [filter, products, query]);

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-[#858B87]" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="جست‌وجوی محصول، گروه یا SKU..."
          className="w-full rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/40 py-1.5 pe-3 ps-8 text-xs text-[#111412] focus:border-[#24382F] focus:bg-white focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1">
        {(
          [
            { key: "ALL", label: "همه" },
            { key: "PUBLISHED", label: "منتشرشده" },
            { key: "EXPIRED", label: "منقضی" },
            { key: "QUOTE", label: "استعلامی" },
          ] as { key: FilterMode; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilter(tab.key)}
            className={`rounded-md border px-2.5 py-1 text-[0.68rem] font-medium transition-colors ${
              filter === tab.key
                ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="max-h-[34rem] space-y-2 overflow-y-auto pe-1">
        {filtered.length ? (
          filtered.map((product) => (
            <div key={product.id} className="rounded-lg border border-[#CFD2C8] bg-white p-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="block truncate text-2xs font-semibold text-[#111412] hover:text-[#24382F] hover:underline"
                  >
                    {product.name}
                  </Link>
                  <p className="text-[0.65rem] text-[#545A56]">{product.categoryName}</p>
                </div>
                <span
                  className={`shrink-0 text-[0.65rem] font-medium ${
                    product.pricePublished
                      ? product.isExpired
                        ? "text-amber-700"
                        : "text-emerald-700"
                      : product.priceMode === "FIXED"
                        ? "text-amber-700"
                        : "text-[#545A56]"
                  }`}
                >
                  {product.pricePublished
                    ? product.isExpired
                      ? "منقضی‌شده"
                      : "منتشرشده"
                    : product.priceMode === "FIXED"
                      ? "بدون انتشار"
                      : "استعلامی"}
                </span>
              </div>

              {product.pricePublished && product.priceAmount ? (
                <div className="mt-2 flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#111412] tabular-nums">
                    {formatNumber(Number(product.priceAmount))}{" "}
                    <span className="text-[0.65rem] font-normal text-[#545A56]">{product.priceUnit}</span>
                  </p>
                  <form action={unpublishPriceAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <SubmitButton variant="outline" size="sm">
                      توقف انتشار
                    </SubmitButton>
                  </form>
                </div>
              ) : null}

              {product.priceUpdatedAt ? (
                <p className="mt-1 text-[0.62rem] text-[#545A56] tabular-nums">
                  به‌روزرسانی: {formatJalali(product.priceUpdatedAt, true)}
                  {product.priceExpiresAt ? ` · انقضا: ${formatJalali(product.priceExpiresAt, true)}` : ""}
                </p>
              ) : null}

              {product.variants.some((v) => v.pricePublished && v.priceAmount) ? (
                <div className="mt-2 space-y-1.5 border-t border-[#E7E8E1] pt-2">
                  {product.variants
                    .filter((v) => v.pricePublished && v.priceAmount)
                    .map((v) => (
                      <div key={v.id} className="rounded-md bg-[#F0F0E9]/65 px-2.5 py-1.5 text-[0.68rem]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate font-medium text-[#111412]">{v.displayTitle}</span>
                          <span className={v.isExpired ? "font-medium text-amber-700" : "font-medium text-emerald-700"}>
                            {v.isExpired ? "منقضی" : "فعال"}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#111412] tabular-nums">
                            {formatNumber(Number(v.priceAmount))} {v.priceUnit}
                          </span>
                          <form action={unpublishPriceAction}>
                            <input type="hidden" name="productId" value={product.id} />
                            <input type="hidden" name="variantId" value={v.id} />
                            <SubmitButton variant="outline" size="sm">
                              توقف
                            </SubmitButton>
                          </form>
                        </div>
                      </div>
                    ))}
                </div>
              ) : null}
            </div>
          ))
        ) : (
          <p className="py-6 text-center text-2xs text-[#545A56]">موردی با این فیلتر یافت نشد.</p>
        )}
      </div>
    </div>
  );
}
