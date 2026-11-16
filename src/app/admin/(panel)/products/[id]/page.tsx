import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader } from "@/components/admin/form";
import { ProductForm, type ProductFormValues } from "@/components/admin/ProductForm";
import { Flash } from "@/components/admin/ui";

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
    : await prisma.product.findUnique({ where: { id }, include: { images: { orderBy: { sortOrder: "asc" }, take: 1 } } });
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

  return (
    <>
      <AdminPageHeader
        breadcrumb={{ label: "بازگشت به فهرست محصولات", href: "/admin/products" }}
        title={isNew ? "محصول جدید" : `ویرایش: ${product?.name}`}
        description="مشخصات فنی را دقیق ثبت کنید؛ فقط فیلدهای گروه انتخاب‌شده در صفحهٔ محصول نمایش داده می‌شود."
      />
      <Flash success={flash.success} error={flash.error} />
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
    </>
  );
}
