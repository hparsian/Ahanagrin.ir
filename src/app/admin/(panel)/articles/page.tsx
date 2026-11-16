import Link from "next/link";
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
          <Link href="/admin/articles/new" className="rounded-lg bg-ember-600 px-3.5 py-2 text-xs font-medium text-white">
            مقالهٔ جدید
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      {articles.length ? (
        <AdminTable head={["عنوان", "خوشه", "وضعیت", "زمان انتشار", "آخرین ویرایش", "نویسنده", ""]}>
          {articles.map((article) => (
            <tr key={article.id} className="hover:bg-steel-50/60">
              <td className="px-3 py-2.5">
                <Link href={`/admin/articles/${article.id}`} className="font-medium text-ink-900 hover:text-ember-700">
                  {article.title}
                </Link>
                <span className="mt-0.5 block font-mono text-[0.6rem] text-steel-400" dir="ltr">
                  /blog/{article.slug}
                </span>
              </td>
              <td className="px-3 py-2.5 text-steel-600">{article.cluster ?? "—"}</td>
              <td className="px-3 py-2.5">
                <span
                  className={`inline-flex rounded-full px-2 py-0.5 text-2xs ring-1 ring-inset ${
                    article.status === "PUBLISHED"
                      ? "bg-emerald-50 text-emerald-700 ring-emerald-200"
                      : article.status === "DRAFT"
                        ? "bg-amber-50 text-amber-700 ring-amber-200"
                        : "bg-steel-100 text-steel-500 ring-steel-200"
                  }`}
                >
                  {CONTENT_STATUS_LABEL[article.status]}
                </span>
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">
                {article.publishedAt ? formatJalali(article.publishedAt) : "—"}
              </td>
              <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">{formatJalali(article.updatedAt)}</td>
              <td className="px-3 py-2.5 text-2xs text-steel-500">{article.author?.name ?? "—"}</td>
              <td className="px-3 py-2.5">
                <Link href={`/admin/articles/${article.id}`} className="text-2xs text-ember-700 hover:underline">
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
