import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { encodePath, legacySlugBase, paramToSlug } from "@/lib/slug";
import { ProductCard } from "@/components/site/Cards";
import { InquiryForm } from "@/components/site/InquiryForm";
import {
  ProductVariantSelector,
  type ProductConfiguratorBase,
  type SerializableVariant,
} from "@/components/site/ProductVariantSelector";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { FaqSection } from "@/components/site/FaqSection";
import { displayPrice, getCategories, getProductBySlug, formatDimension } from "@/lib/catalog";
import { getLandingPages } from "@/lib/content";
import { getSettings } from "@/lib/settings";
import { buildProductFaqs } from "@/lib/faq";
import { resolveProductClusterContext } from "@/lib/seo-clusters";
import { getProductMedia, isLegacySharedImage } from "@/lib/category-media";
import { buildMetadata, faqJsonLd, productJsonLd, webPageJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatJalali, formatNumber, truncate } from "@/lib/format";
import { getProductPriceHistories } from "@/lib/price-history";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const product = await getProductBySlug(slug);
  if (!product) return { title: "محصول یافت نشد", robots: { index: false, follow: false } };
  const defaultTitle =
    product.name.length > 26
      ? product.name
      : `${product.name} | مشخصات و استعلام قیمت`;
  const clusterCtx = resolveProductClusterContext({
    productName: product.name,
    categorySlug: product.category.slug,
    tags: product.tags,
    standard: product.standard,
  });
  const productMedia = getProductMedia(product);
  return buildMetadata({
    title: product.seoTitle ?? defaultTitle,
    description: product.seoDescription ?? truncate(product.description, 160),
    path: `/products/${product.slug}`,
    image: productMedia.src,
    imageAlt: productMedia.alt,
    keywords: clusterCtx.keywords,
  });
}

export default async function ProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ variant?: string }>;
}) {
  const slug = paramToSlug((await params).slug);
  const query = await searchParams;
  const [product, categories, settings, allLandings] = await Promise.all([
    getProductBySlug(slug),
    getCategories(),
    getSettings(),
    getLandingPages(),
  ]);
  if (!product) {
    // نامک قدیمی با پسوند ترتیبی (`-1`/`-2`/`-3`) → تغییر مسیر دائم به نامک پایه
    const baseSlug = legacySlugBase(slug);
    if (baseSlug) {
      const canonicalProduct = await getProductBySlug(baseSlug);
      // مسیر فارسی باید درصد-کدگذاری شود؛ هدر Location کاراکتر غیر ASCII را نمی‌پذیرد.
      if (canonicalProduct) permanentRedirect(encodePath(`/products/${canonicalProduct.slug}`));
    }
    notFound();
  }

  const clusterCtx = resolveProductClusterContext({
    productName: product.name,
    categorySlug: product.category.slug,
    tags: product.tags,
    standard: product.standard,
  });
  const landingBySlug = new Map(allLandings.map((lp) => [lp.slug, lp]));
  const clusterGuides = clusterCtx.recommendedLandingSlugs
    .map((s) => landingBySlug.get(s))
    .filter((lp): lp is NonNullable<typeof lp> => Boolean(lp))
    .slice(0, 4);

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
  ].filter((item): item is { label: string; value: string } => Boolean(item.value));

  const serializableVariants: SerializableVariant[] = product.variants.map((variant) => {
    const vPrice = displayPrice(variant, settings);
    const vDims = [
      { label: "ضخامت", value: formatDimension(variant.thicknessMm) },
      { label: "طول", value: formatDimension(variant.lengthMm) },
      { label: "عرض", value: formatDimension(variant.widthMm) },
      { label: "ابعاد", value: variant.dimensions },
    ].filter((item): item is { label: string; value: string } => Boolean(item.value));
    return {
      ...variant,
      computedPrice: {
        kind: vPrice.kind,
        text: vPrice.text,
        detail: vPrice.detail,
        updatedAtText: vPrice.updatedAt ? formatJalali(vPrice.updatedAt, true) : null,
      },
      formattedDimensions: vDims,
    };
  });

  const initialVariant =
    (query.variant
      ? serializableVariants.find((v) => v.sku === query.variant || v.id === query.variant)
      : null) ??
    serializableVariants.find((v) => v.isDefault) ??
    serializableVariants[0] ??
    null;

  const marketReferences = process.env.PUBLIC_CATALOG_MARKET_KEYS
    ? await (await import("@/lib/public-market-reference")).getPublicMarketReferences(product.id, product.slug)
    : [];
  const priceHistories = settings.pricesEnabled
    ? await getProductPriceHistories(product.id, [
        ...(initialVariant ? [initialVariant.id] : []),
        ...serializableVariants.filter((variant) => variant.id !== initialVariant?.id).map((variant) => variant.id),
      ])
    : [];

  const fallbackMedia = getProductMedia(product);
  const filteredImages = product.images.filter((img) => img.url && !isLegacySharedImage(img.url));
  const resolvedProductImages = filteredImages.length
    ? filteredImages
    : fallbackMedia.src
      ? [{ url: fallbackMedia.src, alt: fallbackMedia.alt }]
      : [];
  const configuratorProduct: ProductConfiguratorBase = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    brand: product.brand,
    standard: product.standard,
    dimensions: product.dimensions,
    unitWeightKg: product.unitWeightKg,
    unitOfSale: product.unitOfSale,
    availability: product.availability,
    categoryName: product.category.name,
    categoryIconKey: product.category.iconKey,
    image: resolvedProductImages[0] ?? null,
    images: resolvedProductImages,
    computedPrice: {
      kind: price.kind,
      text: price.text,
      detail: price.detail,
      updatedAtText: price.updatedAt ? formatJalali(price.updatedAt, true) : null,
    },
    formattedDimensions: coreDimensions,
    specRows: specRows.map((row) => ({
      key: row.key,
      label: row.label,
      value: String(row.value),
      unit: row.unit,
    })),
  };

  const validVariantOffers = product.variants
    .filter((v) => displayPrice(v, settings).kind === "price" && v.priceAmount && Number(v.priceAmount) > 0)
    .map((v) => ({
      sku: v.sku,
      priceAmount: Number(v.priceAmount),
      priceExpiresAt: v.priceExpiresAt,
      availability: v.availability,
      url: `/products/${product.slug}?variant=${encodeURIComponent(v.sku)}`,
    }));

  const primaryProductImage = resolvedProductImages[0] ?? null;
  const schemaPriceSource = initialVariant ?? product;
  const schemaProduct = productJsonLd({
    name: product.name,
    slug: product.slug,
    description: product.description,
    brand: initialVariant?.manufacturer ?? product.brand,
    standard: initialVariant?.standard ?? product.standard,
    sku: initialVariant?.sku ?? product.id,
    images: resolvedProductImages,
    priceMode: schemaPriceSource.priceMode,
    priceAmount: schemaPriceSource.priceAmount ? Number(schemaPriceSource.priceAmount) : null,
    pricePublished: schemaPriceSource.pricePublished,
    priceUpdatedAt: schemaPriceSource.priceUpdatedAt,
    priceExpiresAt: schemaPriceSource.priceExpiresAt,
    currency: settings.currency,
    availability: initialVariant?.availability ?? product.availability,
    categoryName: product.category.name,
    variantOffers: validVariantOffers,
  });

  const activePrice = initialVariant ? displayPrice(initialVariant, settings) : price;
  const productFaqs = buildProductFaqs({
    product,
    activeVariant: initialVariant,
    price: activePrice,
    settings,
  });

  const initialSpecsText = initialVariant
    ? [
        initialVariant.displayTitle,
        initialVariant.dimensions,
        initialVariant.standard ? `استاندارد ${initialVariant.standard}` : null,
      ]
        .filter(Boolean)
        .join(" — ")
    : [product.dimensions, product.standard ? `استاندارد ${product.standard}` : null].filter(Boolean).join(" — ");

  const initialSpecsSnapshotJson = initialVariant
    ? JSON.stringify({
        sku: initialVariant.sku,
        displayTitle: initialVariant.displayTitle,
        dimensions: initialVariant.dimensions,
        standard: initialVariant.standard,
        manufacturer: initialVariant.manufacturer,
        specs: initialVariant.specs,
      })
    : undefined;

  return (
    <>
      <PageHero
        eyebrow={product.category.name}
        title={product.name}
        description={truncate(product.description, 180)}
        breadcrumbs={breadcrumbs}
      />

      <div className="container-page grid grid-cols-1 gap-10 py-10 lg:grid-cols-12">
        <div className="min-w-0 lg:col-span-8">
          <ProductVariantSelector
            product={configuratorProduct}
            variants={serializableVariants}
            priceHistories={priceHistories}
            initialVariantId={initialVariant?.id}
            whatsappSettings={{
              brandName: settings.brandName,
              whatsapp: settings.whatsapp,
              mobile: settings.mobile,
              phone: settings.phone,
              whatsappMessageTemplate: settings.whatsappMessageTemplate,
            }}
          />

          {marketReferences.length > 0 ? (
            <section aria-labelledby="market-reference-title" className="mt-8 rounded-xl border border-steel-200 bg-steel-50/50 p-4 sm:p-5">
              <h2 id="market-reference-title" className="text-lg">نرخ مرجع بازار</h2>
              <p className="mt-2 text-sm leading-7 text-steel-700">
                برآورد منابع مستقل، بدون مالیات ارزش افزوده. این ارقام قیمت فروش، موجودی یا تعهد فروش آهن آگرین نیستند.
              </p>
              <ul className="mt-4 divide-y divide-steel-200">
                {marketReferences.map((row) => (
                  <li key={row.key} className="min-w-0 break-words py-3">
                    <p className="font-semibold">{row.label}</p>
                    <p className="mt-1 text-sm font-bold">{formatNumber(row.amount)} تومان / {row.unit}</p>
                    <p className="mt-1 text-xs leading-6 text-steel-700">
                      بررسی ربات: {formatJalali(row.checkedAt, true)} · {formatNumber(row.sourceDomains.length)} منبع مستقل ·
                      {" "}{row.delivery === "FACTORY" ? "تحویل کارخانه" : row.delivery === "TEHRAN_WAREHOUSE" ? "تحویل انبار تهران" :
                        row.delivery === "DESTINATION" ? "تحویل مقصد" : "شرایط تحویل اعلام نشده"}
                    </p>
                    <ul aria-label="دامنهٔ منابع" className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-steel-700">
                      {row.sourceDomains.map((domain) => <li key={domain}><bdi>{domain}</bdi></li>)}
                    </ul>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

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

          <FaqSection
            items={productFaqs}
            headingId="product-faq-heading"
            title={`پرسش‌های متداول دربارهٔ ${product.name}`}
          />
        </div>

        <aside className="min-w-0 lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-2xl bg-ink-950 p-5 text-white">
              <p className="text-sm font-semibold">نیاز به مشاورهٔ فنی دارید؟</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                انتخاب ضخامت، استاندارد و طول شاخه را با واحد فروش بررسی کنید تا سفارش متناسب با پروژه ثبت شود.
              </p>
              <div className="mt-4 grid gap-2">
                <ButtonLink href={PUBLIC_ROUTES.prices} variant="dark" size="sm">
                  تابلوی قیمت روز
                </ButtonLink>
                <ButtonLink href={clusterCtx.calculatorHref} variant="dark" size="sm">
                  محاسبه‌گر وزن
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.contact} variant="dark" size="sm">
                  اطلاعات تماس
                </ButtonLink>
              </div>
            </div>

            {clusterGuides.length ? (
              <div className="surface p-4">
                <p className="text-2xs text-steel-400">
                  {clusterCtx.clusterDef ? `راهنماهای ${clusterCtx.clusterDef.name}` : "راهنماهای مرتبط"}
                </p>
                <ul className="mt-2 space-y-1.5">
                  {clusterGuides.map((lp) => (
                    <li key={lp.slug}>
                      <Link href={`/${lp.slug}`} className="text-xs text-steel-600 hover:text-ember-700">
                        {lp.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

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
                <p className="mt-2 text-xs leading-6 text-steel-600">{product.tags.join(" · ")}</p>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      <section className="border-t border-steel-200 bg-steel-50/50 py-12 pb-24 lg:pb-12">
        <div className="container-page max-w-3xl">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={product.category.id}
            defaultProductId={product.id}
            defaultProductName={product.name}
            defaultVariantId={initialVariant?.id}
            defaultVariantTitle={initialVariant?.displayTitle}
            defaultSpecsText={initialSpecsText}
            defaultSpecsSnapshotJson={initialSpecsSnapshotJson}
            defaultUnit={initialVariant?.unitOfSale ?? product.unitOfSale}
            sourcePath={`/products/${product.slug}`}
            title={`استعلام ${product.name}`}
            description="مقدار، طول و مقصد تحویل را مشخص کنید. قیمت نهایی پس از بررسی توسط واحد فروش اعلام می‌شود."
          />
        </div>
      </section>

      {schemaProduct ? (
        <JsonLd data={schemaProduct} id="product-schema" />
      ) : (
        <JsonLd
          data={webPageJsonLd({
            type: "ItemPage",
            name: product.name,
            description: product.seoDescription ?? truncate(product.description, 160),
            path: `/products/${product.slug}`,
            image: primaryProductImage?.url ?? null,
            imageAlt: primaryProductImage?.alt ?? fallbackMedia.alt,
          })}
          id="product-item-page-schema"
        />
      )}
      {productFaqs.length ? <JsonLd data={faqJsonLd(productFaqs)} id="product-faq-schema" /> : null}
    </>
  );
}
