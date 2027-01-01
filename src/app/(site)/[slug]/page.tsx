import Image from "next/image";
import { reviewLandingEditorial } from "@/lib/editorial-review";
import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getLandingEditorial } from "@/lib/editorial-landing";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import { PageHero } from "@/components/site/PageHero";
import { Prose } from "@/components/ui/Prose";
import { JsonLd } from "@/components/ui/JsonLd";
import { ButtonLink } from "@/components/ui/Button";
import { InquiryForm } from "@/components/site/InquiryForm";
import { ProfileVisual } from "@/components/site/ProfileVisual";
import { TechnicalVisualCard } from "@/components/site/TechnicalVisualCard";
import { FaqSection } from "@/components/site/FaqSection";
import { PurchaseQuickGuide } from "@/components/site/PurchaseQuickGuide";
import { PriceTrendChart } from "@/components/site/PriceTrendChart";
import { SheetCalculatorSuite, type SheetToolTab } from "@/components/site/SheetCalculatorSuite";
import { ProfileCalculatorSuite, type ProfileToolTab } from "@/components/site/ProfileCalculatorSuite";
import { CompetitiveSpecMatrix } from "@/components/site/CompetitiveSpecMatrix";
import { Calculator } from "@/components/site/Calculator";
import { getLandingBySlug, getLandingPages, getPublishedArticles, getRelatedProductsBySlugs } from "@/lib/content";
import { getCategories, getProducts } from "@/lib/catalog";
import { getReferencePriceHistory } from "@/lib/price-history";
import { getLowestActivePrices, datedPriceTitle, getLandingPriceTable, landingPriceInput } from "@/lib/landing-prices";
import { LandingPriceTable } from "@/components/site/LandingPriceTable";
import { getPurchaseIntent, resolvePurchaseCopy, reviewPurchaseFaq } from "@/lib/purchase-intent";
import { getSettings } from "@/lib/settings";
import { buildLandingFaqs } from "@/lib/faq";
import { resolveArticleClusterContext, resolveLandingClusterContext } from "@/lib/seo-clusters";
import { getLandingMedia } from "@/lib/category-media";
import { buildMetadata, faqJsonLd, guideArticleJsonLd } from "@/lib/seo";
import { prisma } from "@/lib/db";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { encodePath, legacySlugBase, paramToSlug } from "@/lib/slug";
import { isSafeRedirectTarget } from "@/lib/security";

const SHEET_CALCULATOR_TAB_BY_SLUG: Record<string, SheetToolTab> = {
  "قیمت-ورق-فولادی": "weight",
  "قیمت-ورق-سیاه": "price",
  "خرید-ورق-سیاه": "weight",
  "ورق-روغنی": "weight",
  "ورق-گالوانیزه": "galvanized",
  "ورق-رنگی": "price",
  "ورق-استیل": "stainless",
  "ورق-فلاشینگ": "flashing",
  "ورق-شیروانی": "roofing",
  "ورق-اسیدشویی": "weight",
  "ورق-آجدار": "weight",
  "محاسبه-وزن-ورق": "weight",
};

const PROFILE_CALCULATOR_TAB_BY_SLUG: Record<string, ProfileToolTab> = {
  "خرید-پروفیل": "weight",
  "قیمت-پروفیل": "price",
  "قیمت-قوطی-پروفیل": "weight",
  "پروفیل-صنعتی": "weight",
  "پروفیل-ساختمانی": "weight",
  "پروفیل-سبک": "weight",
  "پروفیل-مبلی": "weight",
  "پروفیل-درب-و-پنجره": "table",
  "پروفیل-گالوانیزه": "table",
  "پروفیل-زد": "price",
  "پروفیل-استیل": "stainless",
  "پروفیل-استیل-دکوراتیو": "stainless",
  "وزن-پروفیل": "weight",
};

/** مسیرهای ایستای یک‌سطحی برای تغییر مسیر نامک‌های قدیمی مثل `/terms-1` → `/terms` */
const STATIC_ROUTE_BY_SLUG = new Map(
  Object.values(PUBLIC_ROUTES)
    .filter((path) => path !== "/" && path.split("/").filter(Boolean).length === 1)
    .map((path) => [path.replace(/^\//, ""), path] as const),
);

const STRUCTURAL_WEIGHT_CALCULATOR_SLUGS = new Set([
  "قیمت-تیرآهن",
  "قیمت-میلگرد",
  "نبشی-و-ناودانی",
  "لوله-فولادی",
  "جدول-وزن-آهن-آلات",
]);

const PROFILE_VISUAL_GALLERY = [
  { kind: "hollow", title: "قوطی پروفیل مربع و مستطیل", subtitle: "سایز ۲۰×۲۰ تا ۱۴۰×۱۴۰ · ضخامت ۱٫۵ تا ۶ میل" },
  { kind: "profile", title: "پروفیل سبک و مبلی (روغنی)", subtitle: "ورق سردنورد · ضخامت ۰٫۶ تا ۱٫۵ میل (قوطی ۲×۲)" },
  { kind: "window-profile", title: "پروفیل درب و پنجره", subtitle: "کلافی، لنگه، سپری، چهارچوب فرانسوی و مکزیکی" },
  { kind: "stainless-profile", title: "پروفیل استیل (۲۰۱، ۳۰۴، ۳۱۶)", subtitle: "استیل نگیر صنعتی، ضداسید و دکوراتیو طلایی PVD" },
  { kind: "angle-channel", title: "پروفیل باز (نبشی، ناودانی، زد Z)", subtitle: "مقاطع باز سازه‌ای، لاپه سوله و قاب‌بندی" },
  { kind: "pipe", title: "لوله فولادی درزدار و بدون درز", subtitle: "مقطع توخالی گرد برای سیالات، تأسیسات و پایه" },
] as const;

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const slug = paramToSlug((await params).slug);
  const storedPage = await getLandingBySlug(slug);
  if (!storedPage) return { title: "صفحه یافت نشد", robots: { index: false, follow: false } };
  const page = reviewLandingEditorial(resolvePurchaseCopy(storedPage));
  const clusterCtx = resolveLandingClusterContext({
    slug: page.slug,
    cluster: page.cluster,
    relatedCategorySlugs: page.relatedCategorySlugs,
  });
  const media = getLandingMedia(page);
  // صفحهٔ دارای نرخ فعال، تاریخ روز آخرین به‌روزرسانی نرخ را در عنوان می‌گیرد («قیمت … امروز ۴ دی ۱۴۰۵»).
  const settings = await getSettings();
  const priceTable = await getLandingPriceTable(
    landingPriceInput({ ...page, productSlugs: getPurchaseIntent(page.slug)?.productSlugs }),
    settings,
  ).catch(() => null);
  return buildMetadata({
    title: datedPriceTitle(page.metaTitle, priceTable?.latestUpdatedAt ?? null),
    description: page.metaDescription,
    path: `/${page.slug}`,
    image: media.src,
    imageAlt: media.alt,
    keywords: clusterCtx.keywords,
  });
}

export default async function LandingPage({ params }: { params: Promise<{ slug: string }> }) {
  const slug = paramToSlug((await params).slug);
  const storedPage = await getLandingBySlug(slug);

  if (!storedPage) {
    // مدیریت ریدایرکت‌های ۳۰۱/۳۰۲ ثبت‌شده در پنل با بررسی ایمنی مقصد
    const rule = await prisma.redirect
      .findFirst({ where: { fromPath: `/${slug}`, isActive: true, statusCode: { not: 410 } } })
      .catch(() => null);
    if (rule && isSafeRedirectTarget(rule.toPath, { allowHttpUrls: true })) {
      // مسیر فارسی باید درصد-کدگذاری شود؛ هدر Location کاراکتر غیر ASCII را نمی‌پذیرد.
      const encodedTarget = encodePath(rule.toPath);
      if (rule.statusCode === 301 || rule.statusCode === 308) {
        permanentRedirect(encodedTarget);
      }
      redirect(encodedTarget);
    }
    // نامک قدیمی با پسوند ترتیبی (`-1`/`-2`/`-3`) → تغییر مسیر دائم به مسیر پایه
    const baseSlug = legacySlugBase(slug);
    if (baseSlug) {
      const staticTarget = STATIC_ROUTE_BY_SLUG.get(baseSlug);
      if (staticTarget) permanentRedirect(staticTarget);
      if (await getLandingBySlug(baseSlug)) permanentRedirect(encodePath(`/${baseSlug}`));
    }
    notFound();
  }

  const page = reviewLandingEditorial(resolvePurchaseCopy(storedPage));
  const example = new Map([
    ["قیمت-ورق-فولادی", ["قیمت هر قطعه آماده چقدر می‌شود؟", "فرض کنید برای ۸۰ قطعه سالم، بهای ورق ۱۲ میلیون تومان و مجموع برش و حمل ۲ میلیون تومان باشد. اگر خریدار بابت فروش باقیمانده ۴۰۰ هزار تومان دریافت کند، هزینه خالص ۱۳ میلیون و ۶۰۰ هزار تومان و سهم هر قطعه ۱۷۰ هزار تومان است. این اعداد آموزشی‌اند. اگر ضایعات در اختیار برشکار است، مبلغ فروش آن را از هزینه خود کم نکنید."]],
    ["ورق-روغنی", ["اثر جهت نورد بر تعداد قطعات پرسی", "برای قطعه تخت ۳۰۰ در ۵۵۰ میلی‌متر روی برگ ۱۰۰۰ در ۲۰۰۰، سه ستون و سه ردیف جا می‌گیرد. اگر نقشه چرخش را مجاز بداند، یک ستون ۵۵۰ میلی‌متری با شش قطعه و یک ستون ۳۰۰ میلی‌متری با سه قطعه هم می‌دهد. هر دو طرح ۹ قطعه دارند، اما در طرح دوم کنار ورق نوار پهن‌تری باقی می‌ماند. پیش از انتخاب، فاصله ابزار، ابعاد بازشده قطعه و جهت خم را با قالب‌ساز کنترل کنید."]],
    ["ورق-گالوانیزه", ["قیمت هر مترمربع پوشش مفید سقف", "اگر عرض نهایی هر برگ فرم‌دار ۱ متر و هم‌پوشانی کناری ۱۰ سانتی‌متر باشد، ۱۰ برگ کنار هم ۹٫۱ متر را می‌پوشانند، چون فقط ۹ اتصال داریم. با طول ۶ متر و بدون وصله طولی، سطح پوشیده ۵۴٫۶ مترمربع است. مجموع بهای ۱۰ برگ و فرم‌دهی را بر ۵۴٫۶ تقسیم کنید. برای سفارش واقعی عرض مفید و هم‌پوشانی مورد تأیید سازنده را بگیرید."]],
  ]).get(page.slug);
  const purchaseIntent = getPurchaseIntent(page.slug);
  const [categories, articles, allLandings, settings, purchaseProducts] = await Promise.all([
    getCategories(),
    getPublishedArticles(20),
    getLandingPages(),
    getSettings(),
    purchaseIntent?.productSlugs.length ? getRelatedProductsBySlugs(purchaseIntent.productSlugs) : Promise.resolve([]),
  ]);
  const relatedCategories = categories.filter((category) => page.relatedCategorySlugs.includes(category.slug));
  const clusterCtx = resolveLandingClusterContext({
    slug: page.slug,
    cluster: page.cluster,
    relatedCategorySlugs: page.relatedCategorySlugs,
  });
  const explicitArticles = articles.filter((article) => page.relatedArticleSlugs.includes(article.slug));
  const explicitArticleSlugs = new Set(explicitArticles.map((a) => a.slug));
  const clusterArticles = clusterCtx.clusterDef
    ? articles.filter(
        (article) =>
          !explicitArticleSlugs.has(article.slug) &&
          resolveArticleClusterContext({
            cluster: article.cluster,
            tags: article.tags,
            title: article.title,
          }).clusterDef?.key === clusterCtx.clusterDef?.key,
      )
    : [];
  const relatedArticles = [...explicitArticles, ...clusterArticles].slice(0, 4);
  const landingBySlug = new Map(allLandings.map((lp) => [lp.slug, lp]));
  const siblingLandings = clusterCtx.siblingSlugs
    .map((s) => landingBySlug.get(s))
    .filter((lp): lp is NonNullable<typeof lp> => Boolean(lp));
  const quoteHref = relatedCategories[0]
    ? `${PUBLIC_ROUTES.quote}?category=${encodeURIComponent(relatedCategories[0].slug)}`
    : PUBLIC_ROUTES.quote;
  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: page.title, href: `/${page.slug}` },
  ];

  const sheetToolTab = SHEET_CALCULATOR_TAB_BY_SLUG[page.slug] ?? null;
  const profileToolTab = PROFILE_CALCULATOR_TAB_BY_SLUG[page.slug] ?? null;

  const referenceChartConfig: { categories: string[]; title: string; ctaLabel?: string; quoteHref: string } | null =
    page.slug === "ورق-گالوانیزه"
      ? {
          categories: ["ورق-گالوانیزه"],
          title: "نمودار روند تغییرات قیمت ورق گالوانیزه",
          quoteHref: "/quote?category=ورق-گالوانیزه",
        }
      : page.slug === "قیمت-پروفیل"
        ? {
            categories: ["پروفیل-صنعتی-و-ساختمانی", "قوطی-پروفیل"],
            title: "نمودار روند تغییرات قیمت پروفیل و قوطی",
            ctaLabel: "دریافت نرخ روز پروفیل ←",
            quoteHref: "/quote?category=پروفیل-صنعتی-و-ساختمانی",
          }
        : page.slug === "قیمت-ورق-فولادی"
          ? {
              categories: ["ورق-سیاه", "ورق-روغنی", "ورق-گالوانیزه", "ورق-رنگی", "ورق-استیل"],
              title: "نمودار نرخ‌های ثبت‌شدهٔ ورق فولادی",
              quoteHref,
            }
          : page.relatedCategorySlugs.length > 0
            ? {
                categories: page.relatedCategorySlugs,
                title: `نمودار نرخ‌های ثبت‌شدهٔ ${page.title}`,
                quoteHref,
              }
            : null;
  const [categoryProducts, referencePriceHistory, todayPrices] = await Promise.all([
    relatedCategories.length
      ? getProducts({ categorySlug: relatedCategories[0].slug, pageSize: 3 })
      : Promise.resolve({ items: [] }),
    settings.pricesEnabled && referenceChartConfig
      ? getReferencePriceHistory(referenceChartConfig.categories)
      : Promise.resolve(null),
    getLandingPriceTable(
      landingPriceInput({ ...page, productSlugs: purchaseIntent?.productSlugs }),
      settings,
    ).catch(() => null),
  ]);

  const sampleProductPrices = await getLowestActivePrices(
    categoryProducts.items.map((product) => product.slug),
    settings,
  ).catch(() => new Map<string, string>());

  const quickCategory = purchaseIntent?.categorySlug
    ? categories.find((category) => category.slug === purchaseIntent.categorySlug)
    : undefined;
  const quickQuoteHref = page.slug === "پروفیل-سبک" && purchaseProducts.length
    ? `${PUBLIC_ROUTES.quote}?product=${encodeURIComponent(purchaseProducts[0].slug)}`
    : quickCategory
      ? `${PUBLIC_ROUTES.quote}?category=${encodeURIComponent(quickCategory.slug)}`
      : PUBLIC_ROUTES.quote;
  const faqs = reviewPurchaseFaq(page.slug, buildLandingFaqs({
    title: page.title,
    summary: page.summary,
    cluster: page.cluster,
    storedFaq: page.faq,
    relatedCategories,
    sampleProducts: categoryProducts.items,
    settings,
  }));
  if (page.slug === "قیمت-ورق-سیاه") {
    faqs.push(
      { question: "هر تن ورق سیاه ۲ میل چند برگ است؟", answer: "با وزن نظری، ۳۲ برگ یک در دو متر حدود ۱۰۰۵ کیلوگرم و ۲۰ برگ ۱۲۵۰ در ۲۵۰۰ میلی‌متر حدود ۹۸۱ کیلوگرم است. برای سفارش با محدودیت وزن، باسکول را ملاک قرار دهید." },
      { question: "قیمت هر برگ ورق ۳ میل چقدر بیشتر از ۲ میل است؟", answer: "با ابعاد و نرخ کیلویی برابر، ورق ۳ میل ۵۰ درصد سنگین‌تر و به همین نسبت گران‌تر است. نرخ هر ضخامت را جداگانه بررسی کنید." },
      { question: "آیا برآورد قیمت هر برگ شامل حمل و مالیات است؟", answer: "خیر. وزن نظری در نرخ کیلویی بدون مالیات ضرب می‌شود. هزینه برش، بارگیری، حمل و مالیات را در پیش‌فاکتور بررسی کنید." }
    );
  }


  const landingMedia = getLandingMedia(page);

  return (
    <>
      <PageHero
        eyebrow={page.cluster ?? "راهنمای خرید"}
        title={page.title}
        description={page.summary}
        breadcrumbs={breadcrumbs}
        stat={{
          label: "قیمت‌گذاری",
          value: todayPrices ? (
            <a href="#today-prices" className="text-sm hover:underline">
              نرخ روز{todayPrices.updatedAtText ? ` · ${todayPrices.updatedAtText}` : ""}
            </a>
          ) : (
            <span className="text-sm">بر اساس استعلام همان سفارش</span>
          ),
        }}
      />

      <div className="container-page grid gap-10 py-10 lg:grid-cols-12">
        <article className="min-w-0 lg:col-span-8">
          {todayPrices ? (
            <LandingPriceTable sheets={page.slug === "قیمت-ورق-سیاه"} table={todayPrices} quoteHref={quickQuoteHref} />
          ) : null}
          {purchaseIntent ? (
            <PurchaseQuickGuide
              heading={purchaseIntent.heading}
              lead={purchaseIntent.lead}
              checklist={purchaseIntent.checklist}
              quoteHref={quickQuoteHref}
              categoryLink={quickCategory ? {
                href: `${PUBLIC_ROUTES.products}/category/${quickCategory.slug}`,
                label: `مشاهدهٔ کالاهای گروه ${quickCategory.name}`,
              } : undefined}
              products={purchaseProducts}
              links={purchaseIntent.related
                .filter((entry) => landingBySlug.has(entry.slug))
                .map((entry) => ({ href: `/${entry.slug}`, label: entry.label }))}
            />
          ) : null}
          <figure className="mb-6 overflow-hidden rounded-xl border border-steel-200 bg-[#1A1D22]">
            <div className={`relative aspect-[16/9] w-full ${landingMedia.src ? "sm:aspect-[2/1]" : "sm:aspect-[3/1]"}`}>
              {landingMedia.src ? (
                <Image
                  src={landingMedia.src}
                  alt={landingMedia.alt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              ) : (
                <TechnicalVisualCard
                  kind={landingMedia.visualKind}
                  badge={page.cluster ?? "راهنمای تخصصی"}
                  title={page.title}
                  subtitle={page.summary}
                  tone="dark"
                />
              )}
            </div>
            <figcaption className="border-t border-steel-200 bg-white px-4 py-2.5 text-2xs leading-6 text-[#474E58]">
              {landingMedia.caption ?? landingMedia.alt}
            </figcaption>
          </figure>

          <div className="surface p-6 sm:p-8">
            <Prose content={page.contentMd} />
          </div>

          {example && (
            <section className="surface space-y-3 p-6 leading-8">
              <h2 className="text-xl font-bold">{example[0]}</h2>
              <p>{example[1]}</p>
              <Link className="inline-block underline" href="/blog/محاسبه-تعداد-ورق-و-پرت-برش">راهنمای محاسبه تعداد ورق و پرت برش با مثال کارگاهی</Link>
            </section>
          )}
          <CompetitiveSpecMatrix slug={page.slug} />
          {page.slug === "قیمت-ورق-سیاه" && (
            <section className="surface space-y-4 p-6 leading-8 sm:p-8">
              <h2 className="text-xl font-bold">انتخاب ابعاد ورق سیاه برای کاهش هزینه برش</h2>
              <p>برای ساخت ۴۰ قطعه ۶۰ در ۱۲۰ سانتی‌متر از ورق ۲ میل، روی برگ ۱۲۵ در ۲۵۰ سانتی‌متر دو قطعه در عرض و دو قطعه در طول جا می‌گیرد. روی برگ ۱۰۰ در ۲۰۰ فقط یک قطعه با برش موازی لبه‌ها جا می‌گیرد.</p>
              <table className="data-table table-fixed text-xs sm:table-auto sm:text-sm [&_th]:whitespace-normal [&_th]:break-words [&_th]:px-1 [&_td]:px-1 sm:[&_th]:px-3 sm:[&_td]:px-3">
                <caption>مقایسه خرید برای ۴۰ قطعه یکسان</caption>
                <thead><tr><th>ابعاد برگ (سانتی‌متر)</th><th>تعداد برگ</th><th>وزن خرید (کیلوگرم)</th></tr></thead>
                <tbody>
                  <tr><td>۱۰۰ × ۲۰۰</td><td>۴۰</td><td>۱٬۲۵۶</td></tr>
                  <tr><td>۱۲۵ × ۲۵۰</td><td>۱۰</td><td>۴۹۰٫۶۳</td></tr>
                </tbody>
              </table>
              <p>در این چیدمان وزن خرید حدود ۶۱ درصد کمتر می‌شود. پیش از سفارش، عرض برش و حاشیه‌گیری را با برشکار کنترل کنید. اگر باقیمانده ورق در سفارش دیگری مصرف می‌شود، ارزش آن را از هزینه این پروژه کم کنید.</p>
              <h3 className="font-bold">برای ورق ۲ تا ۵ میل چه مشخصاتی را استعلام کنیم؟</h3>
              <p>برای قطعات خم‌کاری، ضخامت واقعی، شعاع خم و کیفیت سطح را با نقشه تطبیق دهید. در خرید رول، ظرفیت دستگاه بازکن و وزن کلاف را بررسی کنید. برای شیت برشی، طول، گونیا بودن و تختی موردنیاز را در سفارش بنویسید.</p>
              <h3 className="font-bold">انتخاب بین ST37 و ST52 برای ورق ۶، ۸ و ۱۰ میل و بالاتر</h3>
              <p>ST52 معمولاً تنش تسلیم بالاتری از ST37 دارد. برای بیس‌پلیت و قطعات باربر، گرید و ضخامت را طبق نقشه سفارش دهید و هر جایگزینی را با طراح هماهنگ کنید. برای شیت فابریک، ابعاد کارخانه و امکان ارائه گواهی آزمون را پیش از خرید بپرسید.</p>
              <h3 className="font-bold">هنگام تحویل بار</h3>
              <p>تعداد برگ، وزن باسکول، پلاک و در صورت نیاز شماره ذوب روی گواهی را با سفارش تطبیق دهید. ضخامت را در چند نقطه اندازه بگیرید و پیش از برش، تابیدگی، موج و خوردگی عمیق را بررسی کنید.</p>
            </section>
          )}

          {referenceChartConfig && referencePriceHistory ? (
            <PriceTrendChart
              title={referenceChartConfig.title}
              series={referencePriceHistory}
              quoteHref={referenceChartConfig.quoteHref}
              ctaLabel={referenceChartConfig.ctaLabel}
            />
          ) : null}

          {page.slug === "تفاوت-انواع-پروفیل" ? (
            <section
              id="profile-types-visual"
              aria-labelledby="profile-types-visual-heading"
              className="mt-10 rounded-xl border border-steel-200 bg-white p-5 sm:p-6"
            >
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 id="profile-types-visual-heading" className="text-lg font-bold text-ink-950">
                    ترسیم فنی مقطع انواع پروفیل (باز، بسته، درب و پنجره و استیل)
                  </h2>
                  <p className="mt-1 text-xs text-steel-500">
                    نمای مهندسی سطح مقطع رایج‌ترین پروفیل‌ها و قوطی‌های بازار آهن ایران برای انتخاب دقیق‌تر پیش از خرید
                  </p>
                </div>
                <Link
                  href={PUBLIC_ROUTES.profileCalculator}
                  className="text-xs font-semibold text-[#C2410C] hover:underline"
                >
                  محاسبه‌گر وزن و جدول پروفیل ←
                </Link>
              </div>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {PROFILE_VISUAL_GALLERY.map((item) => (
                  <div
                    key={item.title}
                    className="overflow-hidden rounded-lg border border-[#CDD1D6] bg-white p-3"
                  >
                    <div className="h-28 w-full overflow-hidden rounded border border-[#E6E7E8] bg-[#FFFFFF]">
                      <ProfileVisual kind={item.kind} className="h-full w-full" />
                    </div>
                    <h3 className="mt-2.5 text-xs font-bold text-[#15181C]">{item.title}</h3>
                    <p className="mt-1 text-2xs leading-5 text-[#474E58]">{item.subtitle}</p>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {sheetToolTab ? (
            <section className="mt-10" aria-labelledby="embedded-sheet-calculator">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="embedded-sheet-calculator" className="text-lg font-bold text-ink-950">
                  محاسبه‌گر آنلاین وزن و برآورد فنی ورق
                </h2>
                <Link
                  href={`${PUBLIC_ROUTES.sheetCalculator}?tab=${sheetToolTab}`}
                  className="text-xs font-semibold text-[#C2410C] hover:underline"
                >
                  باز کردن صفحهٔ کامل ابزارهای ورق ←
                </Link>
              </div>
              <SheetCalculatorSuite compact initialTab={sheetToolTab} />
            </section>
          ) : null}

          {profileToolTab ? (
            <section className="mt-10" aria-labelledby="embedded-profile-calculator">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="embedded-profile-calculator" className="text-lg font-bold text-ink-950">
                  محاسبه‌گر آنلاین وزن و قیمت پروفیل و قوطی
                </h2>
                <Link
                  href={`${PUBLIC_ROUTES.profileCalculator}?tab=${profileToolTab}`}
                  className="text-xs font-semibold text-[#C2410C] hover:underline"
                >
                  باز کردن صفحهٔ کامل ابزارهای پروفیل ←
                </Link>
              </div>
              <ProfileCalculatorSuite compact initialTab={profileToolTab} />
            </section>
          ) : null}

          {!sheetToolTab && !profileToolTab && STRUCTURAL_WEIGHT_CALCULATOR_SLUGS.has(page.slug) ? (
            <section className="mt-10" aria-labelledby="embedded-weight-calculator">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 id="embedded-weight-calculator" className="text-lg font-bold text-ink-950">
                  محاسبه‌گر آنلاین وزن مقاطع و جدول میلگرد
                </h2>
                <Link
                  href={PUBLIC_ROUTES.calculator}
                  className="text-xs font-semibold text-[#C2410C] hover:underline"
                >
                  محاسبه‌گر کامل وزن تیرآهن، میلگرد و لوله ←
                </Link>
              </div>
              <Calculator compact />
            </section>
          ) : null}

          <EditorialGuide guide={getLandingEditorial(slug)} headingId="page-editorial-guide" />

          <FaqSection items={faqs} headingId="faq-heading" title="پرسش‌های متداول" />

          {relatedCategories.length ? (
            <section className="mt-10" aria-labelledby="related-categories">
              <h2 id="related-categories" className="text-lg">
                محصولات مرتبط با این راهنما
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {relatedCategories.map((category) => (
                    <Link
                      key={category.id}
                      href={`/products/category/${category.slug}`}
                      className="group flex items-center gap-3 rounded-xl border border-steel-200 p-3 transition-colors hover:border-steel-300"
                    >
                      <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-[#1A1D22]">
                        <ProfileVisual
                          kind={category.iconKey}
                          tone="dark"
                          className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-medium text-ink-900 group-hover:text-ember-700">{category.name}</p>
                        <p className="mt-0.5 text-2xs text-steel-500">
                          {formatNumber(category.productCount)} محصول ثبت‌شده
                        </p>
                      </div>
                    </Link>
                  ))}
              </div>
            </section>
          ) : null}

          {categoryProducts.items.length ? (
            <section className="mt-8" aria-labelledby="top-products">
              <h2 id="top-products" className="text-lg">
                نمونه‌هایی از این گروه
              </h2>
              <ul className="mt-3 divide-y divide-steel-100">
                {categoryProducts.items.map((product) => (
                  <li key={product.id} className="flex items-center justify-between gap-3 py-3">
                    <Link href={`/products/${product.slug}`} className="text-xs font-medium text-ink-900 hover:text-ember-700">
                      {product.name}
                    </Link>
                    {sampleProductPrices.get(product.slug) ? (
                      <Link href={`/products/${product.slug}`} className="shrink-0 text-2xs font-bold text-ember-700 tabular-nums hover:underline">
                        از {sampleProductPrices.get(product.slug)}
                      </Link>
                    ) : (
                      <Link href={`/quote?product=${product.slug}`} rel="nofollow" className="shrink-0 text-2xs text-ember-700 hover:underline">
                        استعلام قیمت
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          {siblingLandings.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="cluster-spokes">
              <h2 id="cluster-spokes" className="text-lg">
                {clusterCtx.clusterDef
                  ? `سایر صفحات تخصصی ${clusterCtx.clusterDef.name}`
                  : "سایر راهنماهای مرتبط این خوشه"}
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {siblingLandings.slice(0, 6).map((lp) => (
                  <Link
                    key={lp.slug}
                    href={`/${lp.slug}`}
                    className="rounded-xl border border-steel-200 bg-white p-4 transition-colors hover:border-ember-400"
                  >
                    <p className="text-2xs text-ember-700">{lp.cluster ?? "راهنمای تخصصی"}</p>
                    <p className="mt-1 text-xs font-semibold text-ink-950">{lp.title}</p>
                    <p className="mt-1 line-clamp-2 text-2xs leading-5 text-steel-500">{lp.summary}</p>
                  </Link>
                ))}
              </div>
            </section>
          ) : null}

          {relatedArticles.length ? (
            <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="related-reading">
              <h2 id="related-reading" className="text-lg">
                مطالعهٔ بیشتر
              </h2>
              <ul className="mt-3 space-y-2">
                {relatedArticles.map((article) => (
                  <li key={article.slug}>
                    <Link href={`/blog/${article.slug}`} className="text-xs text-steel-700 link-underline">
                      {article.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </article>

        <aside className="min-w-0 lg:col-span-4">
          <div className="sticky top-24 space-y-4">
            <div className="rounded-md border border-white/10 border-t-2 border-t-[#F26B1D] bg-[#15181C] p-5 text-white">
              <p className="text-sm font-semibold">قیمت را استعلام کنید</p>
              <p className="mt-2 text-xs leading-6 text-steel-300">
                مشخصات مقطع، ضخامت، مقدار و مقصد تحویل را بفرستید؛ کارشناس فروش قیمت را برای همان سفارش اعلام می‌کند.
              </p>
              <div className="mt-4 grid gap-2">
                <ButtonLink href={quoteHref} size="sm">
                  فرم استعلام قیمت
                </ButtonLink>
                <ButtonLink href={PUBLIC_ROUTES.products} variant="dark" size="sm">
                  کاتالوگ محصولات
                </ButtonLink>
              </div>
            </div>
            <div className="surface p-5">
              <p className="text-2xs font-semibold text-steel-500">
                {clusterCtx.clusterDef ? `لینک‌های ${clusterCtx.clusterDef.name}` : "راهنماهای مرتبط"}
              </p>
              <ul className="mt-2 space-y-1.5">
                {siblingLandings.length
                  ? siblingLandings.slice(0, 8).map((lp) => (
                      <li key={lp.slug}>
                        <Link href={`/${lp.slug}`} className="text-xs text-steel-600 hover:text-ember-700">
                          {lp.title}
                        </Link>
                      </li>
                    ))
                  : categories.slice(0, 6).map((category) => (
                      <li key={category.id}>
                        <Link
                          href={`/products/category/${category.slug}`}
                          className="text-xs text-steel-600 hover:text-ember-700"
                        >
                          {category.name}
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
            defaultCategoryId={relatedCategories[0]?.id}
            sourcePath={`/${page.slug}`}
            title="استعلام قیمت"
            description="فرم زیر را تکمیل کنید؛ پاسخ توسط واحد فروش ارائه می‌شود."
          />
        </div>
      </section>

      <JsonLd
        id="landing-article-schema"
        data={guideArticleJsonLd({
          title: page.title,
          description: page.metaDescription,
          path: `/${page.slug}`,
          updatedAt: page.updatedAt,
          modifiedAt: todayPrices?.latestUpdatedAt ?? null,
          image: landingMedia.src,
          imageAlt: landingMedia.alt,
          cluster: page.cluster,
        })}
      />
      {faqs.length ? <JsonLd data={faqJsonLd(faqs)} id="landing-faq-schema" /> : null}
    </>
  );
}
