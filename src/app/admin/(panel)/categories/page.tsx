import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveCategoryAction } from "@/app/actions/admin";
import { formatNumber } from "@/lib/format";
import { Field, Select, Textarea, Checkbox } from "@/components/admin/form";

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
          <Link href="/admin/categories/new" className="rounded-lg bg-ember-600 px-3.5 py-2 text-xs font-medium text-white">
            گروه جدید
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      {categories.length ? (
        <AdminTable head={["گروه", "نامک", "زیرگروه والد", "محصولات", "مشخصه‌ها", "وضعیت", ""]}>
          {categories.map((category) => (
            <tr key={category.id} className="hover:bg-steel-50/60">
              <td className="px-3 py-2.5">
                <Link href={`/admin/categories/${category.id}`} className="font-medium text-ink-900 hover:text-ember-700">
                  {category.name}
                </Link>
                {category.featured ? <span className="ms-2 text-[0.6rem] text-ember-700">منتخب</span> : null}
              </td>
              <td className="px-3 py-2.5 font-mono text-2xs text-steel-500" dir="ltr">
                {category.slug}
              </td>
              <td className="px-3 py-2.5 text-steel-600">{category.parent?.name ?? "—"}</td>
              <td className="px-3 py-2.5 text-steel-600">{formatNumber(category._count.products)}</td>
              <td className="px-3 py-2.5 text-steel-600">{formatNumber(category._count.specFields)}</td>
              <td className="px-3 py-2.5">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-2xs ring-1 ring-inset ${
                    category.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-steel-100 text-steel-500 ring-steel-200"
                  }`}
                >
                  {category.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="px-3 py-2.5">
                <Link href={`/admin/categories/${category.id}`} className="text-2xs text-ember-700 hover:underline">
                  ویرایش
                </Link>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="گروهی ثبت نشده است" body="اولین گروه محصول را بسازید تا بتوانید محصول اضافه کنید." />
      )}

      <section className="mt-8 rounded-xl border border-steel-200 bg-white p-4">
        <h2 className="text-sm font-semibold text-ink-900">افزودن سریع گروه</h2>
        <form action={saveCategoryAction} className="mt-3 grid gap-3 sm:grid-cols-2">
          <Field label="نام گروه" name="name" required />
          <Field label="نامک" name="slug" required dir="ltr" placeholder="profiles" />
          <div className="sm:col-span-2">
            <Textarea label="توضیحات" name="description" rows={3} required hint="حداقل ۲۰ کاراکتر؛ در صفحهٔ گروه نمایش داده می‌شود." />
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
      </section>
    </>
  );
}
