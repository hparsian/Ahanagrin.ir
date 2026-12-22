import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Calculator } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { ArticleCard } from "@/components/site/Cards";
import { TechnicalVisualCard } from "@/components/site/TechnicalVisualCard";
import { getPublishedArticles } from "@/lib/content";
import { getArticleMedia, PAGE_MEDIA } from "@/lib/category-media";
import { buildMetadata, collectionPageJsonLd } from "@/lib/seo";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { PUBLIC_ROUTES } from "@/lib/constants";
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
        imageSrc={PAGE_MEDIA.blog.src}
        imageAlt={PAGE_MEDIA.blog.alt}
        aside={
          <div className="rounded-xl border border-white/20 bg-[#0c1613]/75 px-4 py-3 text-xs text-[#d5ded6] backdrop-blur-sm tabular-nums">
            <p className="text-2xs text-[#eec888]">تعداد مقالات منتشرشده</p>
            <p className="mt-1 text-base font-semibold text-white">{formatNumber(articles.length)} مقاله</p>
          </div>
        }
      />

      <div className="container-page py-10">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {clusters.length ? (
            <div className="flex flex-wrap gap-1.5 rounded-xl border border-[#cfd6ca] bg-[#f7f8f4] p-1" role="navigation" aria-label="فیلتر خوشه موضوعی مقالات">
              <Link
                href={q ? `/blog?q=${encodeURIComponent(q)}` : "/blog"}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-2xs font-semibold transition-colors tabular-nums ${
                  !params.cluster
                    ? "bg-[#24382F] text-[#F0F0E9]"
                    : "text-[#424744] hover:bg-white hover:text-[#111412]"
                }`}
              >
                همه ({formatNumber(articles.length)})
              </Link>
              {clusters.map((cluster) => (
                <Link
                  key={cluster}
                  href={`/blog?cluster=${encodeURIComponent(cluster)}${q ? `&q=${encodeURIComponent(q)}` : ""}`}
                  className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-2xs font-semibold transition-colors tabular-nums ${
                    params.cluster === cluster
                      ? "bg-[#24382F] text-[#F0F0E9]"
                      : "text-[#424744] hover:bg-white hover:text-[#111412]"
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
              className="w-full rounded-lg border border-[#cfd6ca] bg-white px-3 py-1.5 text-xs text-[#111412] placeholder:text-[#666e68] focus:border-[#24382F] focus:outline-none sm:w-60"
            />
            <button
              type="submit"
              className="shrink-0 whitespace-nowrap rounded-lg bg-[#24382F] px-3.5 py-1.5 text-xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
            >
              جست‌وجو
            </button>
            {q || params.cluster ? (
              <Link
                href="/blog"
                className="shrink-0 whitespace-nowrap rounded-lg border border-[#cfd6ca] bg-white px-2.5 py-1.5 text-2xs font-medium text-[#424744] hover:border-[#24382F]"
              >
                پاک‌کردن
              </Link>
            ) : null}
          </form>
        </div>

        {(() => {
          if (!filtered.length) {
            return (
              <div className="mt-8 rounded-2xl border border-dashed border-[#cfd6ca] bg-white p-10 text-center text-sm text-[#424744]">
                مقاله‌ای با این فیلتر یا عبارت جست‌وجو یافت نشد.{" "}
                <Link href="/blog" className="font-semibold text-[#2D4831] underline">
                  نمایش همهٔ مقالات
                </Link>
              </div>
            );
          }

          const showSpotlight = !params.cluster && !q && filtered.length >= 4;
          const spotlight = showSpotlight ? filtered[0] : null;
          const gridArticles = showSpotlight ? filtered.slice(1) : filtered;
          const spotlightMedia = spotlight ? getArticleMedia(spotlight) : null;

          return (
            <>
              {spotlight && spotlightMedia ? (
                <article className="group mt-6 grid overflow-hidden rounded-2xl border border-[#cfd6ca] bg-[#101815] text-[#F0F0E9] transition-colors hover:border-[#24382F] lg:grid-cols-12">
                  <Link
                    href={`/blog/${spotlight.slug}`}
                    className="relative block aspect-[16/10] w-full overflow-hidden bg-[#181E1B] lg:col-span-7 lg:aspect-auto lg:min-h-[21rem]"
                    tabIndex={-1}
                  >
                    {spotlightMedia.src ? (
                      <Image
                        src={spotlightMedia.src}
                        alt={spotlightMedia.alt}
                        fill
                        priority
                        fetchPriority="high"
                        sizes="(max-width: 1024px) 100vw, 58vw"
                        referrerPolicy="no-referrer"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    ) : (
                      <TechnicalVisualCard
                        kind={spotlightMedia.visualKind}
                        badge={spotlight.cluster || "راهنمای منتخب"}
                        code={`${formatNumber(spotlight.readMinutes)}′`}
                        title={spotlight.title}
                        tone="dark"
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c1512]/70 via-transparent to-transparent lg:bg-gradient-to-l"
                      aria-hidden="true"
                    />
                  </Link>
                  <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                    <div>
                      <p className="flex flex-wrap items-center gap-2 text-2xs font-medium text-[#eec888]">
                        <span>راهنمای ویژه</span>
                        {spotlight.cluster ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{spotlight.cluster}</span>
                          </>
                        ) : null}
                      </p>
                      <h2 className="mt-3 text-xl font-extrabold leading-snug text-white sm:text-2xl">
                        <Link href={`/blog/${spotlight.slug}`} className="transition-colors hover:text-[#eec888]">
                          {spotlight.title}
                        </Link>
                      </h2>
                      <p className="mt-3 text-xs leading-7 text-[#cfd6ca] sm:text-sm">
                        {truncate(spotlight.excerpt, 185)}
                      </p>
                    </div>
                    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-2xs text-[#c5d0c7]">
                      <span>
                        {formatNumber(spotlight.readMinutes)} دقیقه مطالعه
                        {spotlight.publishedAt ? ` · ${formatJalali(spotlight.publishedAt)}` : ""}
                      </span>
                      <Link
                        href={`/blog/${spotlight.slug}`}
                        className="font-bold text-[#eec888] transition-colors hover:text-white"
                      >
                        مطالعهٔ کامل راهنما ←
                      </Link>
                    </div>
                  </div>
                </article>
              ) : null}

              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gridArticles.map((article, idx) => (
                  <ArticleCard key={article.slug} article={article} priority={!showSpotlight && idx < 2} />
                ))}
              </div>
            </>
          );
        })()}

        {/* نوار اتصال مقالات به محاسبه‌گرهای رایگان مهندسی */}
        <section
          aria-labelledby="blog-tools-strip"
          className="mt-12 rounded-2xl border border-[#cfd6ca] bg-[#f7f8f4] p-5 sm:p-7"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="inline-flex items-center gap-1.5 text-2xs font-bold text-[#2D4831]">
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                ابزارهای رایگان محاسبه
              </p>
              <h2 id="blog-tools-strip" className="mt-1.5 text-lg font-bold text-[#111412]">
                قبل از ثبت استعلام، وزن و هزینهٔ سفارش را محاسبه کنید
              </h2>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-3">
              {[
                { label: "محاسبه‌گر وزن مقاطع", href: PUBLIC_ROUTES.calculator },
                { label: "محاسبه‌گر پروفیل", href: PUBLIC_ROUTES.profileCalculator },
                { label: "محاسبه‌گر ورق", href: PUBLIC_ROUTES.sheetCalculator },
              ].map((tool) => (
                <Link
                  key={tool.href}
                  href={tool.href}
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-lg border border-[#cfd6ca] bg-white px-4 py-2.5 text-xs font-semibold text-[#111412] transition-colors hover:border-[#24382F] hover:text-[#2D4831]"
                >
                  {tool.label} ←
                </Link>
              ))}
            </div>
          </div>
        </section>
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
