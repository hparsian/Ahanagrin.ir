import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { paramToSlug } from "@/lib/slug";
import { ProductCard } from "@/components/site/Cards";
import { ProfileVisual } from "@/components/site/ProfileVisual";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Prose } from "@/components/ui/Prose";
import { Badge } from "@/components/ui/Field";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { displayPrice, getCategories, getProductBySlug, formatDimension } from "@/lib/catalog";
import { getSettings } from "@/lib/settings";
import { buildMetadata, breadcrumbJsonLd, productJsonLd } from "@/lib/seo";
import { AVAILABILITY_LABEL, AVAILABILITY_STYLE, PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber, truncate } from "@/lib/format";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد", robots: { index: false, follow: false } };
  return buildMetadata({
    title: product.seoTitle ?? `${product.name} | مشخصات فنی و استعلام قیمت`,
    description: product.seoDescription ?? truncate(product.description, 280),
    path: `/products/${product.slug}`,
    image: product.image?.url ?? null,
  });
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = paramToSlug((await params).slug);
  const [product, categories, settings] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getSettings(),
  ]);
  if (!product) notFound();

  const price = displayPrice(product, settings);
  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محصولات", href: "/products" },
    { name: product.category.name, href: `/products/category/${product.category.slug}` },
    { name: product.name, href: `/products/${product.slug}` },
  ];

  const specRows = product.specificationFields
    .map((field) => ({ ...field, value: product.specs[field.key] }))
    .filter((field) => field.value !== undefined && field.value !== null && field.value !== "");

  const coreDimensions = [
    { label: "ضخامت", value: formatDimension(product.thicknessMm) },
    { label: "طول", value: formatDimension(product.lengthMm) },
    { label: "عرض", value: formatDimension(product.widthMm) },
    { label: "ابعاد", value: product.dimensions },
  ].filter((item) => Boolean(item.value));

  const schemaProduct = productJsonLd({
    name: product.name,
    slug: product.slug,
    description: product.description,
    brand: product.brand,
    standard: product.standard,
    sku: product.id,
    images: product.images,
    priceMode: product.priceMode,
    priceAmount: product.priceAmount ? Number(product.priceAmount) : null,
    pricePublished: product.pricePublished,
    currency: settings.currency,
    availability: product.availability,
    categoryName: product.category.name,
  });

  return (
    <>
      <PageHero
        eyebrow={product.category.name}
        title={product.name}
        description={truncate(product.description, 180)}
        breadcrumbs={breadcrumbs}
      />

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="relative overflow-hidden rounded-2xl border border-steel-200 bg-gradient-to-b from-steel-50 to-steel-100/60">
              {product.image ? (
                <Image
                  src={product.image.url}
                  alt={product.image.alt}
                  width={720}
                  height={540}
                  className="h-full w-full object-cover"
                  priority
                />
              ) : (
                <ProfileVisual kind={product.category.iconKey} className="h-full min-h-[15rem] w-full" />
              )}
            </div>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-1 text-2xs ring-1 ring-inset ${AVAILABILITY_STYLE[product.availability]}`}>
                  {AVAILABILITY_LABEL[product.availability]}
                </span>
                {product.standard ? <Badge tone="steel">استاندارد {product.standard}</Badge> : null}
                {product.brand ? <Badge tone="steel">{product.brand}</Badge> : null}
              </div>

              <div className="rounded-2xl border border-steel-200 bg-white p-4">
                <p className="text-2xs text-steel-400">قیمت و شرایط</p>
                {price.kind === "price" ? (
                  <>
                    <p className="mt-1 text-xl font-bold text-ink-950">{price.text}</p>
                    <p className="mt-1 text-2xs text-steel-500">
                      آخرین به‌روزرسانی قیمت: {price.updatedAt ? formatJalali(price.updatedAt, true) : "—"}
                    </p>
                  </>
                ) : (
                  <>
                    <p className={`mt-1 text-sm font-semibold ${price.kind === "stale" ? "text-amber-700" : "text-ink-900"}`}>
                      {price.text}
                    </p>
                    {price.detail ? <p className="mt-1 text-2xs text-amber-600">{price.detail}</p> : null}
                  </>
                )}
                <p className="mt-2 text-2xs leading-5 text-steel-400">
                  واحد فروش: {product.unitOfSale}
                  {product.unitWeightKg ? ` · وزن نظری واحد: ${formatNumber(Number(product.unitWeightKg), 2)} کیلوگرم` : ""}
                </p>
                <div className="mt-4 grid gap-2">
                  <ButtonLink href={`/quote?product=${product.slug}`} className="w-full">
                    استعلام قیمت این محصول
                  </ButtonLink>
                  <ButtonLink href={`/pre-invoice?product=${product.slug}`} variant="outline" className="w-full">
                    درخواست پیش‌فاکتور
                  </ButtonLink>
                </div>
              </div>

              {coreDimensions.length ? (
                <dl className="grid grid-cols-2 gap-2">
                  {coreDimensions.map((item) => (
                    <div key={item.label} className="rounded-xl border border-steel-200 px-3 py-2">
                      <dt className="text-2xs text-steel-400">{item.label}</dt>
                      <dd className="mt-0.5 text-xs font-medium text-ink-900">{item.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>

          <section className="mt-8" aria-labelledby="description">
            <h2 id="description" className="text-lg">
              توضیحات محصول
            </h2>
            <div className="mt-3">
              <Prose content={product.description} />
            </div>
            {product.application ? (
              <>
                <h3 className="mt-6 text-base">کاربردها</h3>
                <div className="mt-2">
                  <Prose content={product.application} />
                </div>
              </>
            ) : null}
          </section>

          <section className="mt-8" aria-labelledby="specs">
            <h2 id="specs" className="text-lg">
              مشخصات فنی
            </h2>
            {specRows.length ? (
              <div className="mt-3 overflow-hidden rounded-xl border border-steel-200">
                <table className="w-full text-xs">
                  <caption className="sr-only">جدول مشخصات فنی {product.name}</caption>
                  <tbody className="divide-y divide-steel-100">
                    {specRows.map((row) => (
                      <tr key={row.key} className="odd:bg-steel-50/50">
                        <th scope="row" className="w-1/2 px-4 py-2.5 text-start font-medium text-steel-600">
                          {row.label}
                        </th>
                        <td className="px-4 py-2.5 text-ink-900">
                          {row.value}
                          {row.unit ? <span className="ms-1 text-steel-400">{row.unit}</span> : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-steel-50 p-4 text-xs leading-6 text-steel-500">
                مشخصات تفصیلی این محصول در حال تکمیل است؛ برای دریافت دیتاشیت یا مشخصات دقیق، استعلام ثبت کنید.
              </p>
            )}
            <p className="mt-3 text-2xs leading-6 text-steel-400">
              مشخصات جدول بر اساس الگوی فنی گروه «{product.category.name}» نمایش داده می‌شود. اگر مشخصه‌ای برای
              این محصول ثبت نشده باشد، نمایش داده نمی‌شود.
            </p>
          </section>

          {product.related.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="related">
              <h2 id="related" className="text-lg">
                محصولات مرتبط
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {product.related.slice(0, 4).map((item) => (
                  <ProductCard key={item.id} product={item} />
                ))}
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl bg-ink-950 p-5 text-white">
              <p className="text-sm font-semibold">نیاز به مشاورهٔ فنی دارید؟</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                انتخاب ضخامت، استاندارد و طول شاخه را با واحد فروش بررسی کنید تا سفارش متناسب با پروژه ثبت شود.
              </p>
              <div className="mt-4 grid gap-2">
                <ButtonLink href={PUBLIC_ROUTES.contact} variant="dark" size="sm">
                  اطلاعات تماس
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.calculator} variant="dark" size="sm">
                  محاسبه‌گر وزن
                </ButtonLink>
              </div>
            </div>

            <div className="surface p-4">
              <p className="text-2xs text-steel-400">همین گروه</p>
              <ul className="mt-2 space-y-1.5">
                {categories.map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/products/category/${category.slug}`}
                      className={`text-xs hover:text-ember-700 ${
                        category.slug === product.category.slug ? "font-medium text-ember-700" : "text-steel-600"
                      }`}
                    >
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {product.tags.length ? (
              <div className="surface p-4">
                <p className="text-2xs text-steel-400">برچسب‌ها</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {product.tags.map((tag) => (
                    <span key={tag} className="rounded-full bg-steel-100 px-2 py-0.5 text-2xs text-steel-600">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <section className="border-t border-steel-200 bg-steel-50/50 py-12">
        <div className="container-page max-w-3xl">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={product.category.id}
            defaultProductId={product.id}
            defaultProductName={product.name}
            sourcePath={`/products/${product.slug}`}
            title={`استعلام ${product.name}`}
            description="مقدار، طول و مقصد تحویل را مشخص کنید. قیمت نهایی پس از بررسی توسط واحد فروش اعلام می‌شود."
          />
        </div>
      </section>

      <JsonLd data={schemaProduct} />
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
    </>
  );
}
