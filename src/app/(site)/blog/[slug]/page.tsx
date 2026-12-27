import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getArticleEditorial } from "@/lib/editorial-articles";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Prose, extractMarkdownHeadings } from "@/components/ui/Prose";
import { ArticleEditorialChart } from "@/components/ui/ArticleEditorialChart";
import { applyArticleEditorialCorrections, getArticleEditorialDiagram, getArticleEditorialGuide, getArticleEditorialModifiedAt, resolveArticleEditorialSnippet } from "@/lib/article-editorial";
import { JsonLd } from "@/components/ui/JsonLd";
import { ArticleCard } from "@/components/site/Cards";
import { ArticleReadingProgress, ArticleShareBar } from "@/components/site/ArticleReadingTools";
import { TechnicalVisualCard } from "@/components/site/TechnicalVisualCard";
import { getArticleBySlug, getLandingPages, getRelatedArticles, getRelatedProductsBySlugs } from "@/lib/content";
import { getCategories } from "@/lib/catalog";
import { resolveArticleClusterContext } from "@/lib/seo-clusters";
import { getArticleMedia } from "@/lib/category-media";
import { absoluteUrl, buildMetadata, articleJsonLd, breadcrumbJsonLd } from "@/lib/seo";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { encodePath, legacySlugBase, paramToSlug } from "@/lib/slug";
import { ButtonLink } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "مقاله یافت نشد", robots: { index: false, follow: false } };
  const clusterCtx = resolveArticleClusterContext({
    cluster: article.cluster,
    tags: article.tags,
    title: article.title,
  });
  const baseMedia = getArticleMedia(article);
  const diagram = !baseMedia.src ? getArticleEditorialDiagram(article.slug) : null;
  const media = { ...baseMedia, ...diagram };
  const updatedAt = getArticleEditorialModifiedAt(article.slug, article.updatedAt);
  const snippet = resolveArticleEditorialSnippet(article);
  return buildMetadata({
    title: snippet.title,
    description: snippet.description,
    path: `/blog/${article.slug}`,
    image: media.src,
    imageAlt: media.alt,
    type: "article",
    publishedTime: article.publishedAt?.toISOString() ?? null,
    modifiedTime: updatedAt.toISOString(),
    keywords: clusterCtx.keywords,
  });
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = paramToSlug((await params).slug);
  const article = await getArticleBySlug(slug);
  if (!article) {
    // نامک قدیمی با پسوند ترتیبی (`-1`/`-2`/`-3`) → تغییر مسیر دائم به نامک پایه
    const baseSlug = legacySlugBase(slug);
    if (baseSlug) {
      const canonicalArticle = await getArticleBySlug(baseSlug);
      if (canonicalArticle) permanentRedirect(encodePath(`/blog/${canonicalArticle.slug}`));
    }
    notFound();
  }
  const [related, allLandings, categories, relatedProducts] = await Promise.all([
    getRelatedArticles(article.slug, article.cluster, 3),
    getLandingPages(),
    getCategories(),
    getRelatedProductsBySlugs(article.relatedProductSlugs),
  ]);
  const clusterCtx = resolveArticleClusterContext({
    cluster: article.cluster,
    tags: article.tags,
    title: article.title,
  });
  const landingBySlug = new Map(allLandings.map((lp) => [lp.slug, lp]));
  const clusterLandings = clusterCtx.recommendedLandingSlugs
    .map((s) => landingBySlug.get(s))
    .filter((lp): lp is NonNullable<typeof lp> => Boolean(lp));
  const recommendedCategorySet = new Set(clusterCtx.recommendedCategorySlugs);
  const clusterCategories = categories.filter((c) => recommendedCategorySet.has(c.slug));

  const editorial = getArticleEditorialGuide(article.slug);
  const originalContent = applyArticleEditorialCorrections(article.slug, article.contentMd);
  const articleContent = editorial ? `${originalContent}\n\n${editorial.content}` : originalContent;
  const headings = extractMarkdownHeadings(articleContent);
  const wordCount = articleContent.trim().split(/\s+/).filter(Boolean).length;
  const readMinutes = editorial ? Math.max(article.readMinutes, Math.ceil(wordCount / 190)) : article.readMinutes;
  const calculatorHref = clusterCtx.clusterDef?.calculatorHref ?? PUBLIC_ROUTES.calculator;
  const baseMedia = getArticleMedia(article);
  const diagram = !baseMedia.src ? getArticleEditorialDiagram(article.slug) : null;
  const media = { ...baseMedia, ...diagram };
  const updatedAt = getArticleEditorialModifiedAt(article.slug, article.updatedAt);

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "مقالات", href: "/blog" },
    { name: article.title, href: `/blog/${article.slug}` },
  ];

  const canonicalArticleUrl = absoluteUrl(`/blog/${article.slug}`);

  return (
    <article>
      <ArticleReadingProgress />
      <div className="relative overflow-hidden border-b border-white/10 bg-[#15181C] text-white">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(242,107,29,0.14),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-page relative py-8 sm:py-11">
          <Breadcrumbs items={breadcrumbs} tone="dark" />
          <div className="mt-5 flex flex-wrap items-center gap-2 text-2xs text-[#B9BFC6] tabular-nums">
            {article.cluster ? (
              <>
                <Link
                  href={`/blog?cluster=${encodeURIComponent(article.cluster)}`}
                  className="font-semibold text-[#FF9F66] hover:underline"
                >
                  {article.cluster}
                </Link>
                <span aria-hidden="true">·</span>
              </>
            ) : null}
            <span>{formatNumber(readMinutes)} دقیقه مطالعه</span>
            <span>· {formatNumber(wordCount)} کلمه</span>
            {article.publishedAt ? <span>· {formatJalali(article.publishedAt)}</span> : null}
            <span>· نویسنده: {article.author?.name ?? article.authorName ?? "تحریریهٔ آهن آگرین"}</span>
          </div>
          <h1 className="mt-3 max-w-3xl text-[1.65rem] font-extrabold leading-[1.35] text-white sm:text-[2.35rem]">{article.title}</h1>
          <p className="mt-3 max-w-[68ch] text-sm leading-7 text-[#C5CAD0] sm:text-[0.95rem] sm:leading-8">{truncate(article.excerpt, 240)}</p>
        </div>
      </div>

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <figure className="mb-6 overflow-hidden rounded-xl border border-steel-200 bg-[#1E2228]">
            <div className="relative aspect-[16/9] w-full">
              {media.src ? (
                <Image
                  src={media.src}
                  alt={media.alt}
                  fill
                  priority
                  fetchPriority="high"
                  unoptimized={Boolean(diagram)}
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              ) : (
                <TechnicalVisualCard
                  kind={media.visualKind}
                  badge={article.cluster ?? "دانش فنی"}
                  code={`${formatNumber(readMinutes)}′`}
                  title={article.title}
                  subtitle={truncate(article.excerpt, 90)}
                  tone="dark"
                />
              )}
            </div>
            <figcaption className="border-t border-steel-200 bg-white px-4 py-2.5 text-2xs leading-6 text-[#474E58]">
              {media.caption ?? media.alt}
            </figcaption>
          </figure>

          <div className="surface p-6 sm:p-8">
            {headings.length >= 3 ? (
              <nav
                aria-label="فهرست مطالب مقاله"
                className="mb-7 rounded-xl border border-[#CDD1D6] bg-white p-4 sm:p-5"
              >
                <p className="text-xs font-bold text-[#15181C]">فهرست مطالب این راهنما</p>
                <ul className="mt-2.5 space-y-1.5 text-xs">
                  {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "ps-4 text-2xs" : ""}>
                      <a href={`#${h.id}`} className="text-[#C2410C] hover:underline">
                        {h.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}

            <Prose content={articleContent} className="article-prose max-w-none" />
            {editorial ? <ArticleEditorialChart chart={editorial.chart} /> : null}

            <div className="mt-8 flex flex-col gap-4 border-t border-[#CDD1D6] pt-5 sm:flex-row sm:items-center sm:justify-between">
              {article.tags.length ? (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-2xs text-[#525A65]">
                  {article.tags.map((tag, idx) => (
                    <span key={tag} className="inline-flex items-center gap-3">
                      {idx > 0 ? <span aria-hidden="true" className="text-[#9AA1AA]">·</span> : null}
                      <Link
                        href={`/blog?q=${encodeURIComponent(tag)}`}
                        className="font-medium text-[#C2410C] hover:underline"
                      >
                        {tag}
                      </Link>
                    </span>
                  ))}
                </div>
              ) : <span />}
              <ArticleShareBar title={article.title} url={canonicalArticleUrl} />
            </div>
          </div>

          <div className="mt-8 rounded-md border border-white/10 border-t-2 border-t-[#F26B1D] bg-[#15181C] p-6 text-white sm:p-7">
            <h2 className="text-lg font-bold text-white">برای همین موضوع استعلام بگیرید</h2>
            <p className="mt-2 text-xs leading-7 text-[#CDD1D6]">
              مشخصات مقطع، ضخامت و مقدار مورد نیاز را ثبت کنید تا کارشناس فروش قیمت و شرایط تحویل را برای همان
              سفارش اعلام کند.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <ButtonLink href={PUBLIC_ROUTES.quote} size="sm">
                درخواست استعلام
              </ButtonLink>
              <ButtonLink href={calculatorHref} variant="dark" size="sm">
                محاسبه‌گر وزن مرتبط
              </ButtonLink>
            </div>
          </div>

          <EditorialGuide guide={getArticleEditorial(slug)} headingId="page-editorial-guide" />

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
                      coverAlt: item.coverAlt,
                      readMinutes: item.readMinutes,
                      publishedAt: item.publishedAt,
                      cluster: item.cluster,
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
              <p className="mt-2 text-2xs text-steel-500">
                آخرین ویرایش: {formatJalali(updatedAt)}
              </p>
            </div>
            <div className="surface p-5">
              <p className="text-2xs font-semibold text-steel-500">محصولات مرتبط</p>
              <ul className="mt-2 space-y-2">
                {relatedProducts.length ? (
                  relatedProducts.map((product) => (
                    <li key={product.slug}>
                      <Link href={`/products/${product.slug}`} className="block text-xs font-medium text-ink-900 hover:text-ember-700">
                        {product.name}
                      </Link>
                      <span className="block text-[0.68rem] text-steel-500">
                        {product.category.name}
                        {product.dimensions ? ` · ${product.dimensions}` : ""}
                      </span>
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
                <p className="text-2xs font-semibold text-steel-500">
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
            {clusterCategories.length ? (
              <div className="surface p-5">
                <p className="text-2xs font-semibold text-steel-500">گروه‌های محصول مرتبط</p>
                <ul className="mt-2 space-y-1.5">
                  {clusterCategories.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/products/category/${cat.slug}`}
                        className="text-xs text-steel-600 hover:text-ember-700"
                      >
                        {cat.name}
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
          description: resolveArticleEditorialSnippet(article).description,
          slug: article.slug,
          publishedAt: article.publishedAt,
          updatedAt,
          image: media.src,
          authorName: article.author?.name ?? article.authorName,
          cluster: article.cluster,
          tags: article.tags,
          wordCount,
          readMinutes,
        })}
      />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </article>
  );
}
