import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { CategoryCard, ProductCard } from "@/components/site/Cards";
import { getCategories, getProducts } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { buildMetadata } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildMetadata({
    title: `کاتالوگ محصولات فولادی | ${settings.brandName}`,
    description:
      "فهرست گروه‌های محصولات آهن آگرین شامل پروفیل صنعتی و ساختمانی، قوطی پروفیل، ورق سیاه، روغنی، گالوانیزه و رنگی، تیرآهن، میلگرد، نبشی، ناودانی و لولهٔ فولادی.",
    path: "/products",
  });
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; page?: string }>;
}) {
  const params = await searchParams;
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const page = Number(params.page ?? 1) || 1;
  const activeCategory = categories.find((category) => category.slug === params.category);
  const products = await getProducts({
    page,
    pageSize: 12,
    categorySlug: activeCategory?.slug,
  });

  return (
    <>
      <PageHero
        eyebrow="کاتالوگ"
        title="محصولات فولادی آهن آگرین"
        description="گروه‌های محصول را انتخاب کنید و مشخصات فنی هر محصول را ببینید. قیمت‌ها بر اساس استعلام همان سفارش اعلام می‌شود."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "محصولات", href: "/products" },
        ]}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs text-steel-600 shadow-card">
            <p className="text-2xs text-steel-400">گروه‌های فعال</p>
            <p className="mt-1 text-base font-semibold text-ink-950">{formatNumber(categories.length)} گروه محصول</p>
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
        </section>

        <section className="mt-12" aria-labelledby="product-list">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-steel-200 pb-4">
            <div>
              <h2 id="product-list" className="text-lg">
                {activeCategory ? activeCategory.name : "همهٔ محصولات"}
              </h2>
              <p className="mt-1 text-xs text-steel-500">{formatNumber(products.total)} محصول در این فهرست</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <Link
                href="/products"
                className={`rounded-lg border px-3 py-1.5 text-2xs transition-colors ${
                  !activeCategory ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 text-steel-600 hover:border-steel-400"
                }`}
              >
                همه
              </Link>
              {categories.map((category) => (
                <Link
                  key={category.slug}
                  href={`/products?category=${category.slug}`}
                  className={`rounded-lg border px-3 py-1.5 text-2xs transition-colors ${
                    activeCategory?.slug === category.slug
                      ? "border-ink-900 bg-ink-950 text-white"
                      : "border-steel-300 text-steel-600 hover:border-steel-400"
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
            <div className="mt-8 rounded-2xl border border-dashed border-steel-300 p-10 text-center">
              <p className="text-sm text-steel-600">در این گروه محصولی برای نمایش ثبت نشده است.</p>
              <p className="mt-2 text-xs text-steel-500">
                برای استعلام محصولات این گروه،{" "}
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
                const query = new URLSearchParams();
                if (activeCategory) query.set("category", activeCategory.slug);
                if (pageNumber > 1) query.set("page", String(pageNumber));
                const href = `/products${query.size ? `?${query.toString()}` : ""}`;
                return (
                  <Link
                    key={pageNumber}
                    href={href}
                    aria-current={pageNumber === products.page ? "page" : undefined}
                    className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs ${
                      pageNumber === products.page
                        ? "border-ink-900 bg-ink-950 text-white"
                        : "border-steel-300 text-steel-600 hover:border-steel-400"
                    }`}
                  >
                    {formatNumber(pageNumber)}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </section>

        <p className="mt-10 rounded-xl border border-steel-200 bg-steel-50/60 p-4 text-xs leading-6 text-steel-600">
          {settings.priceDisclaimer ??
            "قیمت محصولات فولادی به تاریخ، مقدار سفارش، کارخانهٔ تولید و مقصد تحویل وابسته است. اعداد اعلام‌شده در این سایت مبنای قطعی فروش نیستند و پس از استعلام تأیید می‌شوند."}
        </p>
      </div>
    </>
  );
}
