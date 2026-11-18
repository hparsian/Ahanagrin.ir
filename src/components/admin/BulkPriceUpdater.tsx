"use client";

import { useMemo, useState } from "react";
import { CheckSquare, Layers, Search, Square } from "lucide-react";
import { bulkUpdatePricesAction } from "@/app/actions/admin";
import { Checkbox, Field, Select, Textarea } from "@/components/admin/form";
import { SubmitButton } from "@/components/admin/ui";
import { UNITS } from "@/lib/constants";
import type { PriceFormProductOption } from "@/components/admin/AdminPriceForm";
import { formatNumber } from "@/lib/format";

type SelectableTarget = {
  key: string;
  productId: string;
  variantId?: string;
  label: string;
  sublabel: string;
  categoryName: string;
};

export function BulkPriceUpdater({ products }: { products: PriceFormProductOption[] }) {
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);

  const categories = useMemo(() => {
    const names = new Set<string>();
    for (const p of products) names.add(p.categoryName);
    return Array.from(names);
  }, [products]);

  const allTargets = useMemo<SelectableTarget[]>(() => {
    const list: SelectableTarget[] = [];
    for (const product of products) {
      if (product.variants.length > 0) {
        for (const variant of product.variants) {
          list.push({
            key: `${product.id}::${variant.id}`,
            productId: product.id,
            variantId: variant.id,
            label: `${product.name} — ${variant.displayTitle}`,
            sublabel: `SKU: ${variant.sku}`,
            categoryName: product.categoryName,
          });
        }
      } else {
        list.push({
          key: `${product.id}::`,
          productId: product.id,
          label: product.name,
          sublabel: "محصول پایه",
          categoryName: product.categoryName,
        });
      }
    }
    return list;
  }, [products]);

  const filteredTargets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allTargets.filter((item) => {
      if (categoryFilter !== "ALL" && item.categoryName !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.sublabel.toLowerCase().includes(q) ||
        item.categoryName.toLowerCase().includes(q)
      );
    });
  }, [allTargets, categoryFilter, query]);

  const selectedSet = useMemo(() => new Set(selectedKeys), [selectedKeys]);

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const selectVisible = () => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      for (const item of filteredTargets) next.add(item.key);
      return Array.from(next);
    });
  };

  const clearSelection = () => setSelectedKeys([]);

  const selectedPayload = useMemo(
    () =>
      selectedKeys.map((key) => {
        const [productId, variantId] = key.split("::");
        return variantId ? { productId, variantId } : { productId };
      }),
    [selectedKeys],
  );

  return (
    <form action={bulkUpdatePricesAction} className="space-y-4">
      <input type="hidden" name="targetsJson" value={JSON.stringify(selectedPayload)} />

      <div className="rounded-md border border-[#CFD2C8] bg-[#F0F0E9]/60 p-3">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#111412]">
            <Layers className="h-4 w-4 text-[#24382F]" aria-hidden="true" />
            <span>انتخاب اقلام هدف ({formatNumber(selectedKeys.length)} مورد انتخاب‌شده)</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={selectVisible}
              className="inline-flex items-center gap-1 rounded border border-[#CFD2C8] bg-white px-2.5 py-1 text-[0.7rem] font-medium text-[#111412] transition-colors hover:border-[#24382F]"
            >
              <CheckSquare className="h-3.5 w-3.5 text-[#24382F]" aria-hidden="true" />
              انتخاب همهٔ موارد فیلترشده ({formatNumber(filteredTargets.length)})
            </button>
            {selectedKeys.length > 0 ? (
              <button
                type="button"
                onClick={clearSelection}
                className="inline-flex items-center gap-1 rounded border border-[#CFD2C8] bg-white px-2.5 py-1 text-[0.7rem] font-medium text-[#545A56] transition-colors hover:text-[#111412]"
              >
                <Square className="h-3.5 w-3.5" aria-hidden="true" />
                پاک کردن انتخاب‌ها
              </button>
            ) : null}
          </div>
        </div>

        <div className="mb-2.5 grid gap-2 sm:grid-cols-2">
          <div className="relative">
            <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-[#545A56]" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="فیلتر نام محصول، سایز یا SKU..."
              className="w-full rounded-md border border-[#CFD2C8] bg-white py-1.5 pe-3 ps-8 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full rounded-md border border-[#CFD2C8] bg-white px-3 py-1.5 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
          >
            <option value="ALL">همهٔ دسته‌بندی‌ها ({formatNumber(allTargets.length)})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="max-h-56 space-y-1 overflow-y-auto rounded-md border border-[#CFD2C8] bg-white p-2">
          {filteredTargets.length === 0 ? (
            <p className="py-4 text-center text-2xs text-[#545A56]">موردی با این فیلتر یافت نشد.</p>
          ) : (
            filteredTargets.map((item) => {
              const checked = selectedSet.has(item.key);
              return (
                <label
                  key={item.key}
                  className={`flex cursor-pointer items-center justify-between gap-2 rounded px-2.5 py-1.5 text-xs transition-colors ${
                    checked ? "bg-[#24382F]/10 text-[#111412]" : "hover:bg-[#E7E8E1]/60"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleKey(item.key)}
                      className="h-3.5 w-3.5 rounded border-[#858B87] text-[#24382F] focus:ring-[#24382F]"
                    />
                    <span className="truncate font-medium">{item.label}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[0.65rem] text-[#545A56]" dir="ltr">
                    {item.sublabel}
                  </span>
                </label>
              );
            })
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="مبلغ یکسان (عدد صحیح، بدون جداکننده)" name="amount" required dir="ltr" placeholder="48500000" />
        <Select
          label="واحد قیمت"
          name="unit"
          options={[
            ...UNITS.map((unit) => ({ value: unit, label: unit })),
            { value: "تومان / کیلوگرم", label: "تومان / کیلوگرم" },
            { value: "تومان / شاخه", label: "تومان / شاخه" },
            { value: "تومان / برگ", label: "تومان / برگ" },
            { value: "تومان / تن", label: "تومان / تن" },
          ]}
          defaultValue="تومان / کیلوگرم"
        />
        <Field
          label="منبع قیمت"
          name="source"
          required
          placeholder="بازار آهن شادآباد / اعلام روز کارخانه"
          hint="برای همهٔ اقلام انتخاب‌شده ثبت می‌شود."
        />
        <Field
          label="مدت اعتبار (ساعت)"
          name="expiresHours"
          type="number"
          min={1}
          max={720}
          defaultValue={24}
          required
          dir="ltr"
        />
        <div className="sm:col-span-2">
          <Textarea label="یادداشت گروهی (اختیاری)" name="note" rows={2} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#CFD2C8] bg-[#F0F0E9] p-3">
        <Checkbox
          label="انتشار فوری در سایت"
          name="published"
          defaultChecked
          hint="در صورت غیرفعال بودن، قیمت‌ها فقط به‌صورت پیش‌نویس در تاریخچه ثبت می‌شوند."
        />
        <SubmitButton>
          ثبت گروهی ({formatNumber(selectedKeys.length)} قلم)
        </SubmitButton>
      </div>
    </form>
  );
}
