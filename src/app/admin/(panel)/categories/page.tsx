import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card, Checkbox, EmptyState, Field, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveCategoryAction } from "@/app/actions/admin";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("categories.manage");
  const flash = await searchParams;

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      _count: { select: { products: true, specFields: true } },
      parent: { select: { name: true } },
    },
  });

  return (
    <>
      <AdminPageHeader
        title="گروه‌ها و مشخصات محصول"
        description="برای هر گروه، الگوی مشخصات فنی تعریف کنید تا فقط همان فیلدها در صفحهٔ محصول نمایش داده شوند."
        action={
          <Link
            href="/admin/categories/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#24382F] px-3.5 py-2 text-xs font-semibold text-[#F0F0E9] hover:bg-[#111412]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>گروه جدید</span>
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      {categories.length ? (
        <AdminTable head={["گروه", "نامک", "زیرگروه والد", "محصولات", "مشخصه‌ها", "وضعیت", ""]}>
          {categories.map((category) => (
            <tr key={category.id} className="hover:bg-[#F0F0E9]/50">
              <td className="px-3.5 py-2.5">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="font-semibold text-[#111412] hover:text-[#24382F] hover:underline"
                >
                  {category.name}
                </Link>
                {category.featured ? <span className="ms-2 text-[0.65rem] font-medium text-[#3A5A3E]">· منتخب</span> : null}
              </td>
              <td className="px-3.5 py-2.5 font-mono text-2xs text-[#545A56]" dir="ltr">
                {category.slug}
              </td>
              <td className="px-3.5 py-2.5 text-[#545A56]">{category.parent?.name ?? "—"}</td>
              <td className="px-3.5 py-2.5 text-[#111412] tabular-nums">{formatNumber(category._count.products)}</td>
              <td className="px-3.5 py-2.5 text-[#111412] tabular-nums">{formatNumber(category._count.specFields)}</td>
              <td className="px-3.5 py-2.5 text-2xs">
                <span className={category.isActive ? "font-semibold text-emerald-700" : "text-[#858B87]"}>
                  {category.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="px-3.5 py-2.5">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                >
                  ویرایش
                </Link>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="گروهی ثبت نشده است" body="اولین گروه محصول را بسازید تا بتوانید محصول اضافه کنید." />
      )}

      <div className="mt-6">
        <Card title="افزودن سریع گروه">
          <form action={saveCategoryAction} className="grid gap-3 sm:grid-cols-2">
            <Field label="نام گروه" name="name" required />
            <Field label="نامک" name="slug" required dir="ltr" placeholder="profiles" />
            <div className="sm:col-span-2">
              <Textarea
                label="توضیحات"
                name="description"
                rows={3}
                required
                hint="حداقل ۲۰ کاراکتر؛ در صفحهٔ گروه نمایش داده می‌شود."
              />
            </div>
            <Field label="ترتیب نمایش" name="sortOrder" type="number" defaultValue={0} dir="ltr" />
            <div className="flex items-end">
              <Checkbox label="نمایش در گروه‌های منتخب" name="featured" />
            </div>
            <input type="hidden" name="isActive" value="on" />
            <div className="sm:col-span-2">
              <SubmitButton>ایجاد گروه</SubmitButton>
            </div>
          </form>
        </Card>
      </div>
    </>
  );
}
