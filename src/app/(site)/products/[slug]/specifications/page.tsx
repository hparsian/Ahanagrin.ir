import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { PriceTrendChart } from "@/components/site/PriceTrendChart";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { VatPriceToggle } from "@/components/ui/VatPriceToggle";
import { isMarketPriceSource } from "@/lib/market-price-labels";
import { displayPrice, formatDimension, getProductBySlug } from "@/lib/catalog";
import { AVAILABILITY_LABEL, PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, truncate } from "@/lib/format";
import { getProductPriceHistories } from "@/lib/price-history";
import { getSettings } from "@/lib/settings";
import { getProductMedia, isLegacySharedImage } from "@/lib/category-media";
import { encodePath, legacySlugBase, paramToSlug } from "@/lib/slug";
import { absoluteUrl, buildMetadata, productJsonLd, webPageJsonLd } from "@/lib/seo";

export const dynamic = "force-dynamic";

function specsOfText(productName: string) {
  return `مشخصات فنی ${productName}`;
}

function trimAtWord(text: string, max: number): string {
  const clean = text.trim();
  if (clean.length <= max) return clean;
  const sliced = clean.slice(0, max);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > max * 0.6 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد", robots: { index: false, follow: false } };
  const details = [
    product.standard ? `استاندارد ${product.standard}` : null,
    product.dimensions,
    product.thicknessMm ? `ضخامت ${formatDimension(product.thicknessMm)}` : null,
  ].filter(Boolean).join("، ");
  const metaUpdatedAt = product.updatedAt ?? product.priceUpdatedAt;
  const fallbackMedia = getProductMedia(product);
  const validImages = product.images.filter((img) => img.url && !isLegacySharedImage(img.url));
  const ogImage = validImages[0]?.url ?? fallbackMedia.src ?? null;
  const ogAlt = validImages[0]?.alt ?? fallbackMedia.alt ?? product.name;
  return buildMetadata({
    title: `مشخصات فنی ${trimAtWord(product.name, 38)}`,
    description: truncate(
      `${specsOfText(product.name)}${details ? ` (${details})` : ""}: جدول کامل خواص، ابعاد، وزن، تنوع‌ها و نمودار قیمت.${metaUpdatedAt ? ` آخرین به‌روزرسانی: ${formatJalali(metaUpdatedAt)}.` : ""}`,
      160,
    ),
    path: `/products/${product.slug}/specifications`,
    image: ogImage,
    imageAlt: ogAlt,
    keywords: [`مشخصات فنی ${product.name}`, `خواص ${product.name}`, product.category.name, "جدول مشخصات فنی"],
  });
}

export default async function ProductSpecificationsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const slug = paramToSlug((await params).slug);
  const [product, settings] = await Promise.all([getProductBySlug(slug), getSettings()]);
  if (!product) {
    const baseSlug = legacySlugBase(slug);
    if (baseSlug) {
      const canonical = await getProductBySlug(baseSlug);
      if (canonical) permanentRedirect(encodePath(`/products/${canonical.slug}/specifications`));
    }
    notFound();
  }

  const primaryVariant = product.variants.find((variant) => variant.isDefault) ?? product.variants[0] ?? null;
  const activeTarget = primaryVariant ?? product;
  const activePrice = displayPrice(activeTarget, settings);
  const pageUpdatedAt = product.updatedAt ?? product.priceUpdatedAt ?? null;

  const productSpecRows = product.specificationFields
    .map((field) => ({
      label: field.label,
      value: product.specs[field.key],
      unit: field.unit,
    }))
    .filter((row) => row.value !== undefined && row.value !== null && row.value !== "");

  const baseRows: { label: string; value: string }[] = [
    { label: "نام محصول", value: product.name },
    { label: "گروه کالایی", value: product.category.name },
    { label: "کارخانه / برند", value: primaryVariant?.manufacturer ?? product.manufacturer ?? product.brand ?? "" },
    { label: "استاندارد", value: primaryVariant?.standard ?? product.standard ?? "" },
    { label: "ابعاد", value: product.dimensions ?? "" },
    { label: "ضخامت", value: formatDimension(product.thicknessMm) ?? "" },
    { label: "عرض", value: formatDimension(product.widthMm) ?? "" },
    { label: "طول", value: formatDimension(product.lengthMm) ?? "" },
    { label: "وزن نظری هر واحد", value: product.unitWeightKg ? `${product.unitWeightKg} kg` : "" },
    { label: "واحد فروش", value: product.unitOfSale },
    { label: "وضعیت موجودی", value: AVAILABILITY_LABEL[activeTarget.availability] },
    { label: "تعداد تنوع فعال", value: String(product.variants.length) },
    ...productSpecRows.map((row) => ({
      label: row.label,
      value: row.unit ? `${String(row.value)} ${row.unit}` : String(row.value),
    })),
  ].filter((row) => row.value.trim().length > 0);

  const priceHistories = settings.pricesEnabled
    ? await getProductPriceHistories(product.id, product.variants.map((variant) => variant.id))
    : [];
  const variantTitleById = new Map(product.variants.map((variant) => [variant.id, variant.displayTitle]));

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "محصولات", href: "/products" },
    { name: product.category.name, href: `/products/category/${product.category.slug}` },
    { name: product.name, href: `/products/${product.slug}` },
    { name: "مشخصات فنی", href: `/products/${product.slug}/specifications` },
  ];

  const fallbackMedia = getProductMedia(product);
  const filteredImages = product.images.filter((img) => img.url && !isLegacySharedImage(img.url));
  const resolvedProductImages = filteredImages.length
    ? filteredImages
    : fallbackMedia.src
      ? [{ url: fallbackMedia.src, alt: fallbackMedia.alt }]
      : [];

  const validVariantOffers = product.variants
    .filter((v) => displayPrice(v, settings).kind === "price" && v.priceAmount && Number(v.priceAmount) > 0)
    .map((v) => ({
      sku: v.sku,
      priceAmount: Number(v.priceAmount),
      priceExpiresAt: v.priceExpiresAt,
      availability: v.availability,
      url: `/products/${product.slug}?variant=${encodeURIComponent(v.sku)}`,
    }));

  const schemaProduct = productJsonLd({
    name: product.name,
    slug: product.slug,
    description: product.description,
    brand: primaryVariant?.manufacturer ?? product.brand,
    standard: primaryVariant?.standard ?? product.standard,
    sku: primaryVariant?.sku ?? product.id,
    images: resolvedProductImages,
    priceMode: activeTarget.priceMode,
    priceAmount: activeTarget.priceAmount ? Number(activeTarget.priceAmount) : null,
    pricePublished: activeTarget.pricePublished,
    priceUpdatedAt: activeTarget.priceUpdatedAt,
    priceExpiresAt: activeTarget.priceExpiresAt,
    currency: settings.currency,
    availability: activeTarget.availability,
    categoryName: product.category.name,
    categorySlug: product.category.slug,
    variantOffers: validVariantOffers,
    updatedAt: product.updatedAt,
    specs: baseRows.map((row) => ({ name: row.label, value: row.value })),
  });

  return (
    <>
      <PageHero
        eyebrow="مشخصات فنی"
        title={`مشخصات فنی ${product.name}`}
        description={`جدول کامل خواص، ابعاد، وزن و تنوع‌های ${product.name} همراه با تاریخ به‌روزرسانی و نمودار قیمت.`}
        breadcrumbs={breadcrumbs}
        aside={
          <div className="rounded-md border border-[#343B36] bg-[#181E1B] px-4 py-3 text-xs">
            <p className="text-2xs text-[#858B87]">آخرین به‌روزرسانی مشخصات</p>
            <p className="mt-1 font-semibold text-[#9BBE72] tabular-nums">
              {pageUpdatedAt ? formatJalali(pageUpdatedAt, true) : "—"}
            </p>
          </div>
        }
      />

      <div className="container-page py-10">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-steel-200 bg-white p-4">
            <p className="text-2xs text-steel-500">قیمت فعلی {primaryVariant ? `— ${primaryVariant.displayTitle}` : ""}</p>
            {activePrice.kind === "price" && activeTarget.priceAmount && Number(activeTarget.priceAmount) > 0 && isMarketPriceSource(activeTarget.priceSource) ? (
              <VatPriceToggle
                className="mt-1"
                amount={Number(activeTarget.priceAmount)}
                currency={settings.currency}
                unit={activeTarget.priceUnit ?? activeTarget.unitOfSale}
                updatedAtText={activePrice.updatedAt ? formatJalali(activePrice.updatedAt, true) : "—"}
              />
            ) : (
              <>
                <p className="mt-1 text-sm font-bold text-ink-950 tabular-nums">{activePrice.text}</p>
                <p className="mt-1 text-2xs text-steel-500 tabular-nums">
                  {activePrice.updatedAt ? `به‌روزرسانی قیمت: ${formatJalali(activePrice.updatedAt, true)}` : "در انتظار ثبت قیمت روز"}
                </p>
              </>
            )}
          </div>
          <div className="rounded-xl border border-steel-200 bg-white p-4">
            <p className="text-2xs text-steel-500">واحد فروش</p>
            <p className="mt-1 text-sm font-bold text-ink-950">{product.unitOfSale}</p>
            <p className="mt-1 text-2xs text-steel-500">قیمت به تومان و مربوط به همین مشخصات است.</p>
          </div>
          <div className="rounded-xl border border-steel-200 bg-white p-4">
            <p className="text-2xs text-steel-500">استاندارد / گرید</p>
            <p className="mt-1 text-sm font-bold text-ink-950">{primaryVariant?.standard ?? product.standard ?? "—"}</p>
            <p className="mt-1 text-2xs text-steel-500">مطابق جدول خواص زیر</p>
          </div>
          <div className="rounded-xl border border-steel-200 bg-white p-4">
            <p className="text-2xs text-steel-500">تاریخ به‌روزرسانی</p>
            <p className="mt-1 text-sm font-bold text-ink-950 tabular-nums">
              {activePrice.updatedAt || pageUpdatedAt ? formatJalali(activePrice.updatedAt ?? pageUpdatedAt!, true) : "—"}
            </p>
            <p className="mt-1 text-2xs text-steel-500">بر اساس آخرین ثبت در آهن آگرین</p>
          </div>
        </div>

        <section className="mt-10" aria-labelledby="product-specs">
          <h2 id="product-specs" className="text-lg font-bold text-ink-950">
            جدول خواص {product.name}
          </h2>
          <div className="mt-3 overflow-hidden rounded-xl border border-steel-200 bg-white">
            <table className="w-full text-xs max-sm:table-fixed">
              <caption className="sr-only">جدول خواص و مشخصات فنی {product.name}</caption>
              <tbody className="divide-y divide-steel-100">
                {baseRows.map((row) => (
                  <tr key={row.label} className="odd:bg-steel-50/50">
                    <th scope="row" className="w-1/2 px-4 py-2.5 text-start font-medium text-steel-600 max-sm:px-2 max-sm:[overflow-wrap:anywhere]">
                      {row.label}
                    </th>
                    <td className="px-4 py-2.5 text-ink-900 tabular-nums max-sm:px-2 max-sm:[overflow-wrap:anywhere]">
                      {row.value}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {product.variants.length > 1 ? (
          <section className="mt-10" aria-labelledby="variant-specs">
            <h2 id="variant-specs" className="text-lg font-bold text-ink-950">
              خواص تنوع‌ها و سایزهای {product.name}
            </h2>
            <div className="mt-3 grid gap-4 lg:grid-cols-2">
              {product.variants.map((variant) => {
                const vPrice = displayPrice(variant, settings);
                const rows = [
                  { label: "کد SKU", value: variant.sku },
                  { label: "عنوان تنوع", value: variant.displayTitle },
                  { label: "ابعاد", value: variant.dimensions ?? "" },
                  { label: "ضخامت", value: formatDimension(variant.thicknessMm) ?? "" },
                  { label: "عرض", value: formatDimension(variant.widthMm) ?? "" },
                  { label: "طول", value: formatDimension(variant.lengthMm) ?? "" },
                  { label: "استاندارد", value: variant.standard ?? "" },
                  { label: "کارخانه", value: variant.manufacturer ?? "" },
                  { label: "وزن نظری واحد", value: variant.unitWeightKg ? `${variant.unitWeightKg} kg` : "" },
                  { label: "واحد فروش", value: variant.unitOfSale },
                  { label: "وضعیت", value: AVAILABILITY_LABEL[variant.availability] },
                  ...variant.specValues.map((sv) => ({
                    label: sv.label,
                    value: sv.unit ? `${sv.value} ${sv.unit}` : sv.value,
                  })),
                ].filter((row) => row.value.trim().length > 0);
                return (
                  <article key={variant.id} className="min-w-0 rounded-xl border border-steel-200 bg-white p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="min-w-0 break-words text-sm font-bold text-ink-950">{variant.displayTitle}</h3>
                      <p className="text-xs font-semibold text-[#24382F] tabular-nums">{vPrice.text}</p>
                    </div>
                    <p className="mt-1 text-2xs text-steel-500 tabular-nums">
                      {vPrice.kind === "price" && isMarketPriceSource(variant.priceSource) ? "قیمت بازار بدون مالیات ارزش افزوده · " : ""}
                      {vPrice.updatedAt ? `به‌روزرسانی قیمت: ${formatJalali(vPrice.updatedAt, true)}` : "قیمت روز ثبت نشده است"}
                    </p>
                    <dl className="mt-3 grid grid-cols-1 gap-1.5 text-xs sm:grid-cols-2">
                      {rows.map((row) => (
                        <div key={row.label} className="min-w-0 rounded-lg bg-steel-50/70 px-3 py-2">
                          <dt className="text-2xs text-steel-500">{row.label}</dt>
                          <dd className="mt-0.5 break-words text-ink-900 tabular-nums">{row.value}</dd>
                        </div>
                      ))}
                    </dl>
                    <Link
                      href={`/products/${encodeURIComponent(product.slug)}?variant=${encodeURIComponent(variant.sku)}`}
                      className="mt-3 inline-block text-2xs font-semibold text-[#2D4831] underline underline-offset-4"
                    >
                      مشاهده و استعلام این تنوع ←
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        ) : null}

        {priceHistories.length ? (
          <div className="mt-10 space-y-2">
            <h2 className="text-lg font-bold text-ink-950">نمودار قیمت روزهای متوالی</h2>
            <p className="text-xs leading-6 text-steel-600">
              این نمودار از نرخ‌های ثبت‌شدهٔ روزهای گذشته ساخته می‌شود و با به‌روزرسانی روزانهٔ ربات قیمت، هر روز کامل‌تر می‌شود.
            </p>
            {priceHistories.slice(0, 6).map(({ variantId, series }) => (
              <PriceTrendChart
                key={variantId ?? product.id}
                title={
                  variantId
                    ? `نمودار قیمت ${variantTitleById.get(variantId) ?? product.name}`
                    : `نمودار قیمت ${product.name}`
                }
                series={series}
                quoteHref={`/quote?product=${encodeURIComponent(product.slug)}`}
              />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-xl border border-steel-200 bg-[#F7F7F3] px-4 py-3 text-xs leading-6 text-steel-600">
            {settings.pricesEnabled
              ? "نمودار قیمت روزهای متوالی فعال است و پس از ثبت حداقل ۲ روز متوالی نرخ منتشرشده، به‌صورت خودکار در همین بخش نمایش داده می‌شود."
              : "نمودار قیمت روزهای متوالی پس از فعال‌سازی نمایش قیمت‌های روز و ثبت حداقل ۲ روز متوالی نرخ منتشرشده در همین بخش فعال می‌شود."}
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-2">
          <ButtonLink href={`/products/${product.slug}`}>بازگشت به صفحهٔ محصول</ButtonLink>
          <ButtonLink href={`/quote?product=${encodeURIComponent(product.slug)}`} rel="nofollow" variant="outline">
            استعلام قیمت روز
          </ButtonLink>
          <ButtonLink href={PUBLIC_ROUTES.prices} variant="outline">
            تابلوی قیمت روز
          </ButtonLink>
        </div>
      </div>

      {schemaProduct ? <JsonLd data={schemaProduct} id="product-specs-schema" /> : null}
      <JsonLd
        data={{
          ...webPageJsonLd({
            name: `مشخصات فنی ${product.name}`,
            description: `جدول خواص، ابعاد، وزن و تنوع‌های ${product.name} همراه با تاریخ به‌روزرسانی.`,
            path: `/products/${product.slug}/specifications`,
            image: resolvedProductImages[0]?.url ?? null,
            imageAlt: resolvedProductImages[0]?.alt ?? product.name,
          }),
          mainEntity: { "@id": `${absoluteUrl(`/products/${product.slug}`)}#product` },
        }}
        id="product-specs-page-schema"
      />
    </>
  );
}
