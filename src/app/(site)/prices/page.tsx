import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import {
  LivePriceBoard,
  type LivePublishedPriceRow,
  type LiveQuoteProductRow,
} from "@/components/site/LivePriceBoard";
import { prisma } from "@/lib/db";
import { PAGE_MEDIA } from "@/lib/category-media";
import { getSettings, whatsappLink } from "@/lib/settings";
import { jalaliDay, latestPublishedPriceAt } from "@/lib/landing-prices";
import { buildMetadata, collectionPageJsonLd } from "@/lib/seo";
import { displayPrice, getCategories, type ProductCardData } from "@/lib/catalog";
import { formatJalali } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";
import { PriceTrendChart } from "@/components/site/PriceTrendChart";
import { getReferencePriceHistory } from "@/lib/price-history";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFacet = Boolean(params.category || params.q);
  const latestPriceAt = await latestPublishedPriceAt(await getSettings()).catch(() => null);
  return buildMetadata({
    // تاریخ از آخرین نرخ منتشرشدهٔ معتبر می‌آید؛ بدون نرخ فعال، عنوان بدون تاریخ می‌ماند.
    title: latestPriceAt
      ? `قیمت روز آهن آلات امروز ${jalaliDay(latestPriceAt)} | پروفیل و ورق`
      : "قیمت روز آهن آلات | استعلام قیمت پروفیل و ورق",
    description:
      "صفحهٔ قیمت آهن آگرین: قیمت‌های منتشرشده همراه با تاریخ به‌روزرسانی، واحد و منبع؛ و برای محصولات استعلامی، مسیر دریافت قیمت روز پروفیل، ورق، تیرآهن و میلگرد.",
    path: "/prices",
    image: PAGE_MEDIA.prices.src,
    imageAlt: PAGE_MEDIA.prices.alt,
    keywords: [
      "قیمت روز آهن آلات",
      "قیمت ورق فولادی",
      "قیمت ورق سیاه ۲ میل و ۳ میل",
      "قیمت ورق روغنی ۱ میل",
      "قیمت ورق گالوانیزه ۶ متری",
      "قیمت ورق استیل ۳۰۴",
      "قیمت پروفیل امروز",
      "قیمت قوطی پروفیل ۴۰×۴۰",
      "قیمت پروفیل سبک و استیل",
    ],
    noindex: hasFacet,
  });
}

export default async function PricesPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const categoryFilter = (params.category ?? "").trim() || "";

  const [settings, categories, rows] = await Promise.all([
    getSettings(),
    getCategories(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
      take: 250,
      select: {
        id: true,
        slug: true,
        name: true,
        unitOfSale: true,
        priceMode: true,
        priceAmount: true,
        priceUnit: true,
        pricePublished: true,
        priceUpdatedAt: true,
        priceExpiresAt: true,
        priceSource: true,
        category: { select: { id: true, name: true, slug: true, iconKey: true } },
        images: { select: { url: true, alt: true }, take: 1 },
        availability: true,
        dimensions: true,
        brand: true,
        standard: true,
        featured: true,
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          select: {
            id: true,
            sku: true,
            displayTitle: true,
            dimensions: true,
            manufacturer: true,
            unitOfSale: true,
            priceMode: true,
            priceAmount: true,
            priceUnit: true,
            pricePublished: true,
            priceUpdatedAt: true,
            priceExpiresAt: true,
            priceSource: true,
          },
        },
        _count: { select: { variants: { where: { isActive: true } } } },
      },
    }),
  ]);

  const marketCharts = settings.pricesEnabled
    ? (
        await Promise.all([
          getReferencePriceHistory(["ورق-سیاه", "ورق-روغنی", "ورق-گالوانیزه", "ورق-رنگی", "ورق-استیل"]).then((series) =>
            series ? { key: "sheets", title: "نمودار نرخ‌های ثبت‌شدهٔ ورق‌های فولادی", series, quoteHref: "/quote?category=ورق-سیاه" } : null,
          ),
          getReferencePriceHistory(["قوطی-پروفیل", "پروفیل-صنعتی-و-ساختمانی", "پروفیل-استیل"]).then((series) =>
            series ? { key: "profiles", title: "نمودار نرخ‌های ثبت‌شدهٔ پروفیل و قوطی", series, quoteHref: "/quote?category=قوطی-پروفیل" } : null,
          ),
          getReferencePriceHistory(["تیرآهن", "میلگرد", "نبشی-و-ناودانی", "لوله-فولادی"]).then((series) =>
            series ? { key: "structural", title: "نمودار نرخ‌های ثبت‌شدهٔ مقاطع ساختمانی", series, quoteHref: "/quote?category=تیرآهن" } : null,
          ),
        ])
      ).filter((item): item is NonNullable<typeof item> => Boolean(item))
    : [];

  const publishedRows: LivePublishedPriceRow[] = [];
  const quoteProducts: LiveQuoteProductRow[] = [];
  const updateTimestamps: Date[] = [];

  for (const row of rows) {
    const baseProduct: ProductCardData = {
      id: row.id,
      slug: row.slug,
      name: row.name,
      brand: row.brand,
      standard: row.standard,
      dimensions: row.dimensions,
      unitOfSale: row.unitOfSale,
      availability: row.availability,
      priceMode: row.priceMode,
      priceAmount: row.priceAmount == null ? null : String(row.priceAmount),
      priceUnit: row.priceUnit,
      pricePublished: row.pricePublished,
      priceUpdatedAt: row.priceUpdatedAt,
      priceExpiresAt: row.priceExpiresAt ?? null,
      category: row.category,
      image: row.images[0] ?? null,
      featured: row.featured,
      variantCount: row._count?.variants ?? row.variants.length,
    };

    let productHasPublishedVariant = false;

    for (const v of row.variants) {
      const vp = displayPrice(
        {
          priceMode: v.priceMode,
          pricePublished: v.pricePublished,
          priceAmount: v.priceAmount == null ? null : String(v.priceAmount),
          priceUpdatedAt: v.priceUpdatedAt,
          priceExpiresAt: v.priceExpiresAt ?? null,
          priceUnit: v.priceUnit,
        },
        settings,
      );
      if (vp.kind === "price") {
        productHasPublishedVariant = true;
        if (v.priceUpdatedAt) updateTimestamps.push(v.priceUpdatedAt);
        publishedRows.push({
          id: v.id,
          productSlug: row.slug,
          variantSku: v.sku,
          title: `${row.name} — ${v.displayTitle}`,
          subtitle: [v.dimensions, v.manufacturer, `SKU: ${v.sku}`].filter(Boolean).join(" · "),
          categoryName: row.category.name,
          categorySlug: row.category.slug,
          priceText: vp.text,
          unit: v.priceUnit ?? v.unitOfSale,
          source: v.priceSource,
          updatedAtText: v.priceUpdatedAt ? formatJalali(v.priceUpdatedAt, true) : null,
          expiresAtText: v.priceExpiresAt ? formatJalali(v.priceExpiresAt, true) : null,
        });
      }
    }

    const basePrice = displayPrice(baseProduct, settings);
    if (!productHasPublishedVariant && basePrice.kind === "price") {
      if (row.priceUpdatedAt) updateTimestamps.push(row.priceUpdatedAt);
      publishedRows.push({
        id: row.id,
        productSlug: row.slug,
        title: row.name,
        subtitle: [row.dimensions, row.brand, row.standard].filter(Boolean).join(" · "),
        categoryName: row.category.name,
        categorySlug: row.category.slug,
        priceText: basePrice.text,
        unit: row.priceUnit ?? row.unitOfSale,
        source: row.priceSource,
        updatedAtText: row.priceUpdatedAt ? formatJalali(row.priceUpdatedAt, true) : null,
        expiresAtText: row.priceExpiresAt ? formatJalali(row.priceExpiresAt, true) : null,
      });
    } else if (!productHasPublishedVariant) {
      const variantTerms = row.variants.flatMap((v) => [v.displayTitle, v.sku, v.dimensions]);
      quoteProducts.push({
        id: row.id,
        slug: row.slug,
        name: row.name,
        categoryName: row.category.name,
        categorySlug: row.category.slug,
        dimensions: row.dimensions,
        standard: row.standard,
        brand: row.brand,
        variantCount: baseProduct.variantCount,
        searchTokens: [
          row.name,
          row.dimensions,
          row.brand,
          row.standard,
          row.category.name,
          ...variantTerms,
        ]
          .filter(Boolean)
          .join(" "),
      });
    }
  }

  const lastUpdate = updateTimestamps.sort((a, b) => b.getTime() - a.getTime())[0];

  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "قیمت روز", href: "/prices" },
  ];
  const latestPriceAt = await latestPublishedPriceAt(settings).catch(() => null);

  const disclaimer =
    settings.priceDisclaimer ??
    "قیمت‌های این صفحه، قیمت فروش قطعی نیستند. قیمت نهایی پس از تأیید مقدار، کارخانه، استاندارد و مقصد تحویل اعلام می‌شود. قیمت‌های منقضی‌شده به‌صورت خودکار به وضعیت «جهت استعلام قیمت تماس بگیرید» بازمی‌گردند.";

  return (
    <>
      <PageHero
        eyebrow="تابلوی نرخ"
        title={
          latestPriceAt
            ? `قیمت روز آهن آلات امروز ${jalaliDay(latestPriceAt)}`
            : "قیمت روز آهن آلات و مقاطع فولادی"
        }
        description="قیمت آهن آلات روزانه و بر اساس کارخانه، مقدار سفارش، تاریخ و مقصد تحویل تغییر می‌کند. در این صفحه فقط قیمت‌هایی نمایش داده می‌شود که دارای اعتبار فعال، تاریخ، واحد و منبع ثبت‌شده باشند."
        variant="dark"
        breadcrumbs={breadcrumbs}
        imageSrc={PAGE_MEDIA.prices.src}
        imageAlt={PAGE_MEDIA.prices.alt}
        stat={{
          label: "آخرین به‌روزرسانی قیمت منتشرشده",
          value: (
            <span className="text-sm text-[#FF9F66]">
              {lastUpdate ? formatJalali(lastUpdate, true) : "همهٔ اقلام در وضعیت استعلامی"}
            </span>
          ),
        }}
      />

      <div className="container-page py-10">
        <Link
          href="/prices/report"
          className="mb-6 flex items-center justify-between gap-3 rounded-xl border border-[#F26B1D]/40 bg-white px-4 py-3 text-sm font-semibold text-[#15181C] hover:border-[#F26B1D]"
        >
          <span>گزارش امروز بازار آهن: گران‌شده‌ها، ارزان‌شده‌ها و مقایسه با روز قبل</span>
          <span className="text-[#C2410C]">مشاهده ←</span>
        </Link>
        <LivePriceBoard
          categories={categories.map((c) => ({ slug: c.slug, name: c.name, shortName: c.shortName }))}
          publishedRows={publishedRows}
          quoteProducts={quoteProducts}
          pricesEnabled={settings.pricesEnabled}
          disclaimer={disclaimer}
          initialQuery={q}
          initialCategory={categoryFilter}
          whatsappBaseHref={whatsappLink(settings)}
        />

        {marketCharts.length ? (
          <div className="mt-10 space-y-6">
            {marketCharts.map((chart) => (
              <PriceTrendChart
                key={chart.key}
                title={chart.title}
                series={chart.series}
                quoteHref={chart.quoteHref}
              />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-xl border border-[#CDD1D6] bg-white px-4 py-3 text-xs leading-6 text-[#474E58]">
            {settings.pricesEnabled
              ? "نمودارهای روند قیمت گروه‌های ورق، پروفیل و مقاطع ساختمانی فعال هستند و به‌محض ثبت حداقل ۲ روز متوالی نرخ منتشرشده، به‌صورت خودکار در همین بخش نمایش داده می‌شوند."
              : "نمودارهای تاریخچهٔ قیمت پس از فعال‌سازی نمایش قیمت‌های روز و ثبت حداقل ۲ روز متوالی نرخ منتشرشده در همین بخش فعال می‌شوند."}
          </div>
        )}

        <section className="mt-10 border-t border-[#CDD1D6] pt-8" aria-labelledby="group-price-pages">
          <h2 id="group-price-pages" className="text-base font-bold text-[#15181C]">
            قیمت روز هر گروه
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/prices/${item.slug}`}
                  className="inline-block rounded-full border border-[#CDD1D6] bg-white px-3 py-1.5 text-xs font-medium text-[#C2410C] hover:bg-white"
                >
                  قیمت {item.name} امروز
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-12 border-t border-[#CDD1D6] pt-8" aria-labelledby="price-method">
          <h2 id="price-method" className="text-lg font-bold text-[#15181C]">
            قیمت آهن آلات چگونه تعیین می‌شود؟
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { t: "تاریخ استعلام", b: "قیمت فولاد در بازار روزانه تغییر می‌کند؛ قیمت دیروز، مبنای امروز نیست." },
              { t: "کارخانه و استاندارد", b: "محصول کارخانه‌های مختلف با استانداردهای متفاوت، قیمت متفاوتی دارد." },
              { t: "مقدار سفارش", b: "خرید یک شاخه با خرید چند تن، شرایط قیمتی و حمل متفاوتی دارد." },
              { t: "مقصد تحویل", b: "هزینهٔ حمل و روش بارگیری در قیمت نهایی اثر دارد." },
            ].map((item, idx) => (
              <div key={item.t} className="rounded-md border border-[#CDD1D6] bg-[#FFFFFF] p-4">
                <span className="font-mono text-2xs font-bold text-[#C2410C]" dir="ltr">
                  0{idx + 1}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-[#15181C]">{item.t}</h3>
                <p className="mt-1.5 text-xs leading-6 text-[#474E58]">{item.b}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mt-10 border-t border-[#CDD1D6] pt-8" aria-labelledby="price-clusters">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="price-clusters" className="text-base font-bold text-[#15181C]">
              مسیرهای تخصصی قیمت و محاسبهٔ ورق و پروفیل
            </h2>
            <div className="flex flex-wrap gap-2 text-xs">
              <Link href="/tools/sheet-calculator" className="font-semibold text-[#C2410C] underline-offset-4 hover:underline">
                محاسبه‌گر وزن و قیمت ورق
              </Link>
              <span className="text-[#858D97]">·</span>
              <Link href="/tools/profile-calculator" className="font-semibold text-[#C2410C] underline-offset-4 hover:underline">
                محاسبه‌گر وزن و قیمت پروفیل
              </Link>
            </div>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-3">
            {[
              {
                heading: "ورق‌های فولادی",
                links: [
                  { label: "قیمت ورق فولادی", href: "/قیمت-ورق-فولادی" },
                  { label: "قیمت ورق سیاه", href: "/قیمت-ورق-سیاه" },
                  { label: "ورق روغنی", href: "/ورق-روغنی" },
                  { label: "ورق گالوانیزه", href: "/ورق-گالوانیزه" },
                  { label: "ورق رنگی", href: "/ورق-رنگی" },
                  { label: "ورق استیل ۳۰۴", href: "/ورق-استیل" },
                ],
              },
              {
                heading: "پروفیل و قوطی",
                links: [
                  { label: "خرید پروفیل", href: "/خرید-پروفیل" },
                  { label: "قیمت پروفیل", href: "/قیمت-پروفیل" },
                  { label: "قیمت قوطی پروفیل", href: "/قیمت-قوطی-پروفیل" },
                  { label: "پروفیل سبک", href: "/پروفیل-سبک" },
                  { label: "پروفیل استیل", href: "/پروفیل-استیل" },
                ],
              },
              {
                heading: "محاسبه و استعلام",
                links: [
                  { label: "فرم استعلام رسمی", href: "/quote" },
                  { label: "محاسبه‌گر وزن مقاطع", href: "/tools/weight-calculator" },
                  { label: "جدول وزن آهن آلات", href: "/جدول-وزن-آهن-آلات" },
                  { label: "راهنمای خرید آهن آلات", href: "/راهنمای-خرید-آهن-آلات" },
                  { label: "مقالات فنی و کنترل بار", href: "/blog" },
                ],
              },
            ].map((group) => (
              <div key={group.heading} className="rounded-xl border border-[#CDD1D6] bg-white p-4">
                <h3 className="text-xs font-bold text-[#15181C]">{group.heading}</h3>
                <ul className="mt-3 space-y-2 border-t border-[#CDD1D6]/70 pt-3">
                  {group.links.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#C2410C] transition-colors hover:text-[#15181C] hover:underline"
                      >
                        <span aria-hidden="true" className="text-[#858D97]">←</span>
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/prices")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        data={collectionPageJsonLd({
          name: "قیمت روز آهن آلات و مقاطع فولادی",
          description: "فهرست قیمت‌های منتشرشده و اقلام استعلامی پروفیل، ورق، تیرآهن و میلگرد در آهن آگرین.",
          path: "/prices",
          image: PAGE_MEDIA.prices.src,
          imageAlt: PAGE_MEDIA.prices.alt,
          items: rows.map((r) => ({ name: r.name, href: `/products/${r.slug}` })),
        })}
      />
    </>
  );
}
