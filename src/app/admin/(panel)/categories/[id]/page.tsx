import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Checkbox, Field, Select, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import {
  deleteSpecFieldAction,
  saveCategoryAction,
  saveSpecFieldAction,
} from "@/app/actions/admin";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminCategoryEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("categories.manage");
  const { id } = await params;
  const flash = await searchParams;
  const isNew = id === "new";

  const category = isNew
    ? null
    : await prisma.category.findUnique({
        where: { id },
        include: {
          specFields: { orderBy: { sortOrder: "asc" } },
          parent: { select: { id: true, name: true } },
          _count: { select: { products: true } },
        },
      });
  if (!isNew && !category) notFound();

  const parents = await prisma.category.findMany({
    where: { isActive: true, ...(category ? { id: { not: category.id } } : {}) },
    orderBy: { sortOrder: "asc" },
    select: { id: true, name: true },
  });

  return (
    <>
      <AdminPageHeader
        breadcrumb={{ label: "بازگشت به گروه‌ها", href: "/admin/categories" }}
        title={isNew ? "گروه محصول جدید" : `ویرایش گروه: ${category?.name}`}
        description="توضیحات این گروه در صفحهٔ فرود گروه نمایش داده می‌شود؛ متن را برای خریدار واقعی بنویسید."
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="اطلاعات گروه">
            <form action={saveCategoryAction} className="space-y-3">
              {category ? <input type="hidden" name="id" value={category.id} /> : null}
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="نام گروه" name="name" defaultValue={category?.name} required />
                <Field label="نامک" name="slug" defaultValue={category?.slug} required dir="ltr" />
                <Field label="نام کوتاه (منو)" name="shortName" defaultValue={category?.shortName} />
                <Field label="شعار کوتاه" name="tagline" defaultValue={category?.tagline} />
                <Field label="کلید آیکون" name="iconKey" defaultValue={category?.iconKey} dir="ltr" hint="hollow | sheet | ibeam | rebar | pipe | angle-channel | galvanized ..." />
                <Field label="کلید الگوی مشخصات" name="specTemplateKey" defaultValue={category?.specTemplateKey} dir="ltr" />
                <Field label="ترتیب نمایش" name="sortOrder" type="number" defaultValue={category?.sortOrder ?? 0} dir="ltr" />
                <div>
                  <label htmlFor="parentId" className="mb-1 block text-2xs font-medium text-steel-700">
                    گروه والد
                  </label>
                  <select
                    id="parentId"
                    name="parentId"
                    defaultValue={category?.parentId ?? ""}
                    className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="">بدون والد</option>
                    {parents.map((parent) => (
                      <option key={parent.id} value={parent.id}>
                        {parent.name}
                      </option>
                    ))}
                  </select>
                </div>
                <Field label="آدرس تصویر" name="imageUrl" defaultValue={category?.imageUrl} dir="ltr" />
                <Field label="متن جایگزین تصویر" name="imageAlt" defaultValue={category?.imageAlt} />
              </div>
              <Textarea label="توضیحات گروه" name="description" defaultValue={category?.description} rows={8} required />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="عنوان سئو" name="seoTitle" defaultValue={category?.seoTitle} maxLength={120} />
                <Field label="توضیح متا" name="seoDescription" defaultValue={category?.seoDescription} maxLength={300} />
              </div>
              <div className="flex flex-wrap gap-4">
                <Checkbox label="فعال" name="isActive" defaultChecked={category?.isActive ?? true} />
                <Checkbox label="منتخب در صفحهٔ اصلی" name="featured" defaultChecked={category?.featured} />
              </div>
              <SubmitButton>ذخیرهٔ گروه</SubmitButton>
            </form>
          </Card>

          {category ? (
            <Card
              title="الگوی مشخصات فنی"
              description="این فیلدها در فرم محصول این گروه و در جدول مشخصات صفحهٔ محصول نمایش داده می‌شوند."
            >
              {category.specFields.length ? (
                <div className="space-y-2">
                  {category.specFields.map((field) => (
                    <details key={field.id} className="rounded-lg border border-steel-200 p-3">
                      <summary className="flex cursor-pointer items-center justify-between gap-2 text-xs text-ink-900">
                        <span>
                          {field.label}
                          <span className="ms-2 font-mono text-[0.6rem] text-steel-400" dir="ltr">
                            {field.key}
                          </span>
                        </span>
                        <span className="text-[0.6rem] text-steel-500">{field.type}</span>
                      </summary>
                      <form action={saveSpecFieldAction} className="mt-3 grid gap-2 sm:grid-cols-2">
                        <input type="hidden" name="id" value={field.id} />
                        <input type="hidden" name="categoryId" value={category.id} />
                        <Field label="کلید (لاتین)" name="key" defaultValue={field.key} required dir="ltr" />
                        <Field label="عنوان" name="label" defaultValue={field.label} required />
                        <Field label="واحد" name="unit" defaultValue={field.unit} />
                        <Select
                          label="نوع"
                          name="type"
                          defaultValue={field.type}
                          options={[
                            { value: "TEXT", label: "متن" },
                            { value: "NUMBER", label: "عدد" },
                            { value: "SELECT", label: "انتخابی" },
                            { value: "BOOLEAN", label: "بله/خیر" },
                          ]}
                        />
                        <Field label="گزینه‌ها (با ویرگول)" name="options" defaultValue={field.options.join("، ")} />
                        <Field label="ترتیب" name="sortOrder" type="number" defaultValue={field.sortOrder} dir="ltr" />
                        <div className="flex items-center gap-4 sm:col-span-2">
                          <Checkbox label="الزامی" name="required" defaultChecked={field.required} />
                          <Checkbox label="نمایش در کارت" name="showInCard" defaultChecked={field.showInCard} />
                        </div>
                        <div className="sm:col-span-2">
                          <SubmitButton variant="outline">ذخیرهٔ مشخصه</SubmitButton>
                        </div>
                      </form>
                      <form action={deleteSpecFieldAction} className="mt-2">
                        <input type="hidden" name="id" value={field.id} />
                        <input type="hidden" name="categoryId" value={category.id} />
                        <SubmitButton variant="danger" confirm="حذف قطعی این مشخصه؟">
                          حذف مشخصه
                        </SubmitButton>
                      </form>
                    </details>
                  ))}
                </div>
              ) : (
                <p className="rounded-lg bg-steel-50 p-3 text-2xs text-steel-500">
                  هنوز مشخصه‌ای تعریف نشده است. فیلدهای رایج مانند ضخامت، طول، استاندارد و کارخانه را اضافه کنید.
                </p>
              )}

              <form action={saveSpecFieldAction} className="mt-4 border-t border-steel-100 pt-3">
                <input type="hidden" name="categoryId" value={category.id} />
                <p className="mb-2 text-2xs font-medium text-steel-700">افزودن مشخصهٔ جدید</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <Field label="کلید (لاتین)" name="key" required dir="ltr" placeholder="thickness" />
                  <Field label="عنوان" name="label" required placeholder="ضخامت" />
                  <Field label="واحد" name="unit" placeholder="میلی‌متر" />
                  <Select
                    label="نوع"
                    name="type"
                    options={[
                      { value: "TEXT", label: "متن" },
                      { value: "NUMBER", label: "عدد" },
                      { value: "SELECT", label: "انتخابی" },
                      { value: "BOOLEAN", label: "بله/خیر" },
                    ]}
                  />
                  <Field label="گزینه‌ها (برای نوع انتخابی)" name="options" />
                  <Field label="ترتیب" name="sortOrder" type="number" defaultValue={0} dir="ltr" />
                  <div className="sm:col-span-2">
                    <SubmitButton>افزودن مشخصه</SubmitButton>
                  </div>
                </div>
              </form>
            </Card>
          ) : null}
        </div>

        <div className="space-y-4">
          {category ? (
            <Card title="وضعیت گروه">
              <dl className="space-y-2 text-2xs">
                <div className="flex justify-between">
                  <dt className="text-steel-500">تعداد محصولات</dt>
                  <dd className="text-ink-900">{formatNumber(category._count.products)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-steel-500">تعداد مشخصه‌ها</dt>
                  <dd className="text-ink-900">{formatNumber(category.specFields.length)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-steel-500">صفحهٔ عمومی</dt>
                  <dd>
                    <Link
                      href={`/products/category/${category.slug}`}
                      target="_blank"
                      className="text-ember-700 hover:underline"
                    >
                      مشاهده ↗
                    </Link>
                  </dd>
                </div>
              </dl>
            </Card>
          ) : null}
          <div className="rounded-xl border border-steel-200 bg-white p-4 text-2xs leading-6 text-steel-600">
            <p className="font-semibold text-ink-900">قاعدهٔ نمایش مشخصات</p>
            <p className="mt-1">
              فقط مشخصه‌هایی که برای این گروه تعریف شده و مقدار دارند در صفحهٔ محصول نمایش داده می‌شوند؛ بنابراین
              مشخصات نامرتبط هرگز نمایش داده نمی‌شود.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
