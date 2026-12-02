import Link from "next/link";
import { Plus } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { CONTENT_STATUS_LABEL } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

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
      author: { select: { name: true } },
    },
  });

  return (
    <>
      <AdminPageHeader
        title="مقاله‌ها"
        description="مقاله‌ها باید برای خریدار واقعی نوشته شوند؛ محتوای تکراری یا تولیدشدهٔ بی‌ارزش منتشر نکنید."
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

      {articles.length ? (
        <AdminTable head={["عنوان", "خوشه", "وضعیت", "زمان انتشار", "آخرین ویرایش", "نویسنده", ""]}>
          {articles.map((article) => (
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
              <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                {article.publishedAt ? formatJalali(article.publishedAt) : "—"}
              </td>
              <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                {formatJalali(article.updatedAt)}
              </td>
              <td className="px-3.5 py-2.5 text-2xs text-[#545A56]">{article.author?.name ?? "—"}</td>
              <td className="px-3.5 py-2.5">
                <Link
                  href={`/admin/articles/${article.id}`}
                  className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                >
                  ویرایش
                </Link>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="مقاله‌ای ثبت نشده است" body={`تعداد ${formatNumber(0)} مقاله. اولین مقالهٔ فنی را بنویسید.`} />
      )}
    </>
  );
}
