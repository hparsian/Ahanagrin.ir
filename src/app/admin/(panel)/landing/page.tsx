import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { formatJalali } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminLandingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("landing.manage");
  const flash = await searchParams;
  const pages = await prisma.landingPage.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });

  return (
    <>
      <AdminPageHeader
        title="صفحه‌های فرود سئو"
        description="هر صفحه برای یک نیت جست‌وجوی مشخص نوشته می‌شود (مثلاً «قیمت قوطی پروفیل»). محتوای تکراری یا کم‌ارزش منتشر نکنید."
        action={
          <Link href="/admin/landing/new" className="rounded-lg bg-ember-600 px-3.5 py-2 text-xs font-medium text-white">
            صفحهٔ جدید
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      {pages.length ? (
        <AdminTable head={["عنوان", "آدرس", "خوشه", "وضعیت", "آخرین ویرایش", ""]}>
          {pages.map((page) => (
            <tr key={page.id} className="hover:bg-steel-50/60">
              <td className="px-3 py-2.5">
                <Link href={`/admin/landing/${page.id}`} className="font-medium text-ink-900 hover:text-ember-700">
                  {page.title}
                </Link>
                <span className="mt-0.5 block text-[0.6rem] text-steel-400">{page.metaTitle}</span>
              </td>
              <td className="px-3 py-2.5 font-mono text-2xs text-steel-500" dir="ltr">
                /{page.slug}
              </td>
              <td className="px-3 py-2.5 text-steel-600">{page.cluster ?? "—"}</td>
              <td className="px-3 py-2.5">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-2xs ring-1 ring-inset ${
                    page.isActive ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-steel-100 text-steel-500 ring-steel-200"
                  }`}
                >
                  {page.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">{formatJalali(page.updatedAt)}</td>
              <td className="px-3 py-2.5">
                <Link href={`/admin/landing/${page.id}`} className="text-2xs text-ember-700 hover:underline">
                  ویرایش
                </Link>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="صفحه‌ای ثبت نشده است" body="صفحه‌های فرود، مسیر ورود ترافیک جست‌وجو هستند." />
      )}
    </>
  );
}
