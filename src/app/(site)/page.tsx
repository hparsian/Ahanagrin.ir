import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, BadgeCheck, FileSpreadsheet, Mail, MapPin } from "lucide-react";
import { prisma } from "@/lib/db";
import { displayPrice, getFeaturedCategories, getCategories, getFeaturedProducts, getProducts } from "@/lib/catalog";
import { getHomeSections, getLandingPages, getPublishedArticles } from "@/lib/content";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { resolveHomeContent } from "@/lib/home";
import { PAGE_MEDIA } from "@/lib/category-media";
import { CoverageNetworkVisual } from "@/components/site/TechnicalVisualCard";
import { buildMetadata } from "@/lib/seo";
import { HOME_SEO_KEYWORDS } from "@/lib/seo-clusters";
import {
  PUBLIC_ROUTES,
  SECONDARY_MOBILE,
  WAREHOUSE_1_ADDRESS,
  WAREHOUSE_1_LABEL,
  WAREHOUSE_2_ADDRESS,
  WAREHOUSE_2_LABEL,
} from "@/lib/constants";
import { formatJalali, formatNumber, telHref } from "@/lib/format";
import { Hero } from "@/components/site/Hero";
import { PriceTicker } from "@/components/site/PriceTicker";
import { CategoryCard, ProductCard, ArticleCard } from "@/components/site/Cards";
import { InquiryForm } from "@/components/site/InquiryForm";
import { Calculator } from "@/components/site/Calculator";
import { RevealBlock } from "@/components/site/MotionReveal";
import { ButtonLink } from "@/components/ui/Button";
import { Icon, SectionHeading } from "@/components/ui/Icons";
import { PhoneIcon } from "@/components/ui/SocialIcons";
import { SocialLinks } from "@/components/site/SocialLinks";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  return buildMetadata({
    title: `${settings.brandName} | قیمت روز پروفیل، ورق و مقاطع فولادی`,
    description:
      "تأمین پروفیل صنعتی و ساختمانی، قوطی، ورق سیاه، روغنی، گالوانیزه، رنگی، استیل، تیرآهن و میلگرد در تهران و سراسر ایران با استعلام قیمت روز.",
    path: "/",
    image: PAGE_MEDIA.home.src,
    imageAlt: PAGE_MEDIA.home.alt,
    absoluteTitle: true,
    keywords: HOME_SEO_KEYWORDS,
  });
}

const whyLinks = [
  PUBLIC_ROUTES.products,
  PUBLIC_ROUTES.warehouse,
  `${PUBLIC_ROUTES.warehouse}#logistics-process`,
  PUBLIC_ROUTES.prices,
  PUBLIC_ROUTES.quote,
  PUBLIC_ROUTES.orderInquiry,
];

export default async function HomePage() {
  const [
    settings,
    sections,
    featuredCategories,
    allCategories,
    featuredProducts,
    articles,
    landings,
    priceCandidates,
  ] = await Promise.all([
    getSettings(),
    getHomeSections(),
    getFeaturedCategories(),
    getCategories(),
    getFeaturedProducts(8),
    getPublishedArticles(3),
    getLandingPages(),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }],
      take: 24,
      select: {
        id: true,
        slug: true,
        name: true,
        dimensions: true,
        unitOfSale: true,
        priceMode: true,
        priceAmount: true,
        priceUnit: true,
        pricePublished: true,
        priceUpdatedAt: true,
        priceExpiresAt: true,
        category: { select: { name: true, slug: true } },
        variants: {
          where: { isActive: true },
          take: 4,
          select: {
            sku: true,
            displayTitle: true,
            unitOfSale: true,
            priceMode: true,
            priceAmount: true,
            priceUnit: true,
            pricePublished: true,
            priceUpdatedAt: true,
            priceExpiresAt: true,
          },
        },
      },
    }),
  ]);

  const content = resolveHomeContent(sections);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile ?? settings.landline;
  const categoryOptions = allCategories.map((category) => ({ id: category.id, name: category.name }));
  const totalProductCount = allCategories.reduce((sum, category) => sum + category.productCount, 0);
  const showcase = featuredProducts.length
    ? featuredProducts
    : (await getProducts({ pageSize: 8, page: 1 })).items;

  // ردیف‌های واقعی تابلوی قیمت روز برای صفحه اصلی
  const boardRows: {
    id: string;
    name: string;
    categoryName: string;
    slug: string;
    variantSku?: string;
    unit: string;
    priceText: string;
    isPublishedPrice: boolean;
    updatedAt: Date | null;
  }[] = [];

  for (const p of priceCandidates) {
    let addedVariant = false;
    for (const v of p.variants) {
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
        addedVariant = true;
        boardRows.push({
          id: `${p.id}-${v.sku}`,
          name: `${p.name} — ${v.displayTitle}`,
          categoryName: p.category.name,
          slug: p.slug,
          variantSku: v.sku,
          unit: v.priceUnit ?? v.unitOfSale,
          priceText: vp.text,
          isPublishedPrice: true,
          updatedAt: v.priceUpdatedAt,
        });
      }
    }
    if (!addedVariant) {
      const bp = displayPrice(
        {
          priceMode: p.priceMode,
          pricePublished: p.pricePublished,
          priceAmount: p.priceAmount == null ? null : String(p.priceAmount),
          priceUpdatedAt: p.priceUpdatedAt,
          priceExpiresAt: p.priceExpiresAt ?? null,
          priceUnit: p.priceUnit,
        },
        settings,
      );
      boardRows.push({
        id: p.id,
        name: p.dimensions ? `${p.name} (${p.dimensions})` : p.name,
        categoryName: p.category.name,
        slug: p.slug,
        unit: p.priceUnit ?? p.unitOfSale,
        priceText: bp.kind === "price" ? bp.text : "استعلام قیمت روز",
        isPublishedPrice: bp.kind === "price",
        updatedAt: bp.kind === "price" ? p.priceUpdatedAt : null,
      });
    }
  }

  const publishedCount = boardRows.filter((r) => r.isPublishedPrice).length;
  // نوار قیمت زیر هدر: فقط نرخ‌های منتشرشدهٔ همان تابلوی قیمت صفحهٔ اصلی
  const tickerItems = settings.pricesEnabled
    ? boardRows
        .filter((r) => r.isPublishedPrice)
        .slice(0, 16)
        .map((r) => ({
          id: r.id,
          name: r.name,
          slug: r.slug,
          variantSku: r.variantSku,
          unit: r.unit,
          priceText: r.priceText,
        }))
    : [];
  const topBoardRows = boardRows
    .sort((a, b) => Number(b.isPublishedPrice) - Number(a.isPublishedPrice))
    .slice(0, 6);

  const primaryCategories = featuredCategories.slice(0, 2);
  const secondaryCategories = featuredCategories.slice(2, 6);

  return (
    <>
      <PriceTicker items={tickerItems} href={PUBLIC_ROUTES.prices} />

      <Hero
        settings={settings}
        content={content.hero}
        whatsappHref={wa}
        telegramHref={tg}
        categoryCount={allCategories.length}
        productCount={totalProductCount}
      />

      {/* نوار واقعیت‌های کسب‌وکار — معماری شبکه‌ای */}
      <section aria-label="اطلاعات کلیدی" className="border-b border-[#CDD1D6] bg-[#FFFFFF]">
        <div className="container-page grid grid-cols-2 divide-x divide-x-reverse divide-[#CDD1D6] lg:grid-cols-4">
          {[
            { label: "گروه‌های محصول", value: `${formatNumber(allCategories.length)} گروه فولادی` },
            { label: "دفتر مرکزی", value: "تهران، صادقیه" },
            { label: "انبارها", value: "شادآباد (اخوان یارلو) و شمس‌آباد (گلشید سه)" },
            { label: "پوشش ارسال", value: settings.salesCoverage ?? "تهران و سراسر ایران" },
          ].map((item) => (
            <div key={item.label} className="px-4 py-5 sm:px-5">
              <p className="text-2xs font-medium text-[#5B6470]">{item.label}</p>
              <p className="mt-1 text-[0.86rem] font-bold text-[#15181C] tabular-nums">{item.value}</p>
            </div>
          ))}
        </div>
      </section>

      {/* گروه‌های شاخص — چیدمان نامتقارن ادیتوریال */}
      <section className="container-page py-14 sm:py-16" aria-labelledby="featured-categories">
        <SectionHeading
          eyebrow="محصولات شاخص"
          title={content.categories.title}
          subtitle={content.categories.subtitle}
          action={{ label: "همهٔ محصولات", href: PUBLIC_ROUTES.products }}
        />

        <RevealBlock className="mt-8 space-y-4">
          {primaryCategories.length ? (
            <div id="featured-categories" className="grid gap-4 lg:grid-cols-2">
              {primaryCategories.map((category) => (
                <CategoryCard key={category.id} category={category} featuredLarge />
              ))}
            </div>
          ) : null}

          {secondaryCategories.length ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              {secondaryCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))}
            </div>
          ) : null}
        </RevealBlock>

        {allCategories.length > 6 ? (
          <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {allCategories.slice(6).map((category) => (
              <Link
                key={category.id}
                href={`/products/category/${category.slug}`}
                className="flex items-center justify-between rounded-xl border border-[#D3D7DB] bg-[#FAFAF9] px-4 py-3 text-xs font-semibold text-[#15181C] transition-colors hover:border-[#1E2228] hover:bg-white hover:text-[#C2410C]"
              >
                <span>{category.name}</span>
                <span className="text-[#5B6470]">←</span>
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      {/* تابلوی قیمت روز آهن‌آلات */}
      <section className="border-y border-[#CDD1D6] bg-[#FFFFFF] py-14 sm:py-16" aria-labelledby="home-price-board">
        <div className="container-page">
          <SectionHeading
            eyebrow="شفافیت نرخ"
            title="تابلوی قیمت روز و استعلام سریع مقاطع"
            subtitle={
              settings.pricesEnabled && publishedCount > 0
                ? "قیمت‌های دارای اعتبار فعال با تاریخ به‌روزرسانی؛ برای اقلام استعلامی نرخ لحظه‌ای با واحد فروش تأیید می‌شود."
                : "به‌دلیل نوسان روزانهٔ بازار فولاد، قیمت هر مقطع بر اساس تاریخ استعلام، کارخانه و تناژ سفارش اعلام می‌شود."
            }
            action={{ label: "صفحهٔ کامل قیمت روز", href: PUBLIC_ROUTES.prices }}
          />

          <div id="home-price-board" className="mt-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#D3D7DB] bg-[#EDEEEF]/80 px-4 py-2.5 text-2xs">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <span className="inline-flex items-center gap-1.5 font-semibold text-[#15181C]">
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#C2410C]" aria-hidden="true" />
                  نرخ منتشرشده (معتبر و تاریخ‌دار)
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium text-[#474E58]">
                  <FileSpreadsheet className="h-3.5 w-3.5 shrink-0 text-[#646C77]" aria-hidden="true" />
                  استعلام قیمت (وابسته به کارخانه و تناژ)
                </span>
              </div>
              <span className="font-mono text-[#525A65] tabular-nums">
                {publishedCount > 0
                  ? `${formatNumber(publishedCount)} نرخ فعال`
                  : `${formatNumber(topBoardRows.length)} مقطع منتخب`}
              </span>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {topBoardRows.map((row) => {
                const productHref = row.variantSku
                  ? `/products/${row.slug}?variant=${encodeURIComponent(row.variantSku)}`
                  : `/products/${row.slug}`;
                const quoteHref = row.variantSku
                  ? `/quote?product=${row.slug}&variant=${encodeURIComponent(row.variantSku)}`
                  : `/quote?product=${row.slug}`;

                return (
                  <article
                    key={row.id}
                    data-price-status={row.isPublishedPrice ? "published" : "quote"}
                    className={`flex min-w-0 flex-col justify-between rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 ${
                      row.isPublishedPrice
                        ? "border-[#1E2228] bg-white shadow-card hover:border-[#15181C]"
                        : "border-[#D3D7DB] bg-[#FAFAF9] hover:border-[#1E2228] hover:bg-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-2xs">
                        <span className="truncate font-medium text-[#5B6470]">
                          {row.categoryName} · {row.unit}
                        </span>
                        {row.isPublishedPrice ? (
                          <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#C2410C]">
                            <BadgeCheck className="h-3.5 w-3.5 text-[#C2410C]" aria-hidden="true" />
                            نرخ منتشرشده
                          </span>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1 font-medium text-[#525A65]">
                            <FileSpreadsheet className="h-3.5 w-3.5 text-[#646C77]" aria-hidden="true" />
                            استعلام قیمت
                          </span>
                        )}
                      </div>

                      <h3 className="mt-3 break-words text-sm font-bold leading-6 text-[#15181C]">
                        <Link href={productHref} className="hover:text-[#C2410C]">
                          {row.name}
                        </Link>
                      </h3>
                    </div>

                    <div
                      className={`mt-4 flex flex-wrap items-end justify-between gap-3 border-t pt-3 ${
                        row.isPublishedPrice ? "border-[#F4F4F2]" : "border-[#CDD1D6]/80"
                      }`}
                    >
                      <div className="min-w-0 tabular-nums">
                        {row.isPublishedPrice ? (
                          <>
                            <p className="text-base font-extrabold text-[#15181C]">{row.priceText}</p>
                            {row.updatedAt ? (
                              <p className="mt-0.5 text-[0.7rem] text-[#5B6470]">
                                به‌روزرسانی: {formatJalali(row.updatedAt)}
                              </p>
                            ) : null}
                          </>
                        ) : (
                          <>
                            <p className="text-xs font-bold text-[#C2410C]">{row.priceText}</p>
                            <p className="mt-0.5 text-[0.7rem] text-[#5B6470]">تعیین نرخ روز با تماس یا فرم</p>
                          </>
                        )}
                      </div>

                      <Link
                        href={quoteHref}
                        rel="nofollow"
                        className={`inline-flex shrink-0 items-center gap-1.5 rounded-md px-3 py-2 text-2xs font-semibold transition-colors ${
                          row.isPublishedPrice
                            ? "bg-[#1E2228] text-[#F4F4F2] hover:bg-[#15181C]"
                            : "border border-[#1E2228] bg-white text-[#1E2228] hover:bg-[#1E2228] hover:text-[#F4F4F2]"
                        }`}
                      >
                        {row.isPublishedPrice ? "استعلام و سفارش" : "استعلام نرخ"}
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* محصولات منتخب */}
      {showcase.length ? (
        <section className="container-page py-14 sm:py-16" aria-labelledby="featured-products">
          <SectionHeading
            eyebrow="کاتالوگ منتخب"
            title="محصولات پرکاربرد پروژه‌های ساختمانی و صنعتی"
            subtitle="مشخصات فنی، استاندارد و وضعیت تأمین هر محصول را ببینید و مستقیم استعلام ثبت کنید."
            action={{ label: "کاتالوگ کامل", href: PUBLIC_ROUTES.products }}
          />
          <RevealBlock className="mt-8">
            <div id="featured-products" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {showcase.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </RevealBlock>
        </section>
      ) : null}

      {/* چرا آهن آگرین — ساختار شماره‌گذاری‌شدهٔ مهندسی روی بوم سبز صنعتی */}
      <section className="border-y border-[#353B43] bg-[#1E2228] py-14 text-[#F4F4F2] sm:py-16" aria-labelledby="why-us">
        <div className="container-page">
          <SectionHeading
            eyebrow="رویکرد تأمین"
            title={content.why.title}
            subtitle={content.why.subtitle}
            tone="dark"
          />
          <div id="why-us" className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-[#353B43] bg-[#353B43] sm:grid-cols-2 lg:grid-cols-3">
            {content.why.items.map((item, idx) => (
              <div key={item.title} className="flex flex-col justify-between bg-[#1E2228] p-6">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#353B43] bg-[#1E2228] text-[#F26B1D]">
                        <Icon name={item.icon} className="h-5 w-5" />
                      </span>
                      <span className="font-mono text-xs font-bold tracking-widest text-[#F26B1D] tabular-nums" dir="ltr">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <span className="h-px flex-1 bg-[#353B43]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-[0.98rem] font-bold text-[#F4F4F2]">{item.title}</h3>
                  <p className="mt-2 text-xs leading-6 text-[#CDD1D6]">{item.body}</p>
                </div>
                <Link
                  href={whyLinks[idx] ?? PUBLIC_ROUTES.quote}
                  className="mt-5 inline-flex items-center gap-1 text-2xs font-semibold text-[#F26B1D] hover:underline"
                >
                  مشاهدهٔ بخش مرتبط ←
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* استعلام سریع + محاسبه‌گر */}
      <section className="border-b border-[#353B43] bg-[#15181C] py-14 text-[#F4F4F2] sm:py-16" aria-labelledby="quote-section">
        <div className="container-page grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="eyebrow !text-[#F26B1D]">استعلام سریع</p>
            <h2 id="quote-section" className="mt-3 text-2xl text-[#F4F4F2] sm:text-[2rem]">
              {content.quote.title}
            </h2>
            <p className="mt-4 text-sm leading-7 text-[#CDD1D6]">{content.quote.subtitle}</p>

            <div className="mt-7 space-y-3 text-sm">
              {phone ? (
                <a href={telHref(phone)} className="flex items-center gap-2.5 text-[#F4F4F2] hover:text-[#F26B1D]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#353B43] bg-[#1E2228] text-[#F26B1D]">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                  <span dir="ltr" className="tabular-nums">{phone}</span>
                </a>
              ) : null}
              {SECONDARY_MOBILE !== phone ? (
                <a href={telHref(SECONDARY_MOBILE)} className="flex items-center gap-2.5 text-[#F4F4F2] hover:text-[#F26B1D]">
                  <span className="flex h-9 w-9 items-center justify-center rounded-md border border-[#353B43] bg-[#1E2228] text-[#F26B1D]">
                    <PhoneIcon className="h-4 w-4" />
                  </span>
                  <span dir="ltr" className="tabular-nums">{SECONDARY_MOBILE}</span>
                </a>
              ) : null}
              {wa || tg || settings.mobile ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <SocialLinks
                    whatsappHref={wa}
                    telegramHref={tg}
                    tone="dark"
                    size="md"
                  />
                  {(() => {
                    const messengerDisplay = settings.whatsapp ?? settings.mobile;
                    if (!messengerDisplay || messengerDisplay === phone || messengerDisplay === SECONDARY_MOBILE) {
                      return null;
                    }
                    return (
                      <a
                        href={telHref(messengerDisplay)}
                        dir="ltr"
                        className="text-xs text-[#CDD1D6] tabular-nums transition-colors hover:text-[#F26B1D]"
                      >
                        {messengerDisplay}
                      </a>
                    );
                  })()}
                </div>
              ) : null}
              {settings.officeAddress ? (
                <p className="flex items-start gap-2.5 text-xs leading-6 text-[#858D97]">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#353B43] bg-[#1E2228] text-[#F26B1D]">
                    <MapPin className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-[#CDD1D6]">{settings.officeAddress}</span>
                </p>
              ) : null}
              {settings.email ? (
                <a
                  href={`mailto:${settings.email}`}
                  className="inline-flex items-center gap-2.5 text-xs text-[#CDD1D6] transition-colors hover:text-[#F26B1D]"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-[#353B43] bg-[#1E2228] text-[#F26B1D]">
                    <Mail className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span dir="ltr">{settings.email}</span>
                </a>
              ) : null}
            </div>

            <div className="mt-8 border-t border-[#353B43] pt-6">
              <h3 className="text-sm font-bold text-[#F4F4F2]">{content.calculator.title}</h3>
              <p className="mt-2 text-xs leading-6 text-[#858D97]">{content.calculator.subtitle}</p>
              <div className="mt-4">
                <Calculator compact />
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <InquiryForm
              type="QUOTE"
              categories={categoryOptions}
              sourcePath="/"
              title="فرم استعلام قیمت"
              description="فیلدهای ستاره‌دار الزامی است. هرچه مشخصات دقیق‌تر باشد، پاسخ قیمت سریع‌تر و دقیق‌تر خواهد بود."
            />
          </div>
        </div>
      </section>

      {/* دفتر، انبار و پوشش ارسال */}
      <section className="container-page py-14 sm:py-16" aria-labelledby="locations">
        <SectionHeading
          eyebrow="دفتر و انبار"
          title="از کجا تأمین می‌کنیم"
          subtitle={content.coverage.body}
          action={{ label: "اطلاعات انبار و حمل", href: PUBLIC_ROUTES.warehouse }}
        />
        <div id="locations" className="mt-8 grid items-stretch gap-4 lg:grid-cols-3">
          <div className="surface flex flex-col justify-between p-5">
            <div>
              <p className="text-2xs font-semibold tracking-wide text-[#5B6470]">دفتر مرکزی</p>
              <p className="mt-2 text-sm leading-7 text-[#15181C]">{settings.officeAddress ?? "در پنل مدیریت تنظیم نشده است."}</p>
              {settings.officeHours ? <p className="mt-2 text-xs text-[#5B6470]">ساعات کاری: {settings.officeHours}</p> : null}
            </div>
            {settings.officeMapUrl ? (
              <a
                href={settings.officeMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex text-xs font-semibold text-[#C2410C] hover:underline"
              >
                مشاهده روی نقشه
              </a>
            ) : (
              <Link href={PUBLIC_ROUTES.contact} className="mt-4 inline-flex text-xs font-semibold text-[#C2410C] hover:underline">
                اطلاعات تماس دفتر مرکزی ←
              </Link>
            )}
          </div>
          <div className="surface flex flex-col justify-between p-5">
            <div>
              <p className="text-2xs font-semibold tracking-wide text-[#5B6470]">انبارها</p>
              <div className="mt-2 space-y-2.5 text-sm leading-6 text-[#15181C]">
                <div>
                  <span className="block text-2xs font-medium text-[#5B6470]">{WAREHOUSE_1_LABEL}</span>
                  <p>{settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}</p>
                </div>
                <div className="border-t border-[#F4F4F2] pt-2">
                  <span className="block text-2xs font-medium text-[#5B6470]">{WAREHOUSE_2_LABEL}</span>
                  <p>{settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}</p>
                </div>
              </div>
              {settings.warehouseNote ? <p className="mt-2 text-xs text-[#5B6470]">{settings.warehouseNote}</p> : null}
            </div>
            {settings.warehouseMapUrl ? (
              <a
                href={settings.warehouseMapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex text-xs font-semibold text-[#C2410C] hover:underline"
              >
                مسیر انبار
              </a>
            ) : (
              <Link href={PUBLIC_ROUTES.warehouse} className="mt-4 inline-flex text-xs font-semibold text-[#C2410C] hover:underline">
                شرایط تحویل و بارگیری ←
              </Link>
            )}
          </div>
          <div className="flex flex-col justify-between overflow-hidden rounded-xl border border-[#2A2F36] bg-[#121418] text-[#F4F4F2]">
            <div className="p-5">
              <p className="text-2xs font-semibold tracking-wide text-[#F26B1D]">پوشش فروش</p>
              <p className="mt-2 text-lg font-bold text-[#F4F4F2]">{settings.salesCoverage ?? "تهران و سراسر ایران"}</p>
              <p className="mt-2 text-xs leading-6 text-[#CDD1D6]">
                {settings.deliveryNote ?? "ارسال بار به سراسر کشور"} — هماهنگی حمل بر اساس مقصد و حجم بار انجام می‌شود.
              </p>
            </div>
            <figure className="relative mt-auto aspect-[16/9] w-full overflow-hidden border-t border-[#353B43] bg-[#1B1F24]">
              <CoverageNetworkVisual />
              <figcaption className="sr-only">{PAGE_MEDIA.homeCoverage.caption}</figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* مقالات و راهنماهای تخصصی */}
      {articles.length || landings.length ? (
        <section className="border-t border-[#CDD1D6] bg-[#FFFFFF] py-14 sm:py-16" aria-labelledby="latest-articles">
          <div className="container-page">
            <SectionHeading
              eyebrow="دانش فنی"
              title={content.articles.title}
              subtitle={content.articles.subtitle}
              action={{ label: "همهٔ مقالات", href: PUBLIC_ROUTES.blog }}
            />
            {articles.length ? (
              <div id="latest-articles" className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {articles.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            ) : null}

            {landings.length ? (
              <div className="mt-10 border-t border-[#CDD1D6] pt-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#15181C]">
                    راهنماهای تخصصی خوشه‌های ورق فولادی، پروفیل، مقاطع سازه‌ای و استانداردها
                  </p>
                  <div className="flex flex-wrap gap-3 text-xs font-semibold">
                    <Link href="/قیمت-ورق-فولادی" className="text-[#C2410C] hover:underline">
                      صفحهٔ جامع ورق فولادی
                    </Link>
                    <Link href="/خرید-پروفیل" className="text-[#C2410C] hover:underline">
                      صفحهٔ جامع پروفیل و قوطی
                    </Link>
                    <Link href="/راهنمای-خرید-آهن-آلات" className="text-[#C2410C] hover:underline">
                      راهنمای مقاطع سازه‌ای
                    </Link>
                    <Link href="/جدول-وزن-آهن-آلات" className="text-[#C2410C] hover:underline">
                      جدول وزن آهن آلات
                    </Link>
                    <Link href="/استانداردهای-فولاد" className="text-[#C2410C] hover:underline">
                      استانداردهای فولاد
                    </Link>
                    <Link href={PUBLIC_ROUTES.profileCalculator} className="text-[#C2410C] hover:underline">
                      محاسبه‌گر پروفیل
                    </Link>
                    <Link href={PUBLIC_ROUTES.sheetCalculator} className="text-[#C2410C] hover:underline">
                      محاسبه‌گر ورق
                    </Link>
                  </div>
                </div>
                {(() => {
                  const prioritySlugs = [
                    "قیمت-ورق-فولادی",
                    "خرید-پروفیل",
                    "راهنمای-خرید-آهن-آلات",
                    "قیمت-تیرآهن",
                    "قیمت-میلگرد",
                    "ورق-گالوانیزه",
                  ];
                  const priorityMap = new Map(landings.map((lp) => [lp.slug, lp]));
                  const featured = prioritySlugs
                    .map((s) => priorityMap.get(s))
                    .filter((lp): lp is NonNullable<typeof lp> => Boolean(lp));
                  const featuredSlugs = new Set(featured.map((lp) => lp.slug));
                  const remaining = landings.filter((lp) => !featuredSlugs.has(lp.slug));
                  const cards = [...featured, ...remaining].slice(0, 6);
                  const quickSpokes = remaining.filter((lp) =>
                    [
                      "قیمت-پروفیل",
                      "قیمت-قوطی-پروفیل",
                      "پروفیل-سبک",
                      "پروفیل-مبلی",
                      "پروفیل-درب-و-پنجره",
                      "پروفیل-صنعتی",
                      "پروفیل-ساختمانی",
                      "پروفیل-گالوانیزه",
                      "پروفیل-زد",
                      "پروفیل-استیل",
                      "پروفیل-استیل-دکوراتیو",
                      "تفاوت-انواع-پروفیل",
                      "وزن-پروفیل",
                      "خرید-ورق-سیاه",
                      "قیمت-ورق-سیاه",
                      "ورق-استیل",
                      "ورق-روغنی",
                      "ورق-فلاشینگ",
                      "ورق-شیروانی",
                      "ورق-اسیدشویی",
                      "ورق-آجدار",
                      "ورق-رنگی",
                      "محاسبه-وزن-ورق",
                      "نبشی-و-ناودانی",
                      "لوله-فولادی",
                      "جدول-وزن-آهن-آلات",
                      "استانداردهای-فولاد",
                    ].includes(lp.slug),
                  );
                  return (
                    <>
                      <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {cards.map((lp) => (
                          <Link
                            key={lp.slug}
                            href={`/${lp.slug}`}
                            className="group flex flex-col justify-between rounded-xl border border-[#D3D7DB] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1E2228] hover:shadow-card"
                          >
                            <div>
                              <p className="text-2xs font-semibold text-[#C2410C]">{lp.cluster ?? "راهنمای خرید"}</p>
                              <h3 className="mt-1 text-sm font-bold text-[#15181C] group-hover:text-[#C2410C]">
                                {lp.title}
                              </h3>
                            </div>
                            <p className="mt-2 line-clamp-2 text-xs leading-6 text-[#474E58]">{lp.summary}</p>
                          </Link>
                        ))}
                      </div>
                      {quickSpokes.length ? (
                        <nav
                          aria-label="لینک‌های تخصصی خوشه‌های ورق، پروفیل و مقاطع سازه‌ای"
                          className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-[#CDD1D6]/70 pt-4 text-xs"
                        >
                          <span className="font-semibold text-[#474E58]">سایر زیرصفحات تخصصی:</span>
                          {quickSpokes.map((sp) => (
                            <Link
                              key={sp.slug}
                              href={`/${sp.slug}`}
                              className="font-medium text-[#C2410C] hover:underline"
                            >
                              {sp.title}
                            </Link>
                          ))}
                        </nav>
                      ) : null}
                    </>
                  );
                })()}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* CTA پایانی */}
      <section className="container-page py-14">
        <div className="relative overflow-hidden rounded-2xl border border-[#D3D7DB] bg-[#FAFAF9] px-6 py-10 sm:px-10">
          <div className="blueprint-light absolute inset-y-0 end-0 w-1/2 opacity-70" aria-hidden="true" />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="text-xl sm:text-2xl">مشخصات سفارش را بفرستید؛ قیمت را برای همان سفارش اعلام می‌کنیم.</h2>
              <p className="mt-3 text-sm leading-7 text-[#474E58]">
                اعلام قیمت آهن آلات به تاریخ استعلام، مقدار، مقطع و مقصد تحویل وابسته است. فرم استعلام یا تماس
                تلفنی، سریع‌ترین مسیر برای دریافت پاسخ دقیق است.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <ButtonLink href={PUBLIC_ROUTES.quote} variant="secondary" size="lg">
                درخواست استعلام قیمت
              </ButtonLink>
              <ButtonLink href={PUBLIC_ROUTES.contact} variant="outline" size="lg">
                تماس با واحد فروش
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/")} headingId="page-editorial-guide" />
      </div>

    </>
  );
}
