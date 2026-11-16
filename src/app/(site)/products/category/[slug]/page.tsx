import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { paramToSlug } from "@/lib/slug";
import { ProductCard } from "@/components/site/Cards";
import { Prose } from "@/components/ui/Prose";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getCategories, getCategoryBySlug } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { ProfileVisual } from "@/components/site/ProfileVisual";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const category = await getCategoryBySlug(slug);
  if (!category) {
    return { title: "گروه محصول یافت نشد", robots: { index: false, follow: false } };
  }
  return buildMetadata({
    title: category.seoTitle ?? `${category.name} | مشخصات، کاربرد و استعلام قیمت`,
    description:
      category.seoDescription ??
      (category.description ?? "").slice(0, 300) ??
      `مشاهدهٔ محصولات گروه ${category.name} در آهن آگرین همراه با مشخصات فنی و امکان استعلام قیمت.`,
    path: `/products/category/${category.slug}`,
    image: category.imageUrl,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = paramToSlug((await params).slug);
  const [category, categories, settings] = await Promise.all([
    getCategoryBySlug(slug),
    getCategories(),
    getSettings(),
  ]);
  if (!category) notFound();

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محصولات", href: "/products" },
    ...(category.parent ? [{ name: category.parent.name, href: `/products/category/${category.parent.slug}` }] : []),
    { name: category.name, href: `/products/category/${category.slug}` },
  ];

  const itemListJsonLd = category.products.length
    ? {
        "@context": "https://schema.org",
        "@type": "ItemList",
        name: category.name,
        itemListElement: category.products.slice(0, 20).map((product, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: product.name,
          url: `https://ahanagrin.ir/products/${product.slug}`,
        })),
      }
    : null;

  return (
    <>
      <PageHero
        eyebrow="گروه محصول"
        title={category.name}
        description={category.tagline ?? (category.description ?? "").slice(0, 200)}
        breadcrumbs={breadcrumbs}
        aside={
          <div className="rounded-xl border border-steel-200 bg-white px-4 py-3 text-xs shadow-card">
            <p className="text-2xs text-steel-400">تعداد محصول</p>
            <p className="mt-1 text-base font-semibold text-ink-950">
              {formatNumber(category.products.length)} محصول
            </p>
          </div>
        }
      />

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {category.products.length ? (
            <section aria-label="محصولات این گروه">
              <div className="grid gap-4 sm:grid-cols-2">
                {category.products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </section>
          ) : (
            <div className="rounded-2xl border border-dashed border-steel-300 p-10 text-center">
              <p className="text-sm text-steel-600">هنوز محصولی برای این گروه ثبت نشده است.</p>
              <p className="mt-2 text-xs text-steel-500">
                برای استعلام محصولات این گروه با واحد فروش تماس بگیرید یا{" "}
                <a href={PUBLIC_ROUTES.quote} className="link-underline">
                  فرم استعلام
                </a>{" "}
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
              <div className="mt-6 rounded-2xl border border-steel-200 p-5">
                <h3 className="text-sm font-semibold text-ink-900">مشخصاتی که در استعلام این گروه ثبت می‌شود</h3>
                <ul className="mt-3 grid gap-2 text-xs text-steel-600 sm:grid-cols-2">
                  {category.specFields.map((field) => (
                    <li key={field.id} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
                      {field.label}
                      {field.unit ? <span className="text-steel-400">({field.unit})</span> : null}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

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
                    className="rounded-lg border border-steel-300 px-3.5 py-2 text-xs text-steel-700 hover:border-ink-700"
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-steel-200 bg-gradient-to-b from-steel-50 to-white p-4">
              <ProfileVisual kind={category.iconKey} className="h-32 w-full" />
              <p className="mt-2 text-2xs leading-6 text-steel-500">
                تصویرسازی شماتیک مقطع — تصویر واقعی محصول پس از بارگذاری در پنل نمایش داده می‌شود.
              </p>
            </div>
            <div className="rounded-2xl bg-ink-950 p-5 text-white">
              <p className="text-sm font-semibold">استعلام قیمت {category.name}</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                مشخصات مقطع، ضخامت، طول و مقدار را بفرستید تا قیمت و شرایط تحویل برای همان سفارش اعلام شود.
              </p>
              <div className="mt-4 flex flex-col gap-2">
                <ButtonLink href={`/quote?category=${category.slug}`} size="sm">
                  ثبت استعلام
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.prices} variant="dark" size="sm">
                  صفحهٔ قیمت روز
                </ButtonLink>
              </div>
            </div>
            <div className="surface p-4">
              <p className="text-2xs text-steel-400">گروه‌های دیگر</p>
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

      <section className="border-t border-steel-200 bg-steel-50/50 py-12">
        <div className="container-page max-w-3xl">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={category.id}
            sourcePath={`/products/category/${category.slug}`}
            title={`استعلام ${category.name}`}
            description={settings.priceDisclaimer ?? "قیمت پس از بررسی مشخصات و مقدار سفارش اعلام می‌شود."}
          />
        </div>
      </section>

      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      {itemListJsonLd ? <JsonLd data={itemListJsonLd} /> : null}
    </>
  );
}
