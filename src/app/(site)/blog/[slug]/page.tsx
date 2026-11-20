import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/ui/JsonLd";
import { ArticleCard } from "@/components/site/Cards";
import { getArticleBySlug, getLandingPages, getRelatedArticles } from "@/lib/content";
import { resolveArticleClusterContext } from "@/lib/seo-clusters";
import { buildMetadata, articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { paramToSlug } from "@/lib/slug";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "مقاله یافت نشد", robots: { index: false, follow: false } };
  const clusterCtx = resolveArticleClusterContext({ cluster: article.cluster, tags: article.tags });
  return buildMetadata({
    title: article.seoTitle ?? article.title,
    description: article.seoDescription ?? article.excerpt,
    path: `/blog/${article.slug}`,
    image: article.coverImageUrl,
    type: "article",
    publishedTime: article.publishedAt?.toISOString() ?? null,
    modifiedTime: article.updatedAt.toISOString(),
    keywords: clusterCtx.keywords,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = paramToSlug((await params).slug);
  const article = await getArticleBySlug(slug);
  if (!article) notFound();
  const [related, allLandings] = await Promise.all([
    getRelatedArticles(article.slug, article.cluster, 3),
    getLandingPages(),
  ]);
  const clusterCtx = resolveArticleClusterContext({ cluster: article.cluster, tags: article.tags });
  const clusterLandingSet = new Set(clusterCtx.recommendedLandingSlugs);
  const clusterLandings = allLandings.filter((lp) => clusterLandingSet.has(lp.slug));
  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "مقالات", href: "/blog" },
    { name: article.title, href: `/blog/${article.slug}` },
  ];

  return (
    <article>
      <div className="border-b border-steel-200 bg-white">
        <div className="container-page py-8">
          <Breadcrumbs items={breadcrumbs} />
          <div className="mt-4 flex flex-wrap items-center gap-2 text-2xs text-steel-500">
            {article.cluster ? (
              <>
                <Link
                  href={`/blog?cluster=${encodeURIComponent(article.cluster)}`}
                  className="font-semibold text-ember-700 hover:underline"
                >
                  {article.cluster}
                </Link>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <span>{formatNumber(article.readMinutes)} دقیقه مطالعه</span>
            {article.publishedAt ? <span>· {formatJalali(article.publishedAt)}</span> : null}
            <span>· نویسنده: {article.author?.name ?? article.authorName ?? "تحریریهٔ آهن آگرین"}</span>
          </div>
          <h1 className="mt-3 max-w-3xl text-2xl leading-tight sm:text-[2.2rem]">{article.title}</h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-steel-600">{truncate(article.excerpt, 240)}</p>
        </div>
      </div>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <div className="surface p-6 sm:p-8">
            <Prose content={article.contentMd} className="max-w-none" />

            {article.tags.length ? (
              <div className="mt-8 flex flex-wrap gap-1.5 border-t border-steel-200 pt-5">
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-steel-200 bg-steel-50 px-2.5 py-1 text-2xs text-steel-700"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="mt-8 rounded-2xl bg-ink-950 p-6 text-white">
            <h2 className="text-lg text-white">برای همین موضوع استعلام بگیرید</h2>
            <p className="mt-2 text-xs leading-7 text-steel-300">
              مشخصات مقطع، ضخامت و مقدار مورد نیاز را ثبت کنید تا کارشناس فروش قیمت و شرایط تحویل را برای همان
              سفارش اعلام کند.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <ButtonLink href={PUBLIC_ROUTES.quote} size="sm">
                درخواست استعلام
              </ButtonLink>
              <ButtonLink href={PUBLIC_ROUTES.calculator} variant="dark" size="sm">
                محاسبه‌گر وزن
              </ButtonLink>
            </div>
          </div>

          {related.length ? (
            <section className="mt-10" aria-labelledby="related-articles">
              <h2 id="related-articles" className="text-lg">
                مقالات مرتبط
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {related.map((item) => (
                  <ArticleCard
                    key={item.slug}
                    article={{
                      slug: item.slug,
                      title: item.title,
                      excerpt: item.excerpt,
                      coverImageUrl: item.coverImageUrl,
                      readMinutes: item.readMinutes,
                      publishedAt: item.publishedAt,
                    }}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="min-w-0 lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="surface p-5 text-xs leading-7 text-steel-600">
              <p className="text-sm font-semibold text-ink-900">دربارهٔ این مقاله</p>
              <p className="mt-2">
                این مطلب برای راهنمایی خریداران نوشته شده است. اعداد و مشخصات نمونه‌های بازار ممکن است بر اساس
                کارخانه و استاندارد متفاوت باشد؛ پیش از سفارش، مشخصات را تأیید کنید.
              </p>
              <p className="mt-2 text-2xs text-steel-400">
                آخرین ویرایش: {formatJalali(article.updatedAt)}
              </p>
            </div>
            <div className="surface p-5">
              <p className="text-2xs text-steel-400">محصولات مرتبط</p>
              <ul className="mt-2 space-y-1.5">
                {article.relatedProductSlugs.length ? (
                  article.relatedProductSlugs.map((productSlug) => (
                    <li key={productSlug}>
                      <Link href={`/products/${productSlug}`} className="text-xs text-steel-600 hover:text-ember-700">
                        {productSlug.replace(/-/g, " ")}
                      </Link>
                    </li>
                  ))
                ) : (
                  <li>
                    <Link href={PUBLIC_ROUTES.products} className="text-xs text-steel-600 hover:text-ember-700">
                      مشاهدهٔ کاتالوگ محصولات
                    </Link>
                  </li>
                )}
              </ul>
            </div>
            {clusterLandings.length ? (
              <div className="surface p-5">
                <p className="text-2xs text-steel-400">
                  {clusterCtx.clusterDef ? `راهنماهای ${clusterCtx.clusterDef.name}` : "راهنماهای تخصصی مرتبط"}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {clusterLandings.map((lp) => (
                    <li key={lp.slug}>
                      <Link href={`/${lp.slug}`} className="text-xs text-steel-600 hover:text-ember-700">
                        {lp.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <JsonLd
        data={articleJsonLd({
          title: article.title,
          description: article.excerpt,
          slug: article.slug,
          publishedAt: article.publishedAt,
          updatedAt: article.updatedAt,
          image: article.coverImageUrl,
          authorName: article.author?.name ?? article.authorName,
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </article>
  );
}
