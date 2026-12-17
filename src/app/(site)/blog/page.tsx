import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { ArticleCard } from "@/components/site/Cards";
import { getPublishedArticles } from "@/lib/content";
import { PAGE_MEDIA } from "@/lib/category-media";
import { buildMetadata, collectionPageJsonLd } from "@/lib/seo";
import { formatNumber } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ cluster?: string; q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const q = (params.q ?? "").trim();
  return buildMetadata({
    title: "مقالات فنی آهن و فولاد | راهنمای خرید و محاسبات",
    description:
      "مقالات تخصصی دربارهٔ انواع پروفیل، ورق فولادی، تیرآهن و میلگرد، استانداردهای DIN/EN/ASTM، محاسبهٔ وزن نظری و راهنمای کنترل کیفی خرید.",
    path: "/blog",
    image: PAGE_MEDIA.blog.src,
    imageAlt: PAGE_MEDIA.blog.alt,
    keywords: [
      "مقالات فنی ورق فولادی",
      "راهنمای خرید پروفیل و قوطی",
      "استاندارد ورق سیاه ST37 و ST52",
      "تفاوت استیل ۳۰۴ نگیر و ۴۳۰ بگیر",
      "فرمول وزن قوطی پروفیل",
      "راهنمای ورق گالوانیزه و رنگی",
    ],
    noindex: Boolean(params.cluster || q),
  });
}

export default async function BlogPage({
  searchParams,
}: {
  searchParams: Promise<{ cluster?: string; q?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const articles = await getPublishedArticles(60);

  const clusterCounts = new Map<string, number>();
  for (const art of articles) {
    if (art.cluster) {
      clusterCounts.set(art.cluster, (clusterCounts.get(art.cluster) ?? 0) + 1);
    }
  }
  const clusters = Array.from(clusterCounts.keys());

  const filtered = articles.filter((article) => {
    if (params.cluster && article.cluster !== params.cluster) return false;
    if (q) {
      const needle = q.toLowerCase();
      const hay = `${article.title} ${article.excerpt} ${article.tags.join(" ")}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    return true;
  });

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "مقالات", href: "/blog" },
  ];

  return (
    <>
      <PageHero
        eyebrow="دانش فنی"
        title="مقالات و راهنمای خرید آهن آلات"
        description="مجموعهٔ مطالب مهندسی و اجرایی دربارهٔ انتخاب ضخامت و گرید، مقایسه استانداردهای فولاد، فرمول‌های محاسبهٔ وزن و کنترل کیفی بار."
        breadcrumbs={breadcrumbs}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card tabular-nums">
            <p className="text-2xs text-steel-400">تعداد مقالات منتشرشده</p>
            <p className="mt-1 text-base font-semibold text-ink-950">{formatNumber(articles.length)} مقاله</p>
          </div>
        }
      />

      <div className="container-page py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {clusters.length ? (
            <div className="flex flex-wrap gap-1.5" role="navigation" aria-label="فیلتر خوشه موضوعی مقالات">
              <Link
                href={q ? `/blog?q=${encodeURIComponent(q)}` : "/blog"}
                className={`rounded-lg border px-3 py-1.5 text-2xs transition-colors tabular-nums ${
                  !params.cluster
                    ? "border-ink-900 bg-ink-950 text-white"
                    : "border-steel-300 bg-white text-steel-600 hover:border-steel-400"
                }`}
              >
                همه ({formatNumber(articles.length)})
              </Link>
              {clusters.map((cluster) => (
                <Link
                  key={cluster}
                  href={`/blog?cluster=${encodeURIComponent(cluster)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                  className={`rounded-lg border px-3 py-1.5 text-2xs transition-colors tabular-nums ${
                    params.cluster === cluster
                      ? "border-ink-900 bg-ink-950 text-white"
                      : "border-steel-300 bg-white text-steel-600 hover:border-steel-400"
                  }`}
                >
                  {cluster} ({formatNumber(clusterCounts.get(cluster) ?? 0)})
                </Link>
              ))}
            </div>
          ) : null}

          <form action="/blog" method="get" className="flex items-center gap-2">
            {params.cluster ? <input type="hidden" name="cluster" value={params.cluster} /> : null}
            <label htmlFor="blog-q" className="sr-only">
              جست‌وجو در مقالات
            </label>
            <input
              id="blog-q"
              name="q"
              defaultValue={q}
              placeholder="جست‌وجو در عنوان یا موضوع..."
              className="w-full rounded-lg border border-steel-300 bg-white px-3 py-1.5 text-xs text-ink-900 placeholder:text-steel-400 focus:border-ink-800 focus:outline-none sm:w-60"
            />
            <button
              type="submit"
              className="shrink-0 rounded-lg bg-[#24382F] px-3 py-1.5 text-xs font-medium text-[#F0F0E9] hover:bg-[#111412]"
            >
              جست‌وجو
            </button>
            {q || params.cluster ? (
              <Link
                href="/blog"
                className="shrink-0 rounded-lg border border-steel-300 px-2.5 py-1.5 text-2xs text-steel-600 hover:border-ink-700"
              >
                پاک‌کردن
              </Link>
            ) : null}
          </form>
        </div>

        {filtered.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((article) => (
              <ArticleCard key={article.slug} article={article} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl border border-dashed border-steel-300 bg-white p-10 text-center text-sm text-steel-600">
            مقاله‌ای با این فیلتر یا عبارت جست‌وجو یافت نشد.{" "}
            <Link href="/blog" className="font-semibold text-[#2D4831] underline">
              نمایش همهٔ مقالات
            </Link>
          </div>
        )}
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/blog")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        data={collectionPageJsonLd({
          name: "مقالات و راهنمای خرید آهن آلات",
          description: "دانشنامه فنی آهن آگرین دربارهٔ پروفیل، ورق فولادی، استانداردها و محاسبه وزن.",
          path: "/blog",
          image: PAGE_MEDIA.blog.src,
          imageAlt: PAGE_MEDIA.blog.alt,
          items: articles.map((a) => ({ name: a.title, href: `/blog/${a.slug}` })),
        })}
      />
    </>
  );
}
