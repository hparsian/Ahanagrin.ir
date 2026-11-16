"use client";

import { useState } from "react";
import { savePriceAction } from "@/app/actions/admin";
import { Checkbox, Field, Select, Textarea } from "@/components/admin/form";
import { SubmitButton } from "@/components/admin/ui";
import { UNITS } from "@/lib/constants";

export type PriceFormProductOption = {
  id: string;
  name: string;
  categoryName: string;
  variants: { id: string; sku: string; displayTitle: string }[];
};

export function AdminPriceForm({ products }: { products: PriceFormProductOption[] }) {
  const [selectedProductId, setSelectedProductId] = useState("");
  const activeProduct = products.find((p) => p.id === selectedProductId);

  return (
    <form action={savePriceAction} className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label htmlFor="productId" className="mb-1 block text-2xs font-medium text-steel-700">
          محصول <span className="text-ember-600">*</span>
        </label>
        <select
          id="productId"
          name="productId"
          required
          value={selectedProductId}
          onChange={(e) => setSelectedProductId(e.target.value)}
          className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
        >
          <option value="">انتخاب محصول…</option>
          {products.map((product) => (
            <option key={product.id} value={product.id}>
              {product.categoryName} — {product.name}
            </option>
          ))}
        </select>
      </div>

      {activeProduct && activeProduct.variants.length > 0 ? (
        <div className="sm:col-span-2">
          <label htmlFor="variantId" className="mb-1 block text-2xs font-medium text-steel-700">
            تنوع محصول (اختیاری — برای ثبت قیمت روی یک سایز مشخص)
          </label>
          <select
            id="variantId"
            name="variantId"
            defaultValue=""
            className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
          >
            <option value="">قیمت عمومی خود محصول (بدون انتخاب تنوع)</option>
            {activeProduct.variants.map((variant) => (
              <option key={variant.id} value={variant.id}>
                [{variant.sku}] {variant.displayTitle}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      <Field label="مبلغ (عدد صحیح، بدون جداکننده)" name="amount" required dir="ltr" placeholder="48500000" />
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
        defaultValue="تومان / شاخه"
      />
      <Field
        label="منبع قیمت"
        name="source"
        required
        placeholder="بازار آهن شادآباد / تأمین‌کننده / تماس تلفنی"
        hint="بدون منبع، قیمت قابل پیگیری نیست."
      />
      <Field
        label="مدت اعتبار قیمت (ساعت)"
        name="expiresHours"
        type="number"
        min={1}
        max={720}
        defaultValue={24}
        required
        dir="ltr"
        hint="پس از انقضا، نمایش قیمت خودکار متوقف و به «نیازمند استعلام» تبدیل می‌شود."
      />
      <div className="sm:col-span-2">
        <Textarea label="یادداشت (اختیاری)" name="note" rows={2} />
      </div>
      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-steel-50 p-3">
        <Checkbox
          label="انتشار فوری در سایت"
          name="published"
          hint="اگر تیک نخورد، قیمت فقط به‌صورت پیش‌نویس ثبت می‌شود."
        />
        <SubmitButton>ثبت قیمت</SubmitButton>
      </div>
    </form>
  );
}
