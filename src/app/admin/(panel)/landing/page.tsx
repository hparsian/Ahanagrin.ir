import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

function auditLandingHealth(page: {
  contentMd: string;
  metaTitle: string;
  metaDescription: string;
  cluster: string | null;
  faq: unknown;
}) {
  const words = page.contentMd.trim().split(/\s+/).filter(Boolean).length;
  const h2Count = (page.contentMd.match(/^##\s+/gm) ?? []).length;
  const faqCount = Array.isArray(page.faq) ? page.faq.length : 0;
  const issues: string[] = [];
  if (words < 300) issues.push("متن کوتاه");
  if (h2Count < 2) issues.push("ساختار تیتر ناقص");
  if (page.metaTitle.length < 25 || page.metaTitle.length > 62) issues.push("طول عنوان سئو");
  if (page.metaDescription.length < 110 || page.metaDescription.length > 165) {
    issues.push("طول متای توضیح");
  }
  if (!page.cluster) issues.push("بدون خوشه");
  if (faqCount < 2) issues.push("کمبود FAQ");
  return { words, faqCount, issues };
}

export default async function AdminLandingPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("landing.manage");
  const flash = await searchParams;
  const pages = await prisma.landingPage.findMany({ orderBy: [{ sortOrder: "asc" }, { title: "asc" }] });

  const audited = pages.map((page) => ({
    ...page,
    audit: auditLandingHealth(page),
  }));
  const activeCount = audited.filter((p) => p.isActive).length;
  const needsAttentionCount = audited.filter((p) => p.audit.issues.length > 0).length;
  const avgWords = audited.length
    ? Math.round(audited.reduce((sum, p) => sum + p.audit.words, 0) / audited.length)
    : 0;

  return (
    <>
      <AdminPageHeader
        title="صفحه‌های فرود سئو"
        description="ممیزی کیفیت، طول متا، پوشش خوشه‌های موضوعی و پرسش‌های متداول صفحه‌های تخصصی سایت."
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

      {audited.length ? (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs tabular-nums">
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">کل صفحه‌های فرود</p>
              <p className="mt-1 text-lg font-bold text-ink-950">{formatNumber(audited.length)}</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">فعال و قابل نمایش</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">{formatNumber(activeCount)}</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">میانگین طول محتوا</p>
              <p className="mt-1 text-lg font-bold text-ink-950">{formatNumber(avgWords)} کلمه</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">نیازمند اصلاح سئو / FAQ</p>
              <p className={`mt-1 text-lg font-bold ${needsAttentionCount > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                {formatNumber(needsAttentionCount)}
              </p>
            </div>
          </div>

          <AdminTable head={["عنوان و متا", "آدرس", "خوشه", "وضعیت", "کیفیت و سئو", "آخرین ویرایش", "عملیات"]}>
            {audited.map((page) => (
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
                <td className="px-3.5 py-2.5 text-2xs tabular-nums">
                  <span className="font-medium text-ink-900">
                    {formatNumber(page.audit.words)} کلمه · {formatNumber(page.audit.faqCount)} FAQ
                  </span>
                  {page.audit.issues.length ? (
                    <span className="mt-0.5 block text-[0.68rem] text-amber-700">
                      {page.audit.issues.join(" · ")}
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-[0.68rem] text-emerald-700">استاندارد کامل</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                  {formatJalali(page.updatedAt)}
                </td>
                <td className="px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/landing/${page.id}`}
                      className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                    >
                      ویرایش
                    </Link>
                    {page.isActive ? (
                      <Link
                        href={`/${page.slug}`}
                        target="_blank"
                        className="rounded-md border border-[#CFD2C8] px-2 py-1 text-2xs text-[#545A56] hover:text-[#111412]"
                      >
                        نمایش ↗
                      </Link>
                    ) : null}
                  </div>
                </td>
              </tr>
            ))}
          </AdminTable>
        </>
      ) : (
        <EmptyState title="صفحه‌ای ثبت نشده است" body="صفحه‌های فرود، مسیر ورود ترافیک جست‌وجو هستند." />
      )}
    </>
  );
}
