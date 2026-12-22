import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Link from "next/link";
import type { AvailabilityStatus } from "@prisma/client";
import { PageHero } from "@/components/site/PageHero";
import { CategoryCard, ProductCard } from "@/components/site/Cards";
import { getCategories, getProducts, type ProductSort } from "@/lib/catalog";
import { getCategoryImage, PAGE_MEDIA, resolveCategoryImageAlt, resolveStoredMediaUrl } from "@/lib/category-media";
import { getSettings } from "@/lib/settings";
import { buildMetadata, collectionPageJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

const ALLOWED_AVAILABILITY = new Set<AvailabilityStatus>(["IN_STOCK", "ORDER_ONLY"]);

function parseSort(value?: string): ProductSort {
  if (value === "name" || value === "newest") return value;
  return "featured";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; availability?: string; sort?: string; page?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFacet = Boolean(params.q || params.availability || params.sort || (Number(params.page ?? 1) || 1) > 1);
  let validCategorySlug: string | null = null;
  let matchedCategoryImage: string | null = null;
  let matchedCategoryAlt: string | null = null;
  if (params.category && !hasFacet) {
    const categories = await getCategories();
    const matched = categories.find((c) => c.slug === params.category);
    if (matched) {
      validCategorySlug = matched.slug;
      const catMedia = getCategoryImage(matched.iconKey, matched.slug);
      matchedCategoryImage = resolveStoredMediaUrl(matched.imageUrl, catMedia.src);
      matchedCategoryAlt = resolveCategoryImageAlt(
        matchedCategoryImage, matched.imageUrl, matched.imageAlt, `${matched.name} — ${catMedia.alt}`,
      );
    }
  }
  const isPaginationOnly =
    (Number(params.page ?? 1) || 1) > 1 && !params.q && !params.availability && !params.sort;
  const meta = buildMetadata({
    title: "کاتالوگ محصولات فولادی | مشخصات و استعلام قیمت",
    description:
      "فهرست گروه‌های محصولات آهن آگرین شامل پروفیل صنعتی و ساختمانی، قوطی پروفیل، ورق سیاه، روغنی، گالوانیزه و رنگی، تیرآهن، میلگرد، نبشی، ناودانی و لولهٔ فولادی.",
    path: validCategorySlug ? `/products/category/${validCategorySlug}` : "/products",
    image: matchedCategoryImage ?? PAGE_MEDIA.products.src,
    imageAlt: matchedCategoryAlt ?? PAGE_MEDIA.products.alt,
    keywords: [
      "کاتالوگ ورق و پروفیل",
      "خرید قوطی پروفیل ۴۰×۴۰",
      "انواع ورق سیاه و روغنی",
      "ورق گالوانیزه و رنگی",
      "ورق استیل ۳۰۴ نگیر",
      "پروفیل سبک و صنعتی",
      "پروفیل استیل و گالوانیزه",
      "فلاشینگ و ورق شیروانی",
    ],
    noindex: hasFacet,
  });
  return isPaginationOnly ? { ...meta, robots: { index: false, follow: true } } : meta;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string; availability?: string; sort?: string; page?: string }>;
}) {
  const params = await searchParams;
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const q = (params.q ?? "").trim().slice(0, 80);
  const availability = ALLOWED_AVAILABILITY.has(params.availability as AvailabilityStatus)
    ? (params.availability as AvailabilityStatus)
    : undefined;
  const sort = parseSort(params.sort);
  const activeCategory = categories.find((category) => category.slug === params.category);

  const products = await getProducts({
    page,
    pageSize: 12,
    categorySlug: activeCategory?.slug,
    q: q || undefined,
    availability,
    sort,
  });

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محصولات", href: "/products" },
  ];

  function buildFilterHref(overrides: Record<string, string | undefined>) {
    const next = new URLSearchParams();
    const cat = "category" in overrides ? overrides.category : activeCategory?.slug;
    const nextQ = "q" in overrides ? overrides.q : q || undefined;
    const nextAvail = "availability" in overrides ? overrides.availability : availability;
    const nextSort = "sort" in overrides ? overrides.sort : sort !== "featured" ? sort : undefined;
    const nextPage = "page" in overrides ? overrides.page : undefined;
    if (cat) next.set("category", cat);
    if (nextQ) next.set("q", nextQ);
    if (nextAvail) next.set("availability", nextAvail);
    if (nextSort && nextSort !== "featured") next.set("sort", nextSort);
    if (nextPage && nextPage !== "1") next.set("page", nextPage);
    return `/products${next.size ? `?${next.toString()}` : ""}`;
  }

  return (
    <>
      <PageHero
        eyebrow="کاتالوگ"
        title="محصولات فولادی آهن آگرین"
        description="گروه محصول و مشخصات مورد نظر را انتخاب و فیلتر کنید. قیمت‌ها بر اساس استعلام همان سفارش اعلام می‌شود."
        breadcrumbs={breadcrumbs}
        imageSrc={PAGE_MEDIA.products.src}
        imageAlt={PAGE_MEDIA.products.alt}
        aside={
          <div className="rounded-xl border border-white/20 bg-[#0c1613]/75 px-4 py-3 text-xs text-[#d5ded6] backdrop-blur-sm tabular-nums">
            <p className="text-2xs text-[#eec888]">گروه‌های فعال</p>
            <p className="mt-1 text-base font-bold text-white">{formatNumber(categories.length)} گروه محصول</p>
          </div>
        }
      />

      <div className="container-page py-10">
        <section aria-labelledby="category-list">
          <h2 id="category-list" className="text-lg">
            گروه‌های محصول
          </h2>
          <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-2 rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs">
            <span className="font-semibold text-ink-900">راهنماهای تخصصی و محاسبه:</span>
            {[
              { label: "خرید پروفیل", href: "/خرید-پروفیل" },
              { label: "مرجع قیمت ورق فولادی", href: "/قیمت-ورق-فولادی" },
              { label: "ورق روغنی", href: "/ورق-روغنی" },
              { label: "ورق اسیدشویی", href: "/ورق-اسیدشویی" },
              { label: "تفاوت انواع پروفیل", href: "/تفاوت-انواع-پروفیل" },
              { label: "محاسبه‌گر پروفیل", href: PUBLIC_ROUTES.profileCalculator },
              { label: "محاسبه‌گر ورق", href: PUBLIC_ROUTES.sheetCalculator },
              { label: "محاسبه‌گر وزن آهن‌آلات", href: PUBLIC_ROUTES.calculator },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-lg border border-steel-200 bg-steel-50/70 px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-12" aria-labelledby="product-list">
          <div className="flex flex-col gap-4 border-b border-steel-200 pb-5">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="product-list" className="text-lg">
                  {activeCategory ? activeCategory.name : "همهٔ محصولات"}
                </h2>
                <p className="mt-1 text-xs text-steel-500 tabular-nums">
                  {formatNumber(products.total)} محصول در این فهرست
                  {q ? ` · جست‌وجو: «${q}»` : ""}
                </p>
              </div>
              {activeCategory ? (
                <Link
                  href={`/products/category/${activeCategory.slug}`}
                  className="text-xs font-medium text-ember-700 hover:underline"
                >
                  مشاهدهٔ صفحهٔ تخصصی {activeCategory.shortName ?? activeCategory.name} ←
                </Link>
              ) : null}
            </div>

            {/* فیلتر و جست‌وجوی پیشرفته کاتالوگ */}
            <form action="/products" method="get" className="grid gap-2.5 rounded-2xl border border-steel-200 bg-white p-3.5 sm:grid-cols-12">
              {activeCategory ? <input type="hidden" name="category" value={activeCategory.slug} /> : null}
              <div className="sm:col-span-5">
                <label htmlFor="catalog-q" className="sr-only">
                  جست‌وجو بر اساس نام، سایز یا کد SKU
                </label>
                <input
                  id="catalog-q"
                  name="q"
                  defaultValue={q}
                  placeholder="جست‌وجوی نام، سایز (مثلاً ۴۰×۴۰)، استاندارد یا کد SKU"
                  className="w-full rounded-xl border border-steel-300 bg-white px-3.5 py-2 text-xs text-ink-900 placeholder:text-steel-400 focus:border-ember-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-3">
                <label htmlFor="catalog-avail" className="sr-only">
                  وضعیت موجودی
                </label>
                <select
                  id="catalog-avail"
                  name="availability"
                  defaultValue={availability ?? ""}
                  className="w-full rounded-xl border border-steel-300 bg-white px-3 py-2 text-xs text-ink-900 focus:border-ember-500 focus:outline-none"
                >
                  <option value="">همهٔ وضعیت‌های تأمین</option>
                  <option value="IN_STOCK">فقط موجود در انبار</option>
                  <option value="ORDER_ONLY">سفارشی / تأمین از بازار</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="catalog-sort" className="sr-only">
                  مرتب‌سازی
                </label>
                <select
                  id="catalog-sort"
                  name="sort"
                  defaultValue={sort}
                  className="w-full rounded-xl border border-steel-300 bg-white px-3 py-2 text-xs text-ink-900 focus:border-ember-500 focus:outline-none"
                >
                  <option value="featured">پیشنهادی</option>
                  <option value="name">حروف الفبا</option>
                  <option value="newest">جدیدترین</option>
                </select>
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-ink-950 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-ink-900"
                >
                  اعمال
                </button>
                {q || availability || sort !== "featured" || activeCategory ? (
                  <Link
                    href="/products"
                    className="flex items-center justify-center rounded-xl border border-steel-300 px-3 py-2 text-xs text-steel-600 hover:border-ink-700"
                  >
                    حذف
                  </Link>
                ) : null}
              </div>
            </form>

            {/* تب گروه‌ها */}
            <div className="flex flex-wrap gap-1.5">
              <Link
                href={buildFilterHref({ category: undefined, page: "1" })}
                className={`rounded-lg border px-3 py-1.5 text-2xs transition-colors ${
                  !activeCategory
                    ? "border-ink-900 bg-ink-950 text-white"
                    : "border-steel-300 bg-white text-steel-600 hover:border-steel-400"
                }`}
              >
                همه
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={buildFilterHref({ category: category.slug, page: "1" })}
                  className={`rounded-lg border px-3 py-1.5 text-2xs transition-colors ${
                    activeCategory?.slug === category.slug
                      ? "border-ink-900 bg-ink-950 text-white"
                      : "border-steel-300 bg-white text-steel-600 hover:border-steel-400"
                  }`}
                >
                  {category.shortName ?? category.name}
                </Link>
              ))}
            </div>
          </div>

          {products.items.length ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-steel-300 bg-white p-10 text-center">
              <p className="text-sm text-steel-600">محصولی مطابق این فیلتر یافت نشد.</p>
              <p className="mt-2 text-xs text-steel-500">
                فیلترها را تغییر دهید یا برای استعلام مستقیم،{" "}
                <Link href={PUBLIC_ROUTES.quote} className="link-underline">
                  فرم استعلام
                </Link>{" "}
                را تکمیل کنید.
              </p>
            </div>
          )}

          {products.totalPages > 1 ? (
            <nav aria-label="صفحه‌بندی محصولات" className="mt-8 flex items-center justify-center gap-2">
              {Array.from({ length: products.totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <Link
                    key={pageNumber}
                    href={buildFilterHref({ page: String(pageNumber) })}
                    aria-current={pageNumber === products.page ? "page" : undefined}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs tabular-nums ${
                      pageNumber === products.page
                        ? "border-ink-900 bg-ink-950 text-white"
                        : "border-steel-300 bg-white text-steel-600 hover:border-steel-400"
                    }`}
                  >
                    {formatNumber(pageNumber)}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </section>

        <p className="mt-10 rounded-xl border border-steel-200 bg-white p-4 text-xs leading-6 text-steel-600">
          {settings.priceDisclaimer ??
            "قیمت محصولات فولادی به تاریخ، مقدار سفارش، کارخانهٔ تولید و مقصد تحویل وابسته است. اعداد اعلام‌شده در این سایت مبنای قطعی فروش نیستند و پس از استعلام تأیید می‌شوند."}
        </p>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/products")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        data={collectionPageJsonLd({
          name: activeCategory ? activeCategory.name : "کاتالوگ محصولات فولادی آهن آگرین",
          description: "فهرست محصولات فولادی آهن آگرین با مشخصات فنی و امکان استعلام قیمت.",
          path: activeCategory ? `/products/category/${activeCategory.slug}` : "/products",
          image: activeCategory
            ? resolveStoredMediaUrl(activeCategory.imageUrl, getCategoryImage(activeCategory.iconKey, activeCategory.slug).src)
            : PAGE_MEDIA.products.src,
          imageAlt: activeCategory
            ? `${activeCategory.name} — ${getCategoryImage(activeCategory.iconKey, activeCategory.slug).alt}`
            : PAGE_MEDIA.products.alt,
          items: products.items.map((item) => ({ name: item.name, href: `/products/${item.slug}` })),
        })}
      />
    </>
  );
}
