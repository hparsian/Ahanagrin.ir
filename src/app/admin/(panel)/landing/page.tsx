import Link from "next/link";
import { Plus } from "lucide-react";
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
          <Link
            href="/admin/landing/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#24382F] px-3.5 py-2 text-xs font-semibold text-[#F0F0E9] hover:bg-[#111412]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>صفحهٔ جدید</span>
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      {pages.length ? (
        <AdminTable head={["عنوان", "آدرس", "خوشه", "وضعیت", "آخرین ویرایش", ""]}>
          {pages.map((page) => (
            <tr key={page.id} className="hover:bg-[#F0F0E9]/50">
              <td className="px-3.5 py-2.5">
                <Link
                  href={`/admin/landing/${page.id}`}
                  className="font-semibold text-[#111412] hover:text-[#24382F] hover:underline"
                >
                  {page.title}
                </Link>
                <span className="mt-0.5 block text-[0.65rem] text-[#545A56]">{page.metaTitle}</span>
              </td>
              <td className="px-3.5 py-2.5 font-mono text-2xs text-[#545A56]" dir="ltr">
                /{page.slug}
              </td>
              <td className="px-3.5 py-2.5 text-[#545A56]">{page.cluster ?? "—"}</td>
              <td className="px-3.5 py-2.5 text-2xs">
                <span className={page.isActive ? "font-semibold text-emerald-700" : "text-[#858B87]"}>
                  {page.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                {formatJalali(page.updatedAt)}
              </td>
              <td className="px-3.5 py-2.5">
                <Link
                  href={`/admin/landing/${page.id}`}
                  className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                >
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
