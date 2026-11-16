"use client";

import { useState } from "react";
import { deleteVariantAction, saveVariantAction } from "@/app/actions/admin";
import { Card, Checkbox, Field, Select } from "@/components/admin/form";
import { SubmitButton } from "@/components/admin/ui";
import { AVAILABILITY_LABEL } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

export type AdminVariantSpecField = {
  key: string;
  label: string;
  unit: string | null;
  type: string;
  options: string[];
  placeholder: string | null;
};

export type AdminVariantRow = {
  id: string;
  sku: string;
  displayTitle: string;
  manufacturer: string | null;
  standard: string | null;
  dimensions: string | null;
  thicknessMm: string | null;
  lengthMm: string | null;
  widthMm: string | null;
  unitWeightKg: string | null;
  unitOfSale: string;
  availability: "IN_STOCK" | "ORDER_ONLY" | "OUT_OF_STOCK" | "UNKNOWN";
  priceMode: string;
  pricePublished: boolean;
  priceAmount: string | null;
  priceUnit: string | null;
  isDefault: boolean;
  isActive: boolean;
  sortOrder: number;
  specs: Record<string, string>;
};

export function ProductVariantsManager({
  productId,
  productName,
  defaultUnitOfSale,
  specFields,
  variants,
}: {
  productId: string;
  productName: string;
  defaultUnitOfSale: string;
  specFields: AdminVariantSpecField[];
  variants: AdminVariantRow[];
}) {
  const [editing, setEditing] = useState<AdminVariantRow | null>(null);

  return (
    <div className="mt-6 space-y-4">
      <Card
        title={`تنوع‌ها و سایزهای محصول (${formatNumber(variants.length)})`}
        description="هر تنوع (Variant) می‌تواند ضخامت، طول، کارخانه، وزن واحد و قیمت اختصاصی خودش را داشته باشد."
      >
        {variants.length ? (
          <div className="mb-5 space-y-2">
            {variants.map((variant) => (
              <div
                key={variant.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-steel-200 bg-steel-50/40 px-3.5 py-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-2xs font-semibold text-ink-900" dir="ltr">
                      {variant.sku}
                    </span>
                    <span className="text-xs font-semibold text-ink-950">{variant.displayTitle}</span>
                    {variant.isDefault ? (
                      <span className="rounded bg-ember-100 px-1.5 py-0.5 text-[0.65rem] font-medium text-ember-900">
                        پیش‌فرض
                      </span>
                    ) : null}
                    {!variant.isActive ? (
                      <span className="rounded bg-steel-200 px-1.5 py-0.5 text-[0.65rem] text-steel-600">
                        غیرفعال
                      </span>
                    ) : null}
                  </div>
                  <p className="mt-1 text-2xs text-steel-500">
                    {[
                      variant.dimensions,
                      variant.thicknessMm ? `ضخامت ${variant.thicknessMm} mm` : null,
                      variant.unitWeightKg ? `وزن ${variant.unitWeightKg} kg/${variant.unitOfSale}` : null,
                      variant.manufacturer ? `کارخانه ${variant.manufacturer}` : null,
                      AVAILABILITY_LABEL[variant.availability],
                      variant.pricePublished && variant.priceAmount
                        ? `${formatNumber(Number(variant.priceAmount))} ${variant.priceUnit ?? ""}`
                        : "استعلامی",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(variant)}
                    className="rounded-lg border border-steel-300 bg-white px-2.5 py-1.5 text-2xs font-medium text-ink-900 hover:border-ink-700"
                  >
                    ویرایش
                  </button>
                  <form action={deleteVariantAction}>
                    <input type="hidden" name="id" value={variant.id} />
                    <input type="hidden" name="productId" value={productId} />
                    <SubmitButton variant="outline" className="!px-2.5 !py-1.5 !text-2xs text-red-700">
                      حذف
                    </SubmitButton>
                  </form>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="mb-4 rounded-xl border border-dashed border-steel-300 p-4 text-xs text-steel-500">
            هنوز تنوعی برای «{productName}» تعریف نشده است. از فرم زیر یک تنوع با کد SKU بسازید.
          </p>
        )}

        <div className="rounded-xl border border-steel-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-ink-950">
              {editing ? `ویرایش تنوع: ${editing.sku}` : "افزودن تنوع جدید"}
            </h3>
            {editing ? (
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="text-2xs text-ember-700 underline"
              >
                انصراف و افزودن مورد جدید
              </button>
            ) : null}
          </div>

          <form key={editing?.id ?? "new-variant"} action={saveVariantAction} className="grid gap-3 sm:grid-cols-3">
            <input type="hidden" name="productId" value={productId} />
            {editing ? <input type="hidden" name="id" value={editing.id} /> : null}

            <Field
              label="کد تنوع (SKU)"
              name="sku"
              defaultValue={editing?.sku}
              required
              dir="ltr"
              placeholder="AG-VAR-40X40-2"
            />
            <Field
              label="عنوان نمایشی (اختیاری)"
              name="displayTitle"
              defaultValue={editing?.displayTitle}
              placeholder="در صورت خالی ماندن خودکار ساخته می‌شود"
            />
            <Field
              label="ابعاد"
              name="dimensions"
              defaultValue={editing?.dimensions}
              placeholder="40×40 میلی‌متر"
            />
            <Field
              label="ضخامت (mm)"
              name="thicknessMm"
              type="number"
              step="0.01"
              defaultValue={editing?.thicknessMm}
              dir="ltr"
            />
            <Field
              label="طول (mm)"
              name="lengthMm"
              type="number"
              step="0.01"
              defaultValue={editing?.lengthMm}
              dir="ltr"
            />
            <Field
              label="عرض (mm)"
              name="widthMm"
              type="number"
              step="0.01"
              defaultValue={editing?.widthMm}
              dir="ltr"
            />
            <Field
              label="وزن واحد (kg)"
              name="unitWeightKg"
              type="number"
              step="0.001"
              defaultValue={editing?.unitWeightKg}
              dir="ltr"
            />
            <Field
              label="واحد فروش"
              name="unitOfSale"
              defaultValue={editing?.unitOfSale ?? defaultUnitOfSale}
              required
            />
            <Field
              label="کارخانه / تولیدکننده"
              name="manufacturer"
              defaultValue={editing?.manufacturer}
            />
            <Field
              label="استاندارد"
              name="standard"
              defaultValue={editing?.standard}
              dir="ltr"
            />
            <Select
              label="موجودی"
              name="availability"
              defaultValue={editing?.availability ?? "UNKNOWN"}
              options={[
                { value: "UNKNOWN", label: "استعلامی (پیش‌فرض)" },
                { value: "IN_STOCK", label: "موجود در انبار" },
                { value: "ORDER_ONLY", label: "سفارشی / تأمین از بازار" },
                { value: "OUT_OF_STOCK", label: "ناموجود" },
              ]}
            />
            <Field
              label="ترتیب"
              name="sortOrder"
              type="number"
              defaultValue={editing?.sortOrder ?? variants.length + 1}
              dir="ltr"
            />

            {specFields.length ? (
              <div className="sm:col-span-3 border-t border-steel-100 pt-3">
                <p className="mb-2 text-2xs font-medium text-steel-700">مقادیر جدول مشخصات فنی این تنوع</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {specFields.map((field) => (
                    <div key={field.key}>
                      <label htmlFor={`vspec_${field.key}`} className="mb-1 block text-2xs text-steel-700">
                        {field.label}
                        {field.unit ? <span className="text-steel-400"> ({field.unit})</span> : null}
                      </label>
                      {field.type === "SELECT" && field.options.length ? (
                        <select
                          id={`vspec_${field.key}`}
                          name={`vspec_${field.key}`}
                          defaultValue={editing?.specs?.[field.key] ?? ""}
                          className="w-full rounded-lg border border-steel-300 bg-white px-2.5 py-1.5 text-xs"
                        >
                          <option value="">انتخاب کنید</option>
                          {field.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`vspec_${field.key}`}
                          name={`vspec_${field.key}`}
                          defaultValue={editing?.specs?.[field.key] ?? ""}
                          placeholder={field.placeholder ?? undefined}
                          className="w-full rounded-lg border border-steel-300 bg-white px-2.5 py-1.5 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="sm:col-span-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-steel-50 p-3">
              <div className="flex flex-wrap gap-4">
                <Checkbox label="تنوع پیش‌فرض محصول" name="isDefault" defaultChecked={editing?.isDefault ?? variants.length === 0} />
                <Checkbox label="فعال در سایت" name="isActive" defaultChecked={editing?.isActive ?? true} />
              </div>
              <SubmitButton>{editing ? "ذخیرهٔ تغییرات تنوع" : "ثبت تنوع"}</SubmitButton>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );
}
