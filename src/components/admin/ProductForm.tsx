"use client";

import { useState } from "react";
import Link from "next/link";
import { saveProductAction } from "@/app/actions/admin";
import { SubmitButton } from "@/components/admin/ui";
import { Card, Checkbox, Field, Select, Textarea } from "@/components/admin/form";

type SpecField = {
  key: string;
  label: string;
  unit: string | null;
  type: string;
  options: string[];
  placeholder: string | null;
  helpText: string | null;
};

type CategoryOption = { id: string; name: string; specFields: SpecField[] };

export type ProductFormValues = {
  id?: string;
  name?: string;
  slug?: string;
  categoryId?: string;
  brand?: string | null;
  manufacturer?: string | null;
  description?: string;
  application?: string | null;
  standard?: string | null;
  dimensions?: string | null;
  thicknessMm?: string | null;
  lengthMm?: string | null;
  widthMm?: string | null;
  unitWeightKg?: string | null;
  unitOfSale?: string;
  availability?: string;
  priceMode?: string;
  priceAmount?: string | null;
  priceUnit?: string | null;
  priceSource?: string | null;
  priceExpiresHours?: number | null;
  pricePublished?: boolean;
  seoTitle?: string | null;
  seoDescription?: string | null;
  featured?: boolean;
  isActive?: boolean;
  sortOrder?: number;
  tags?: string[];
  specs?: Record<string, string>;
  imageUrl?: string | null;
  imageAlt?: string | null;
};

export function ProductForm({
  categories,
  product = {},
}: {
  categories: CategoryOption[];
  product?: ProductFormValues;
}) {
  const [categoryId, setCategoryId] = useState(product.categoryId ?? categories[0]?.id ?? "");
  const [priceMode, setPriceMode] = useState(product.priceMode ?? "QUOTE");
  const activeCategory = categories.find((category) => category.id === categoryId);

  return (
    <form action={saveProductAction} className="space-y-4">
      {product.id ? <input type="hidden" name="id" value={product.id} /> : null}

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="اطلاعات اصلی">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="نام محصول" name="name" defaultValue={product.name} required />
              <Field
                label="نامک (slug)"
                name="slug"
                defaultValue={product.slug}
                required
                dir="ltr"
                hint="در آدرس صفحه استفاده می‌شود؛ حروف فارسی، عدد و خط تیره."
              />
              <div>
                <label htmlFor="categoryId" className="mb-1 block text-2xs font-medium text-steel-700">
                  گروه محصول <span className="text-ember-600">*</span>
                </label>
                <select
                  id="categoryId"
                  name="categoryId"
                  value={categoryId}
                  onChange={(event) => setCategoryId(event.target.value)}
                  className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
                >
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <Field label="واحد فروش" name="unitOfSale" defaultValue={product.unitOfSale ?? "شاخه"} required />
              <Field label="برند" name="brand" defaultValue={product.brand} />
              <Field label="کارخانه / تولیدکننده" name="manufacturer" defaultValue={product.manufacturer} />
              <Field label="استاندارد" name="standard" defaultValue={product.standard} dir="ltr" placeholder="ASTM A500 / EN 10219" />
              <Field label="ابعاد (متن نمایشی)" name="dimensions" defaultValue={product.dimensions} placeholder="40×40 میلی‌متر" />
            </div>
          </Card>

          <Card title="مشخصات فنی" description="فقط فیلدهای تعریف‌شده برای گروه انتخاب‌شده نمایش داده می‌شوند.">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="ضخامت (mm)" name="thicknessMm" type="number" step="0.01" defaultValue={product.thicknessMm} dir="ltr" />
              <Field label="طول (mm)" name="lengthMm" type="number" step="0.01" defaultValue={product.lengthMm} dir="ltr" />
              <Field label="عرض (mm)" name="widthMm" type="number" step="0.01" defaultValue={product.widthMm} dir="ltr" />
              <Field
                label="وزن نظری هر واحد (kg)"
                name="unitWeightKg"
                type="number"
                step="0.001"
                defaultValue={product.unitWeightKg}
                dir="ltr"
              />
            </div>

            <div className="mt-4 border-t border-steel-100 pt-3">
              <p className="mb-2 text-2xs font-medium text-steel-700">
                مشخصات اختصاصی گروه: {activeCategory?.name ?? "—"}
              </p>
              {activeCategory?.specFields.length ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeCategory.specFields.map((field) => (
                    <div key={`${categoryId}-${field.key}`}>
                      <label htmlFor={`spec_${field.key}`} className="mb-1 block text-2xs font-medium text-steel-700">
                        {field.label}
                        {field.unit ? <span className="text-steel-400"> ({field.unit})</span> : null}
                      </label>
                      {field.type === "SELECT" && field.options.length ? (
                        <select
                          id={`spec_${field.key}`}
                          name={`spec_${field.key}`}
                          defaultValue={product.specs?.[field.key] ?? ""}
                          className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
                        >
                          <option value="">انتخاب کنید</option>
                          {field.options.map((option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          id={`spec_${field.key}`}
                          name={`spec_${field.key}`}
                          defaultValue={product.specs?.[field.key] ?? ""}
                          placeholder={field.placeholder ?? undefined}
                          className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
                        />
                      )}
                      {field.helpText ? <p className="mt-1 text-[0.65rem] text-steel-400">{field.helpText}</p> : null}
                    </div>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-steel-50 p-3 text-2xs text-steel-500">
                  برای این گروه مشخصه‌ای تعریف نشده است. در بخش{" "}
                  <Link href="/admin/categories" className="text-ember-700 underline">
                    گروه‌ها و مشخصات
                  </Link>{" "}
                  می‌توانید فیلد اضافه کنید.
                </p>
              )}
            </div>
          </Card>

          <Card title="توضیحات">
            <div className="space-y-3">
              <Textarea
                label="توضیحات محصول"
                name="description"
                defaultValue={product.description}
                rows={7}
                required
                hint="متن ساده یا Markdown سبک: ## عنوان، - لیست، **پررنگ**."
              />
              <Textarea label="کاربردها (اختیاری)" name="application" defaultValue={product.application} rows={4} />
            </div>
          </Card>

          <Card title="سئو">
            <div className="space-y-3">
              <Field label="عنوان سئو" name="seoTitle" defaultValue={product.seoTitle} maxLength={120} />
              <Textarea label="توضیح متا" name="seoDescription" defaultValue={product.seoDescription} rows={2} />
              <Field
                label="برچسب‌ها"
                name="tags"
                defaultValue={product.tags?.join("، ")}
                hint="با ویرگول جدا کنید."
              />
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="انتشار و موجودی">
            <div className="space-y-3">
              <Select
                label="وضعیت موجودی"
                name="availability"
                defaultValue={product.availability ?? "UNKNOWN"}
                options={[
                  { value: "IN_STOCK", label: "موجود در انبار" },
                  { value: "ORDER_ONLY", label: "سفارشی / تأمین از بازار" },
                  { value: "OUT_OF_STOCK", label: "ناموجود" },
                  { value: "UNKNOWN", label: "استعلامی (پیش‌فرض)" },
                ]}
                hint="بدون اطمینان از موجودی، گزینهٔ استعلامی را نگه دارید."
              />
              <Field label="ترتیب نمایش" name="sortOrder" type="number" defaultValue={product.sortOrder ?? 0} dir="ltr" />
              <Checkbox label="نمایش در محصولات منتخب" name="featured" defaultChecked={product.featured} />
              <Checkbox label="فعال (نمایش در سایت)" name="isActive" defaultChecked={product.isActive ?? true} />
              <p className="rounded-lg bg-steel-50 px-3 py-2 text-[0.65rem] leading-5 text-steel-600">
                محصول فعال باید حداقل یک مشخصهٔ فنی یا تنوع و توضیحات کامل داشته باشد؛ در غیر این‌صورت سیستم از انتشار آن جلوگیری می‌کند.
              </p>
            </div>
          </Card>

          <Card title="قیمت">
            <div className="space-y-3">
              <div>
                <label htmlFor="priceMode" className="mb-1 block text-2xs font-medium text-steel-700">
                  شیوهٔ قیمت‌گذاری
                </label>
                <select
                  id="priceMode"
                  name="priceMode"
                  value={priceMode}
                  onChange={(event) => setPriceMode(event.target.value)}
                  className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="QUOTE">استعلامی (پیش‌فرض)</option>
                  <option value="FIXED">قیمت روز منتشرشده</option>
                </select>
              </div>
              {priceMode === "FIXED" ? (
                <>
                  <Field label="مبلغ قیمت (عدد صحیح)" name="priceAmount" defaultValue={product.priceAmount} dir="ltr" />
                  <Field label="واحد قیمت" name="priceUnit" defaultValue={product.priceUnit} placeholder="تومان / کیلوگرم" />
                  <Field label="منبع قیمت" name="priceSource" defaultValue={product.priceSource} placeholder="بازار آهن شادآباد — تماس تلفنی" />
                  <Field
                    label="مدت اعتبار قیمت (ساعت)"
                    name="priceExpiresHours"
                    type="number"
                    min={1}
                    max={720}
                    defaultValue={product.priceExpiresHours ?? 24}
                    dir="ltr"
                    hint="پس از پایان این زمان، قیمت به‌طور خودکار به استعلامی برمی‌گردد."
                  />
                  <Checkbox
                    label="انتشار قیمت در سایت"
                    name="pricePublished"
                    defaultChecked={product.pricePublished}
                    hint="قیمت منتشرشده با تاریخ به‌روزرسانی و انقضا نمایش داده می‌شود."
                  />
                </>
              ) : (
                <p className="rounded-lg bg-steel-50 p-3 text-2xs leading-6 text-steel-500">
                  در حالت استعلامی هیچ عددی نمایش داده نمی‌شود و دکمهٔ «جهت استعلام قیمت تماس بگیرید» نشان داده
                  می‌شود. برای ثبت تاریخچهٔ قیمت، از بخش{" "}
                  <Link href="/admin/prices" className="text-ember-700 underline">
                    قیمت‌ها
                  </Link>{" "}
                  استفاده کنید.
                </p>
              )}
            </div>
          </Card>

          <Card title="تصویر شاخص">
            <div className="space-y-3">
              <Field label="آدرس تصویر" name="imageUrl" defaultValue={product.imageUrl} dir="ltr" placeholder="/media/..." />
              <Field label="متن جایگزین تصویر" name="imageAlt" defaultValue={product.imageAlt} />
              <p className="text-[0.65rem] leading-5 text-steel-400">
                فایل را ابتدا در بخش{" "}
                <Link href="/admin/media" className="text-ember-700 underline">
                  رسانه
                </Link>{" "}
                بارگذاری کنید و آدرس آن را اینجا وارد کنید. بدون تصویر، نقشهٔ شماتیک مقطع نمایش داده می‌شود.
              </p>
            </div>
          </Card>

          <div className="sticky bottom-3 rounded-xl border border-steel-200 bg-white p-3 shadow-card">
            <SubmitButton className="w-full py-2.5">ذخیرهٔ محصول</SubmitButton>
            <p className="mt-2 text-center text-[0.6rem] text-steel-400">تغییرات در گزارش رویدادها ثبت می‌شود.</p>
          </div>
        </div>
      </div>
    </form>
  );
}
