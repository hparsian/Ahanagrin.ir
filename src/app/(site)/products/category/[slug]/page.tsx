import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getCategoryEditorial } from "@/lib/editorial-catalog";
import { reviewCategoryEditorial } from "@/lib/editorial-review";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import type { AvailabilityStatus } from "@prisma/client";
import { PageHero } from "@/components/site/PageHero";
import { encodePath, legacySlugBase, paramToSlug } from "@/lib/slug";
import { ProductCard } from "@/components/site/Cards";
import { Prose } from "@/components/ui/Prose";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getCategories, getCategoryBySlug, getProducts, type ProductSort } from "@/lib/catalog";
import { getLandingPages, getPublishedArticles } from "@/lib/content";
import { sheetCatalogGuide } from "@/lib/purchase-intent";
import { getSettings } from "@/lib/settings";
import { buildCategoryFaqs } from "@/lib/faq";
import { resolveArticleClusterContext, resolveCategoryClusterContext } from "@/lib/seo-clusters";
import { getCategoryImage, resolveCategoryImageAlt, resolveStoredMediaUrl } from "@/lib/category-media";
import { buildMetadata, collectionPageJsonLd, faqJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { FaqSection } from "@/components/site/FaqSection";
import { CompetitiveSpecMatrix } from "@/components/site/CompetitiveSpecMatrix";
import { TechnicalVisualCard } from "@/components/site/TechnicalVisualCard";
import { PriceTrendChart } from "@/components/site/PriceTrendChart";
import { getReferencePriceHistory } from "@/lib/price-history";

export const dynamic = "force-dynamic";

const ALLOWED_AVAILABILITY = new Set<AvailabilityStatus>(["IN_STOCK", "ORDER_ONLY"]);

function parseSort(value?: string): ProductSort {
  if (value === "name" || value === "newest") return value;
  return "featured";
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; availability?: string; standard?: string; sort?: string }>;
}): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const [category, query] = await Promise.all([getCategoryBySlug(slug), searchParams]);
  if (!category) {
    return { title: "گروه محصول یافت نشد", robots: { index: false, follow: false } };
  }
  const hasFacet = Boolean(query.q || query.availability || query.standard || query.sort);
  const clusterCtx = resolveCategoryClusterContext(category.slug);
  const defaultTitle =
    category.name.length > 35
      ? `${category.name} | مشخصات و استعلام`
      : `${category.name} | قیمت، مشخصات و کاربرد`;
  const reviewedSeo = reviewCategoryEditorial(category.slug, category.seoTitle, category.seoDescription);
  // slice روی رشتهٔ خالی هم رشتهٔ خالی برمی‌گرداند؛ بدون trim/|| توضیح متای دسته‌های بدون متن خالی می‌ماند.
  const descriptionText =
    reviewedSeo.seoDescription?.trim() ||
    (category.description ?? "").replace(/\s+/g, " ").trim().slice(0, 300) ||
    `مشاهدهٔ محصولات گروه ${category.name} در آهن آگرین همراه با مشخصات فنی و امکان استعلام قیمت.`;
  const fallbackMedia = getCategoryImage(category.iconKey, category.slug);
  const resolvedCategoryImage = resolveStoredMediaUrl(category.imageUrl, fallbackMedia.src);
  return buildMetadata({
    title: reviewedSeo.seoTitle ?? defaultTitle,
    description: descriptionText,
    path: `/products/category/${category.slug}`,
    image: resolvedCategoryImage,
    imageAlt: resolveCategoryImageAlt(
      resolvedCategoryImage, category.imageUrl, category.imageAlt, `${category.name} — ${fallbackMedia.alt}`,
    ),
    noindex: hasFacet,
    keywords: clusterCtx.keywords,
  });
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string; availability?: string; standard?: string; sort?: string }>;
}) {
  const slug = paramToSlug((await params).slug);
  const query = await searchParams;
  const q = (query.q ?? "").trim().slice(0, 80);
  const availability = ALLOWED_AVAILABILITY.has(query.availability as AvailabilityStatus)
    ? (query.availability as AvailabilityStatus)
    : undefined;
  const standard = (query.standard ?? "").trim() || undefined;
  const sort = parseSort(query.sort);
  const hasFacet = Boolean(q || availability || standard || sort !== "featured");

  const [category, categories, settings, landings, articles] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getSettings(),
    getLandingPages(),
    getPublishedArticles(20),
  ]);
  if (!category) {
    // نامک قدیمی با پسوند ترتیبی (`-1`/`-2`/`-3`) → تغییر مسیر دائم به نامک پایه
    const baseSlug = legacySlugBase(slug);
    if (baseSlug) {
      const canonicalCategory = await getCategoryBySlug(baseSlug);
      if (canonicalCategory) permanentRedirect(encodePath(`/products/category/${canonicalCategory.slug}`));
    }
    notFound();
  }

  const [filteredResult, referencePriceHistory] = await Promise.all([
    hasFacet
      ? getProducts({
          categorySlug: category.slug,
          q: q || undefined,
          availability,
          standard,
          sort,
          pageSize: 48,
        })
      : Promise.resolve({ items: category.products, total: category.products.length }),
    settings.pricesEnabled ? getReferencePriceHistory([category.slug]) : Promise.resolve(null),
  ]);

  const visibleProducts = filteredResult.items;

  // خوشه‌بندی محتوای مرتبط (Topic Cluster Hub Linking) با حفظ اولویت اسلاگ مستقیم و هاب خوشه
  const clusterCtx = resolveCategoryClusterContext(category.slug);
  const landingBySlug = new Map(landings.map((lp) => [lp.slug, lp]));
  const priceGuide = sheetCatalogGuide.get(category.slug);
  const orderedRecommended = clusterCtx.recommendedLandingSlugs
    .map((s) => landingBySlug.get(s))
    .filter((lp): lp is NonNullable<typeof lp> => Boolean(lp));
  const orderedRecommendedSet = new Set(orderedRecommended.map((lp) => lp.slug));
  const explicitCategoryLandings = landings.filter(
    (lp) => lp.relatedCategorySlugs.includes(category.slug) && !orderedRecommendedSet.has(lp.slug),
  );
  const relatedLandings = [...orderedRecommended, ...explicitCategoryLandings].slice(0, 6);
  const relatedArticleSlugs = new Set(relatedLandings.flatMap((lp) => lp.relatedArticleSlugs));
  const relatedArticles = articles
    .filter((article) => {
      if (relatedArticleSlugs.has(article.slug)) return true;
      if (!clusterCtx.clusterDef) return false;
      const artCluster = resolveArticleClusterContext({
        cluster: article.cluster,
        tags: article.tags,
        title: article.title,
      });
      return artCluster.clusterDef?.key === clusterCtx.clusterDef.key;
    })
    .slice(0, 3);

  const categoryFaqs = buildCategoryFaqs({
    categoryName: category.name,
    shortName: category.shortName,
    productCount: category.products.length,
    standards: category.standards,
    specFieldLabels: category.specFields.map((f) => f.label),
    sampleProducts: category.products,
    settings,
  });

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محصولات", href: "/products" },
    ...(category.parent ? [{ name: category.parent.name, href: `/products/category/${category.parent.slug}` }] : []),
    { name: category.name, href: `/products/category/${category.slug}` },
  ];

  const categoryPath = `/products/category/${category.slug}`;
  const fallbackMedia = getCategoryImage(category.iconKey, category.slug);
  const categoryMediaSrc = resolveStoredMediaUrl(category.imageUrl, fallbackMedia.src);
  const categoryMediaAlt = resolveCategoryImageAlt(
    categoryMediaSrc, category.imageUrl, category.imageAlt, `${category.name} — ${fallbackMedia.alt}`,
  );

  return (
    <>
      <PageHero
        eyebrow="گروه محصول"
        title={slug === "نبشی-و-ناودانی" ? "نبشی و ناودانی | مقایسه ابعاد و وزن" : slug === "میلگرد" ? "میلگرد آجدار | انتخاب قطر و گرید" : slug === "لوله-فولادی" ? "لوله فولادی درزدار و بدون درز" : category.name}
        description={category.tagline ?? (category.description ?? "").slice(0, 200)}
        breadcrumbs={breadcrumbs}
        stat={{ label: "تعداد محصول", value: `${formatNumber(category.products.length)} محصول` }}
      />

      {slug === "نبشی-و-ناودانی" && !hasFacet && (
        <section className="container-page pt-5 leading-8">
          <h2 className="font-bold">در سفارش نبشی و ناودانی چه ابعادی را بنویسیم؟</h2>
          <p>برای <Link className="underline" href="/products/نبشی-50x50-ضخامت-5">نبشی ۵۰×۵۰×۵</Link> هر دو بال و ضخامت مشخص است. اما در عنوان <Link className="underline" href="/products/ناودانی-10">ناودانی ۱۰</Link> فقط ارتفاع اسمی را می‌دانیم. برای مثال اگر فضای نصب از پشت جان تا لبه بال ۵۲ میلی‌متر باشد، بال ۵۵ میلی‌متری جا نمی‌شود. پیش از خرید، عرض بال، سری و رواداری ابعاد را بخواهید.</p>
          <Link className="underline" href="/blog/تفاوت-ناودانی-upn-و-upe">مقایسه ناودانی بال موازی و شیبدار با مثال خرید</Link>
        </section>
      )}
      {slug === "میلگرد" && !hasFacet && (
        <section className="container-page pt-5 leading-8">
          <h2 className="font-bold">چطور سفارش چند سایز میلگرد را تفکیک کنیم؟</h2>
          <p>برای هر قطر و گرید نقشه یک ردیف بسازید. مثلاً ۴۰ شاخه <Link className="underline" href="/products/میلگرد-آجدار-12-a2">میلگرد ۱۲ گرید A2</Link> و ۳۰ شاخه <Link className="underline" href="/products/میلگرد-آجدار-16-a3">میلگرد ۱۶ گرید A3</Link> با طول ۱۲ متر، به ترتیب ۴۸۰ و ۳۶۰ متر هستند. اعلام مجموع ۸۴۰ متر به تنهایی سهم هر سایز را مشخص نمی‌کند. مدارک را برای هر ردیف جدا کنترل کنید.</p>
          <Link className="underline" href="/blog/پلاک-بندیل-و-گواهی-میلگرد">راهنمای خواندن پلاک بندیل و گواهی میلگرد</Link>
        </section>
      )}
      {slug === "لوله-فولادی" && !hasFacet && (
        <section className="container-page pt-5 leading-8">
          <h2 className="font-bold">چطور دو پیشنهاد لوله فولادی را مقایسه کنیم؟</h2>
          <p>ابتدا روش تولید مجاز و گرید را از نقشه بردارید. سپس قطر بیرونی، ضخامت دیواره و نوع انتهای شاخه‌ها را تطبیق دهید. برای مثال، اگر ۳۰ متر لوله در پنج قطعه یکپارچه ۶ متری لازم دارید، ده شاخه ۳ متری با همان متراژ نیاز شما را برآورده نمی‌کند.</p>
          <Link className="underline" href="/blog/راهنمای-رده-و-قطر-لوله">محاسبه قطر داخلی و وزن هر متر لوله</Link>
        </section>
      )}
      {priceGuide && !hasFacet && landingBySlug.has(priceGuide.slug) ? (
        <div className="container-page pt-5">
          <Link className="inline-block text-sm font-semibold text-[#C2410C] underline underline-offset-4" href={`/${priceGuide.slug}`}>
            {priceGuide.label}
          </Link>
        </div>
      ) : null}

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          {category.products.length > 0 ? (
            <form
              action={categoryPath}
              method="get"
              className="mb-6 grid gap-2.5 rounded-2xl border border-steel-200 bg-white p-3.5 sm:grid-cols-12"
            >
              <div className={category.standards.length > 1 ? "sm:col-span-4" : "sm:col-span-5"}>
                <label htmlFor="cat-q" className="sr-only">
                  جست‌وجو در این گروه
                </label>
                <input
                  id="cat-q"
                  name="q"
                  defaultValue={q}
                  placeholder={`جست‌وجو در ${category.shortName ?? category.name} (ابعاد، کد، نام)`}
                  className="field px-3 py-2 text-xs"
                />
              </div>
              <div className={category.standards.length > 1 ? "sm:col-span-2" : "sm:col-span-3"}>
                <label htmlFor="cat-avail" className="sr-only">
                  وضعیت تأمین
                </label>
                <select
                  id="cat-avail"
                  name="availability"
                  defaultValue={availability ?? ""}
                  className="field px-2.5 py-2 text-xs"
                >
                  <option value="">همهٔ وضعیت‌ها</option>
                  <option value="IN_STOCK">موجود در انبار</option>
                  <option value="ORDER_ONLY">سفارشی</option>
                </select>
              </div>
              {category.standards.length > 1 ? (
                <div className="sm:col-span-2">
                  <label htmlFor="cat-std" className="sr-only">
                    استاندارد
                  </label>
                  <select
                    id="cat-std"
                    name="standard"
                    defaultValue={standard ?? ""}
                    className="field px-2.5 py-2 text-xs"
                  >
                    <option value="">همهٔ استانداردها</option>
                    {category.standards.map((std) => (
                      <option key={std} value={std}>
                        {std}
                      </option>
                    ))}
                  </select>
                </div>
              ) : null}
              <div className="sm:col-span-2">
                <label htmlFor="cat-sort" className="sr-only">
                  مرتب‌سازی
                </label>
                <select
                  id="cat-sort"
                  name="sort"
                  defaultValue={sort}
                  className="field px-2.5 py-2 text-xs"
                >
                  <option value="featured">پیشنهادی</option>
                  <option value="name">الفبا</option>
                  <option value="newest">جدیدترین</option>
                </select>
              </div>
              <div className="flex gap-1.5 sm:col-span-2">
                <button
                  type="submit"
                  className="btn btn-primary min-h-9 flex-1 px-3 py-2 text-xs"
                >
                  فیلتر
                </button>
                {hasFacet ? (
                  <Link
                    href={categoryPath}
                    className="flex items-center justify-center rounded-xl border border-steel-300 px-2.5 py-2 text-xs text-steel-600 hover:border-ink-700"
                  >
                    حذف
                  </Link>
                ) : null}
              </div>
            </form>
          ) : null}

          {visibleProducts.length ? (
            <section aria-label="محصولات این گروه">
              <div className="grid gap-4 sm:grid-cols-2">
                {visibleProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-steel-300 bg-white p-10 text-center">
              <p className="text-sm text-steel-600">
                {hasFacet
                  ? "محصولی با این مشخصات در این گروه یافت نشد."
                  : "هنوز محصولی برای این گروه ثبت نشده است."}
              </p>
              <p className="mt-2 text-xs text-steel-500">
                برای استعلام محصولات این گروه با واحد فروش تماس بگیرید یا{" "}
                <Link href={`/quote?category=${category.slug}`} rel="nofollow" className="link-underline">
                  فرم استعلام
                </Link>{" "}
                را پر کنید.
              </p>
            </div>
          )}

          <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="category-info">
            <h2 id="category-info" className="text-xl">
              دربارهٔ {category.name}
            </h2>
            <div className="mt-4">
              <Prose content={category.description ?? ""} />
            </div>
            {category.specFields.length ? (
              <div className="mt-6 rounded-2xl border border-steel-200 bg-white p-5">
                <h3 className="text-sm font-semibold text-ink-900">مشخصاتی که در استعلام این گروه ثبت می‌شود</h3>
                <ul className="mt-3 grid gap-2 text-xs text-steel-600 sm:grid-cols-2">
                  {category.specFields.map((field) => (
                    <li key={field.id} className="flex items-center gap-2">
                      <span className="h-[1.5px] w-3 bg-ember-500" aria-hidden="true" />
                      {field.label}
                      {field.unit ? <span className="text-steel-400">({field.unit})</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <CompetitiveSpecMatrix slug={category.slug} />

          {referencePriceHistory ? (
            <PriceTrendChart
              title={`نمودار نرخ‌های ثبت‌شدهٔ ${category.shortName ?? category.name}`}
              series={referencePriceHistory}
              quoteHref={`/quote?category=${encodeURIComponent(category.slug)}`}
            />
          ) : (
            <div className="mt-8 rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs leading-6 text-steel-600">
              {settings.pricesEnabled
                ? `نمودار روند تغییرات قیمت ${category.shortName ?? category.name} فعال است و پس از ثبت حداقل ۲ روز متوالی نرخ منتشرشده، به‌صورت خودکار نمایش داده می‌شود.`
                : `نمودار تاریخچهٔ قیمت ${category.shortName ?? category.name} پس از فعال‌سازی نمایش قیمت‌های روز و ثبت حداقل ۲ روز متوالی نرخ منتشرشده فعال می‌شود.`}
            </div>
          )}

          {relatedLandings.length || relatedArticles.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="category-guides">
              <h2 id="category-guides" className="text-lg">
                راهنماها و مطالب فنی مرتبط با {category.shortName ?? category.name}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {relatedLandings.map((lp) => (
                  <Link
                    key={lp.slug}
                    href={`/${lp.slug}`}
                    className="rounded-xl border border-steel-200 bg-white p-4 transition-colors hover:border-ember-400"
                  >
                    <p className="text-2xs text-ember-700">راهنمای تخصصی</p>
                    <p className="mt-1 text-sm font-semibold text-ink-950">{lp.title}</p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-steel-500">{lp.summary}</p>
                  </Link>
                ))}
                {relatedArticles.map((art) => (
                  <Link
                    key={art.slug}
                    href={`/blog/${art.slug}`}
                    className="rounded-xl border border-steel-200 bg-white p-4 transition-colors hover:border-ember-400"
                  >
                    <p className="text-2xs font-semibold text-steel-500">مقالهٔ آموزشی</p>
                    <p className="mt-1 text-sm font-semibold text-ink-950">{art.title}</p>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-6 text-steel-500">{art.excerpt}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {category.children.length ? (
            <section className="mt-10" aria-labelledby="subcategories">
              <h2 id="subcategories" className="text-lg">
                زیرگروه‌ها
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {category.children.map((child) => (
                  <Link
                    key={child.id}
                    href={`/products/category/${child.slug}`}
                    className="rounded-lg border border-steel-300 bg-white px-3.5 py-2 text-xs text-steel-700 hover:border-ink-700"
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          <EditorialGuide guide={getCategoryEditorial(slug)} headingId="page-editorial-guide" />

          <FaqSection
            items={categoryFaqs}
            headingId="category-faq-heading"
            title={`پرسش‌های متداول دربارهٔ ${category.name}`}
          />
        </div>

        <aside className="min-w-0 lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <figure className="overflow-hidden rounded-2xl border border-steel-200 bg-white">
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1E2228]">
                {categoryMediaSrc ? (
                  <Image
                    src={categoryMediaSrc}
                    alt={categoryMediaAlt}
                    fill
                    priority
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 1024px) 100vw, 32vw"
                    className="object-cover"
                  />
                ) : (
                  <TechnicalVisualCard
                    kind={fallbackMedia.visualKind}
                    badge="نقشهٔ فنی دسته"
                    title={slug === "لوله-فولادی" ? "لوله فولادی درزدار و بدون درز" : category.name}
                    subtitle="تصویر محصول پس از تأیید کالای واقعی افزوده می‌شود"
                    tone="dark"
                    className="h-full w-full"
                  />
                )}
              </div>
              <figcaption className="border-t border-steel-200 bg-white px-4 py-2.5 text-2xs leading-6 text-steel-600">
                {categoryMediaAlt}
              </figcaption>
            </figure>
            <div className="rounded-md border border-white/10 border-t-2 border-t-[#F26B1D] bg-[#15181C] p-5 text-white">
              <p className="text-sm font-semibold">استعلام قیمت {category.name}</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                مشخصات مقطع، ضخامت، طول و مقدار را بفرستید تا قیمت و شرایط تحویل برای همان سفارش اعلام شود.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <ButtonLink href={`/quote?category=${category.slug}`} rel="nofollow" size="sm">
                  ثبت استعلام
                </ButtonLink>
                <ButtonLink href={clusterCtx.clusterDef?.calculatorHref ?? PUBLIC_ROUTES.calculator} variant="dark" size="sm">
                  محاسبه‌گر وزن مقاطع
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.prices} variant="dark" size="sm">
                  صفحهٔ قیمت روز
                </ButtonLink>
              </div>
            </div>
            <div className="surface p-4">
              <p className="text-2xs font-semibold text-steel-500">گروه‌های دیگر</p>
              <ul className="mt-2 space-y-1.5">
                {categories
                  .filter((item) => item.slug !== category.slug)
                  .slice(0, 8)
                  .map((item) => (
                    <li key={item.id}>
                      <Link href={`/products/category/${item.slug}`} className="text-xs text-steel-600 hover:text-ember-700">
                        {item.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <section className="border-t border-steel-200 bg-white/80 py-12">
        <div className="container-page max-w-3xl">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={category.id}
            sourcePath={categoryPath}
            title={`استعلام ${category.name}`}
            description={settings.priceDisclaimer ?? "قیمت پس از بررسی مشخصات و مقدار سفارش اعلام می‌شود."}
          />
        </div>
      </section>

      <JsonLd
        id="category-collection-schema"
        data={collectionPageJsonLd({
          name: category.name,
          description: category.seoDescription ?? category.tagline ?? category.description ?? category.name,
          path: categoryPath,
          image: categoryMediaSrc,
          imageAlt: categoryMediaAlt,
          items: category.products.map((p) => ({ name: p.name, href: `/products/${p.slug}` })),
        })}
      />
      {categoryFaqs.length ? <JsonLd data={faqJsonLd(categoryFaqs)} id="category-faq-schema" /> : null}
    </>
  );
}
