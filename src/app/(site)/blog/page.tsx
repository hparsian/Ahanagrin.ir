import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { ArticleCard } from "@/components/site/Cards";
import { getPublishedArticles } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "مقالات فنی آهن و فولاد | راهنمای خرید و محاسبات",
  description:
    "مقالات آموزشی دربارهٔ انواع پروفیل، ورق فولادی، استانداردها، محاسبهٔ وزن و راهنمای خرید آهن آلات؛ نوشته‌شده برای خریداران واقعی، نه موتور جست‌وجو.",
  path: "/blog",
});

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ cluster?: string }>;
}) {
  const params = await searchParams;
  const articles = await getPublishedArticles(50);
  const clusters = Array.from(new Set(articles.map((article) => article.cluster).filter(Boolean))) as string[];
  const filtered = params.cluster ? articles.filter((article) => article.cluster === params.cluster) : articles;

  return (
    <>
      <PageHero
        eyebrow="دانش فنی"
        title="مقالات و راهنمای خرید آهن آلات"
        description="مطالب کاربردی دربارهٔ انتخاب مقطع، استانداردهای فولاد، محاسبهٔ وزن و تفاوت انواع پروفیل و ورق. هدف این بخش کمک به تصمیم درست خرید است."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "مقالات", href: "/blog" },
        ]}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card">
            <p className="text-2xs text-steel-400">تعداد مقالات منتشرشده</p>
            <p className="mt-1 text-base font-semibold text-ink-950">{formatNumber(articles.length)}</p>
          </div>
        }
      />

      <div className="container-page py-10">
        {clusters.length ? (
          <div className="flex flex-wrap gap-1.5">
            <Link
              href="/blog"
              className={`rounded-lg border px-3 py-1.5 text-2xs ${
                !params.cluster ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 text-steel-600"
              }`}
            >
              همه
            </Link>
            {clusters.map((cluster) => (
              <Link
                key={cluster}
                href={`/blog?cluster=${encodeURIComponent(cluster)}`}
                className={`rounded-lg border px-3 py-1.5 text-2xs ${
                  params.cluster === cluster ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 text-steel-600"
                }`}
              >
                {cluster}
              </Link>
            ))}
          </div>
        ) : null}

        {filtered.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-steel-300 p-10 text-center text-sm text-steel-600">
            مقاله‌ای برای نمایش وجود ندارد. محتوای این بخش از پنل مدیریت منتشر می‌شود.
          </div>
        )}
      </div>
    </>
  );
}
