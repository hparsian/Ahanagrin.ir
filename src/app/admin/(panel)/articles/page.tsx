import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { CONTENT_STATUS_LABEL } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

function auditArticleHealth(a: {
  contentMd: string;
  seoTitle: string | null;
  seoDescription: string | null;
  tags: string[];
  cluster: string | null;
}) {
  const words = a.contentMd.trim().split(/\s+/).filter(Boolean).length;
  const h2Count = (a.contentMd.match(/^##\s+/gm) ?? []).length;
  const issues: string[] = [];
  if (words < 280) issues.push("متن کوتاه");
  if (h2Count < 2) issues.push("ساختار تیتر ناقص");
  if (!a.seoTitle || a.seoTitle.length < 25 || a.seoTitle.length > 62) issues.push("طول عنوان سئو");
  if (!a.seoDescription || a.seoDescription.length < 110 || a.seoDescription.length > 165) {
    issues.push("طول متای توضیح");
  }
  if (!a.cluster) issues.push("بدون خوشه");
  if (!a.tags.length) issues.push("بدون برچسب");
  return { words, issues };
}

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("content.manage");
  const flash = await searchParams;
  const articles = await prisma.article.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      cluster: true,
      readMinutes: true,
      publishedAt: true,
      updatedAt: true,
      seoTitle: true,
      seoDescription: true,
      contentMd: true,
      tags: true,
      author: { select: { name: true } },
    },
  });

  const audited = articles.map((article) => ({
    ...article,
    audit: auditArticleHealth(article),
  }));
  const publishedCount = audited.filter((a) => a.status === "PUBLISHED").length;
  const needsAttentionCount = audited.filter((a) => a.audit.issues.length > 0).length;
  const avgWords = audited.length
    ? Math.round(audited.reduce((sum, a) => sum + a.audit.words, 0) / audited.length)
    : 0;

  return (
    <>
      <AdminPageHeader
        title="مقاله‌ها"
        description="ممیزی کیفیت، طول محتوا، پوشش خوشه‌های سئو و وضعیت متای مقالات فنی."
        action={
          <Link
            href="/admin/articles/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#24382F] px-3.5 py-2 text-xs font-semibold text-[#F0F0E9] hover:bg-[#111412]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>مقالهٔ جدید</span>
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      {audited.length ? (
        <>
          <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 text-xs tabular-nums">
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">کل مقالات ثبت‌شده</p>
              <p className="mt-1 text-lg font-bold text-ink-950">{formatNumber(audited.length)}</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">منتشرشده</p>
              <p className="mt-1 text-lg font-bold text-emerald-700">{formatNumber(publishedCount)}</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">میانگین طول محتوا</p>
              <p className="mt-1 text-lg font-bold text-ink-950">{formatNumber(avgWords)} کلمه</p>
            </div>
            <div className="rounded-xl border border-steel-200 bg-white p-3.5">
              <p className="text-2xs text-steel-500">نیازمند اصلاح سئو / محتوا</p>
              <p className={`mt-1 text-lg font-bold ${needsAttentionCount > 0 ? "text-amber-700" : "text-emerald-700"}`}>
                {formatNumber(needsAttentionCount)}
              </p>
            </div>
          </div>

          <AdminTable head={["عنوان", "خوشه", "وضعیت", "کلمات و سئو", "زمان انتشار", "آخرین ویرایش", "عملیات"]}>
            {audited.map((article) => (
              <tr key={article.id} className="hover:bg-[#F0F0E9]/50">
                <td className="px-3.5 py-2.5">
                  <Link
                    href={`/admin/articles/${article.id}`}
                    className="font-semibold text-[#111412] hover:text-[#24382F] hover:underline"
                  >
                    {article.title}
                  </Link>
                  <span className="mt-0.5 block font-mono text-[0.65rem] text-[#545A56]" dir="ltr">
                    /blog/{article.slug}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-[#545A56]">{article.cluster ?? "—"}</td>
                <td className="px-3.5 py-2.5 text-2xs">
                  <span
                    className={
                      article.status === "PUBLISHED"
                        ? "font-semibold text-emerald-700"
                        : article.status === "DRAFT"
                          ? "font-medium text-amber-700"
                          : "text-[#858B87]"
                    }
                  >
                    {CONTENT_STATUS_LABEL[article.status]}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-2xs tabular-nums">
                  <span className="font-medium text-ink-900">{formatNumber(article.audit.words)} کلمه</span>
                  {article.audit.issues.length ? (
                    <span className="mt-0.5 block text-[0.68rem] text-amber-700">
                      {article.audit.issues.join(" · ")}
                    </span>
                  ) : (
                    <span className="mt-0.5 block text-[0.68rem] text-emerald-700">استاندارد کامل</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                  {article.publishedAt ? formatJalali(article.publishedAt) : "—"}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                  {formatJalali(article.updatedAt)}
                </td>
                <td className="px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/admin/articles/${article.id}`}
                      className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                    >
                      ویرایش
                    </Link>
                    {article.status === "PUBLISHED" ? (
                      <Link
                        href={`/blog/${article.slug}`}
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
        <EmptyState title="مقاله‌ای ثبت نشده است" body={`تعداد ${formatNumber(0)} مقاله. اولین مقالهٔ فنی را بنویسید.`} />
      )}
    </>
  );
}
