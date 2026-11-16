import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { toggleProductAction } from "@/app/actions/admin";
import { AVAILABILITY_LABEL, PRICE_MODE_LABEL } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; success?: string; error?: string }>;
}) {
  await requirePermission("products.manage");
  const params = await searchParams;
  const term = (params.q ?? "").trim().slice(0, 80);

  const products = await prisma.product.findMany({
    where: term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { slug: { contains: term, mode: "insensitive" } },
            { brand: { contains: term, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
    take: 200,
    select: {
      id: true,
      name: true,
      slug: true,
      isActive: true,
      featured: true,
      availability: true,
      priceMode: true,
      pricePublished: true,
      priceAmount: true,
      priceUpdatedAt: true,
      updatedAt: true,
      category: { select: { name: true } },
      _count: { select: { images: true } },
    },
  });

  return (
    <>
      <AdminPageHeader
        title="محصولات"
        description={`${formatNumber(products.length)} محصول ثبت شده است. قیمت استعلامی پیش‌فرض است؛ انتشار قیمت نیازمند زمان و منبع است.`}
        action={
          <Link href="/admin/products/new" className="rounded-lg bg-ember-600 px-3.5 py-2 text-xs font-medium text-white">
            محصول جدید
          </Link>
        }
      />
      <Flash success={params.success} error={params.error} />

      <form method="get" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={term}
          placeholder="جست‌وجو در نام، نامک یا برند"
          className="min-w-[16rem] flex-1 rounded-lg border border-steel-300 px-3 py-2 text-xs focus:border-ember-500 focus:outline-none"
        />
        <button type="submit" className="rounded-lg bg-ink-900 px-4 py-2 text-xs text-white">
          جست‌وجو
        </button>
      </form>

      {products.length ? (
        <AdminTable head={["محصول", "گروه", "موجودی", "قیمت", "تصویر", "آخرین ویرایش", "وضعیت", ""]}>
          {products.map((product) => (
            <tr key={product.id} className="hover:bg-steel-50/60">
              <td className="px-3 py-2.5">
                <Link href={`/admin/products/${product.id}`} className="font-medium text-ink-900 hover:text-ember-700">
                  {product.name}
                </Link>
                <span className="mt-0.5 block font-mono text-[0.6rem] text-steel-400" dir="ltr">
                  /products/{product.slug}
                </span>
              </td>
              <td className="px-3 py-2.5 text-steel-600">{product.category.name}</td>
              <td className="px-3 py-2.5 text-2xs text-steel-600">{AVAILABILITY_LABEL[product.availability]}</td>
              <td className="px-3 py-2.5 text-2xs">
                {product.pricePublished && product.priceAmount ? (
                  <span className="text-emerald-700">
                    {formatNumber(Number(product.priceAmount))}
                    <span className="mt-0.5 block text-[0.6rem] text-steel-400">
                      {product.priceUpdatedAt ? formatJalali(product.priceUpdatedAt) : ""}
                    </span>
                  </span>
                ) : (
                  <span className="text-steel-500">{PRICE_MODE_LABEL[product.priceMode]}</span>
                )}
              </td>
              <td className="px-3 py-2.5 text-2xs text-steel-500">{formatNumber(product._count.images)}</td>
              <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">{formatJalali(product.updatedAt)}</td>
              <td className="px-3 py-2.5">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-2xs ring-1 ring-inset ${
                    product.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-steel-100 text-steel-500 ring-steel-200"
                  }`}
                >
                  {product.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="px-3 py-2.5">
                <div className="flex items-center gap-2">
                  <Link href={`/admin/products/${product.id}`} className="text-2xs text-ember-700 hover:underline">
                    ویرایش
                  </Link>
                  <form action={toggleProductAction}>
                    <input type="hidden" name="id" value={product.id} />
                    <SubmitButton variant="outline" className="!px-2 !py-1 !text-[0.6rem]">
                      {product.isActive ? "غیرفعال" : "فعال"}
                    </SubmitButton>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="محصولی یافت نشد" body="محصول جدید اضافه کنید یا داده‌های نمونه را با seed وارد کنید." />
      )}
    </>
  );
}
