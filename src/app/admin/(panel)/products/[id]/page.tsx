import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader } from "@/components/admin/form";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import { ProductVariantsManager } from "@/components/admin/ProductVariantsManager";
import { Flash } from "@/components/admin/ui";
import { evaluateProductPublishReadiness } from "@/lib/quality";

export const dynamic = "force-dynamic";

export default async function AdminProductEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("products.manage");
  const { id } = await params;
  const flash = await searchParams;
  const isNew = id === "new";

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
    include: { specFields: { orderBy: { sortOrder: "asc" } } },
  });

  if (!isNew && !categories.length) notFound();

  const product = isNew
    ? null
    : await prisma.product.findUnique({
        where: { id },
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          variants: { orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }] },
        },
      });
  if (!isNew && !product) notFound();

  const values: ProductFormValues | undefined =
    product && !isNew
      ? {
          id: product.id,
          name: product.name,
          slug: product.slug,
          categoryId: product.categoryId,
          brand: product.brand,
          manufacturer: product.manufacturer,
          description: product.description,
          application: product.application,
          standard: product.standard,
          dimensions: product.dimensions,
          thicknessMm: product.thicknessMm?.toString(),
          lengthMm: product.lengthMm?.toString(),
          widthMm: product.widthMm?.toString(),
          unitWeightKg: product.unitWeightKg?.toString(),
          unitOfSale: product.unitOfSale,
          availability: product.availability,
          priceMode: product.priceMode,
          priceAmount: product.priceAmount?.toString(),
          priceUnit: product.priceUnit,
          priceSource: product.priceSource,
          pricePublished: product.pricePublished,
          seoTitle: product.seoTitle,
          seoDescription: product.seoDescription,
          featured: product.featured,
          isActive: product.isActive,
          sortOrder: product.sortOrder,
          tags: product.tags,
          specs: (product.specs ?? {}) as Record<string, string>,
          imageUrl: product.images[0]?.url ?? null,
          imageAlt: product.images[0]?.alt ?? null,
        }
      : undefined;

  if (!categories.length) {
    return (
      <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-900">
        برای افزودن محصول، ابتدا یک گروه محصول بسازید.
      </div>
    );
  }

  const readiness =
    product && !isNew
      ? evaluateProductPublishReadiness({
          name: product.name,
          slug: product.slug,
          categoryId: product.categoryId,
          description: product.description,
          isActive: product.isActive,
          dimensions: product.dimensions,
          thicknessMm: product.thicknessMm?.toString(),
          lengthMm: product.lengthMm?.toString(),
          standard: product.standard,
          unitWeightKg: product.unitWeightKg?.toString(),
          specs: (product.specs ?? {}) as Record<string, string>,
          variantsCount: product.variants.filter((v) => v.isActive).length,
          priceMode: product.priceMode,
          pricePublished: product.pricePublished,
          priceAmount: product.priceAmount?.toString(),
          priceSource: product.priceSource,
        })
      : null;

  const activeCategory = product
    ? categories.find((c) => c.id === product.categoryId) ?? categories[0]
    : categories[0];

  return (
    <>
      <AdminPageHeader
        breadcrumb={{ label: "بازگشت به فهرست محصولات", href: "/admin/products" }}
        title={isNew ? "محصول جدید" : `ویرایش: ${product?.name}`}
        description="مشخصات فنی را دقیق ثبت کنید؛ فقط فیلدهای گروه انتخاب‌شده در صفحهٔ محصول نمایش داده می‌شود."
      />
      <Flash success={flash.success} error={flash.error} />

      {readiness ? (
        <div
          className={`mb-4 rounded-xl border p-4 text-2xs leading-6 ${
            !readiness.ready
              ? "border-red-200 bg-red-50 text-red-900"
              : readiness.warnings.length
                ? "border-amber-200 bg-amber-50 text-amber-900"
                : "border-emerald-200 bg-emerald-50 text-emerald-900"
          }`}
        >
          <p className="font-semibold">
            {!readiness.ready
              ? "کنترل کیفیت (بخش ۱۰.۴): دارای نقص مسدودکنندهٔ انتشار"
              : readiness.warnings.length
                ? "کنترل کیفیت (بخش ۱۰.۴): قابل انتشار همراه با هشدارهای تکمیلی"
                : "کنترل کیفیت (بخش ۱۰.۴): اطلاعات فنی محصول کامل و آمادهٔ انتشار است."}
          </p>
          {readiness.errors.length ? (
            <ul className="mt-1 list-disc ps-5">
              {readiness.errors.map((err) => (
                <li key={err}>{err}</li>
              ))}
            </ul>
          ) : null}
          {readiness.warnings.length ? (
            <ul className="mt-1 list-disc ps-5">
              {readiness.warnings.map((warn) => (
                <li key={warn}>{warn}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <ProductForm
        categories={categories.map((category) => ({
          id: category.id,
          name: category.name,
          specFields: category.specFields.map((field) => ({
            key: field.key,
            label: field.label,
            unit: field.unit,
            type: field.type,
            options: field.options,
            placeholder: field.placeholder,
            helpText: field.helpText,
          })),
        }))}
        product={values}
      />

      {product && !isNew ? (
        <ProductVariantsManager
          productId={product.id}
          productName={product.name}
          defaultUnitOfSale={product.unitOfSale}
          specFields={activeCategory.specFields.map((field) => ({
            key: field.key,
            label: field.label,
            unit: field.unit,
            type: field.type,
            options: field.options,
            placeholder: field.placeholder,
          }))}
          variants={product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            displayTitle: v.displayTitle,
            manufacturer: v.manufacturer,
            standard: v.standard,
            dimensions: v.dimensions,
            thicknessMm: v.thicknessMm?.toString() ?? null,
            lengthMm: v.lengthMm?.toString() ?? null,
            widthMm: v.widthMm?.toString() ?? null,
            unitWeightKg: v.unitWeightKg?.toString() ?? null,
            unitOfSale: v.unitOfSale,
            availability: v.availability,
            priceMode: v.priceMode,
            pricePublished: v.pricePublished,
            priceAmount: v.priceAmount?.toString() ?? null,
            priceUnit: v.priceUnit,
            isDefault: v.isDefault,
            isActive: v.isActive,
            sortOrder: v.sortOrder,
            specs: (v.specs ?? {}) as Record<string, string>,
          }))}
        />
      ) : null}
    </>
  );
}
