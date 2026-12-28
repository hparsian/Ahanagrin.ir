import { prisma } from "@/lib/db";
import { getArticleEditorialDiagram, getArticleEditorialModifiedAt } from "@/lib/article-editorial";
import {
  getArticleMedia,
  getCategoryImage,
  getLandingMedia,
  getProductMedia,
  isLegacySharedImage,
  PAGE_MEDIA,
  resolveCategoryImageAlt,
  resolveStoredMediaUrl,
} from "@/lib/category-media";
import { getArticleEditorial, getToolEditorial } from "@/lib/editorial-articles";
import { getCategoryEditorial, getProductEditorial } from "@/lib/editorial-catalog";
import { getLandingEditorial } from "@/lib/editorial-landing";
import { getStaticEditorial } from "@/lib/editorial-static";
import { urlset, xmlResponse, withEditorialLastmod, type SitemapEntry } from "@/lib/sitemap";
import { getLandingPriceTable, landingPriceInput, latestPublishedPriceAt } from "@/lib/landing-prices";
import { getPurchaseIntent } from "@/lib/purchase-intent";
import { getSettings } from "@/lib/settings";
import { productLivePrice } from "@/lib/product-price-seo";
import { getReportDays } from "@/lib/market-report";

export const dynamic = "force-dynamic";

const PRICE_SELECT = {
  priceMode: true,
  pricePublished: true,
  priceAmount: true,
  priceUnit: true,
  priceUpdatedAt: true,
  priceExpiresAt: true,
} as const;

const staticPages: SitemapEntry[] = [
  {
    loc: "/",
    changefreq: "daily",
    priority: 1,
    images: PAGE_MEDIA.home.src
      ? [{ loc: PAGE_MEDIA.home.src, title: "آهن آگرین", caption: PAGE_MEDIA.home.alt }]
      : [],
  },
  { loc: "/products", changefreq: "daily", priority: 0.9 },
  {
    loc: "/prices",
    changefreq: "daily",
    priority: 0.8,
    images: PAGE_MEDIA.prices.src
      ? [{ loc: PAGE_MEDIA.prices.src, title: "قیمت روز آهن آلات و مقاطع فولادی", caption: PAGE_MEDIA.prices.alt }]
      : [],
  },
  { loc: "/tools/weight-calculator", changefreq: "monthly", priority: 0.7 },
  { loc: "/tools/sheet-calculator", changefreq: "monthly", priority: 0.8 },
  { loc: "/tools/profile-calculator", changefreq: "monthly", priority: 0.8 },
  { loc: "/about", changefreq: "monthly", priority: 0.6 },
  { loc: "/contact", changefreq: "monthly", priority: 0.6 },
  { loc: "/warehouse", changefreq: "monthly", priority: 0.6 },
  { loc: "/quote", changefreq: "monthly", priority: 0.7 },
  { loc: "/pre-invoice", changefreq: "monthly", priority: 0.6 },
  {
    loc: "/blog",
    changefreq: "weekly",
    priority: 0.7,
    images: PAGE_MEDIA.blog.src
      ? [{ loc: PAGE_MEDIA.blog.src, title: "مقالات و راهنمای خرید آهن آلات", caption: PAGE_MEDIA.blog.alt }]
      : [],
  },
  { loc: "/privacy", changefreq: "yearly", priority: 0.3 },
  { loc: "/terms", changefreq: "yearly", priority: 0.3 },
];

/**
 * خطای دیتابیس باید ۵۰۳ برگرداند، نه ۲۰۰ با urlset خالی؛
 * سایت‌مپ خالی یعنی «هیچ URL ای وجود ندارد» و به ایندکس آسیب می‌زند.
 */
function unavailable(): Response {
  return new Response("sitemap temporarily unavailable", {
    status: 503,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Retry-After": "600",
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(_request: Request, { params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;

  if (section === "pages") {
    let landings: {
      slug: string;
      title: string;
      cluster: string | null;
      relatedCategorySlugs: string[];
      updatedAt: Date;
    }[];
    try {
      landings = await prisma.landingPage.findMany({
        where: { isActive: true },
        select: {
          slug: true,
          title: true,
          cluster: true,
          relatedCategorySlugs: true,
          updatedAt: true,
        },
      });
    } catch {
      return unavailable();
    }
    // صفحه‌های دارای نرخ زنده، lastmod را از آخرین به‌روزرسانی واقعی نرخ می‌گیرند تا گوگل تازگی قیمت را ببیند.
    const settings = await getSettings();
    const [latestPriceAt, landingPriceDates] = await Promise.all([
      latestPublishedPriceAt(settings).catch(() => null),
      Promise.all(
        landings.map((page) =>
          getLandingPriceTable(
            landingPriceInput({ ...page, productSlugs: getPurchaseIntent(page.slug)?.productSlugs }),
            settings,
          )
            .then((table) => table?.latestUpdatedAt ?? null)
            .catch(() => null),
        ),
      ),
    ]);
    const newest = (a: Date | null | undefined, b: Date | null | undefined) =>
      a && b ? (a.getTime() >= b.getTime() ? a : b) : (a ?? b ?? undefined);
    // صفحهٔ قیمت روز هر گروه (/prices/<گروه>) فقط وقتی نرخ فعال دارد در نقشه می‌آید؛ lastmod همان تاریخ نرخ است.
    const priceGroups = await prisma.category
      .findMany({ where: { isActive: true }, select: { slug: true }, orderBy: { sortOrder: "asc" } })
      .catch(() => [] as { slug: string }[]);
    const groupPriceDates = await Promise.all(
      priceGroups.map((group) =>
        getLandingPriceTable({ productSlugs: [], categorySlugs: [group.slug], limit: 200 }, settings)
          .then((table) => table?.latestUpdatedAt ?? null)
          .catch(() => null),
      ),
    );
    const groupPriceEntries: SitemapEntry[] = priceGroups.flatMap((group, index) => {
      const lastmod = groupPriceDates[index];
      return lastmod
        ? [{ loc: `/prices/${group.slug}`, lastmod, changefreq: "daily" as const, priority: 0.8 }]
        : [];
    });
    const entries: SitemapEntry[] = [
      ...groupPriceEntries,
      ...staticPages.map((entry) => ({
        ...entry,
        lastmod: withEditorialLastmod(
          entry.loc === "/prices" ? newest(entry.lastmod, latestPriceAt) : entry.lastmod,
          Boolean(getStaticEditorial(entry.loc) || (
            entry.loc.startsWith("/tools/") && getToolEditorial(entry.loc.slice("/tools/".length))
          )),
        ),
      })),
      ...landings.map((page, index) => {
        const media = getLandingMedia(page);
        return {
          loc: `/${page.slug}`,
          lastmod: newest(
            withEditorialLastmod(page.updatedAt, Boolean(getLandingEditorial(page.slug))),
            landingPriceDates[index],
          ),
          changefreq: "monthly" as const,
          priority: 0.7,
          images: media.src ? [{ loc: media.src, title: page.title, caption: media.alt }] : [],
        };
      }),
    ];
    return xmlResponse(urlset(entries));
  }

  if (section === "catalog") {
    let categories: {
      slug: string;
      name: string;
      iconKey: string | null;
      imageUrl: string | null;
      imageAlt: string | null;
      updatedAt: Date;
    }[];
    let products: {
      slug: string;
      name: string;
      updatedAt: Date;
      category: { slug: string; iconKey: string | null; name: string };
      images: { url: string; alt: string | null }[];
      priceMode: "QUOTE" | "FIXED";
      pricePublished: boolean;
      priceAmount: { toString(): string } | null;
      priceUnit: string | null;
      priceUpdatedAt: Date | null;
      priceExpiresAt: Date | null;
      variants: {
        priceMode: "QUOTE" | "FIXED";
        pricePublished: boolean;
        priceAmount: { toString(): string } | null;
        priceUnit: string | null;
        priceUpdatedAt: Date | null;
        priceExpiresAt: Date | null;
      }[];
    }[];
    try {
      [categories, products] = await Promise.all([
        prisma.category.findMany({
          where: { isActive: true },
          select: {
            slug: true,
            name: true,
            iconKey: true,
            imageUrl: true,
            imageAlt: true,
            updatedAt: true,
          },
        }),
        prisma.product.findMany({
          where: { isActive: true },
          select: {
            slug: true,
            name: true,
            updatedAt: true,
            category: { select: { slug: true, iconKey: true, name: true } },
            images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 5 },
            ...PRICE_SELECT,
            variants: { where: { isActive: true }, select: PRICE_SELECT },
          },
          orderBy: { updatedAt: "desc" },
          take: 5000,
        }),
      ]);
    } catch {
      return unavailable();
    }
    const catalogSettings = await getSettings();
    const entries: SitemapEntry[] = [
      ...categories.map((category) => {
        const fallback = getCategoryImage(category.iconKey, category.slug);
        const catLoc = resolveStoredMediaUrl(category.imageUrl, fallback.src);
        return {
          loc: `/products/category/${category.slug}`,
          lastmod: withEditorialLastmod(category.updatedAt, Boolean(getCategoryEditorial(category.slug))),
          changefreq: "weekly" as const,
          priority: 0.8,
          images: catLoc
            ? [
                {
                  loc: catLoc,
                  title: category.name,
                  caption: resolveCategoryImageAlt(catLoc, category.imageUrl, category.imageAlt, fallback.alt),
                },
              ]
            : [],
        };
      }),
      ...products.map((product) => {
        const fallback = getProductMedia(product);
        // محصول دارای نرخ زنده: lastmod از آخرین به‌روزرسانی واقعی نرخ و changefreq روزانه.
        const asPrice = (row: (typeof product.variants)[number]) => ({
          ...row,
          priceAmount: row.priceAmount ? row.priceAmount.toString() : null,
        });
        const live = productLivePrice([asPrice(product), ...product.variants.map(asPrice)], catalogSettings);
        const productLastmod = withEditorialLastmod(product.updatedAt, Boolean(getProductEditorial(product.slug)));
        const priceLastmod =
          live && (!productLastmod || live.latestUpdatedAt.getTime() > productLastmod.getTime())
            ? live.latestUpdatedAt
            : productLastmod;
        const validImgs = product.images.filter(
          (img) =>
            img.url &&
            !isLegacySharedImage(img.url) &&
            !(img.url.startsWith("/images/") && !img.url.startsWith("/images/prod-")),
        );
        const imgs = validImgs.length
          ? validImgs.map((img) => ({
              loc: img.url,
              title: product.name,
              caption: img.alt ?? fallback.alt,
            }))
          : fallback.src
            ? [{ loc: fallback.src, title: product.name, caption: fallback.alt }]
            : [];
        return [
          {
            loc: `/products/${product.slug}`,
            lastmod: priceLastmod,
            changefreq: live ? ("daily" as const) : ("weekly" as const),
            priority: 0.7,
            images: imgs,
          },
          {
            // صفحهٔ خواص هر محصول؛ بدون تصویر تا تصاویر در نقشهٔ سایت تکرار نشوند.
            loc: `/products/${product.slug}/specifications`,
            lastmod: withEditorialLastmod(product.updatedAt, Boolean(getProductEditorial(product.slug))),
            changefreq: "weekly" as const,
            priority: 0.5,
          },
        ];
      }).flat(),
    ];
    return xmlResponse(urlset(entries));
  }

  if (section === "content") {
    let articles: {
      slug: string;
      title: string;
      cluster: string | null;
      coverImageUrl: string | null;
      coverAlt: string | null;
      updatedAt: Date;
    }[];
    try {
      articles = await prisma.article.findMany({
        where: { status: "PUBLISHED" },
        select: {
          slug: true,
          title: true,
          cluster: true,
          coverImageUrl: true,
          coverAlt: true,
          updatedAt: true,
        },
        orderBy: { publishedAt: "desc" },
        take: 5000,
      });
    } catch {
      return unavailable();
    }
    // گزارش روزانهٔ بازار: هر روز یک آدرس تازه با lastmod آخرین به‌روزرسانی همان روز.
    const reportDays = await getReportDays().catch(() => []);
    const reportEntries: SitemapEntry[] = reportDays.length
      ? [
          { loc: "/prices/report", lastmod: reportDays[0].updatedAt, changefreq: "hourly" as const, priority: 0.8 },
          ...reportDays.map((item, index) => ({
            loc: `/prices/report/${item.slug}`,
            lastmod: item.updatedAt,
            changefreq: index === 0 ? ("hourly" as const) : ("monthly" as const),
            priority: index === 0 ? 0.8 : 0.5,
          })),
        ]
      : [];
    const articleEntries: SitemapEntry[] = articles.map((article) => {
      const baseMedia = getArticleMedia(article);
      const media = !baseMedia.src ? getArticleEditorialDiagram(article.slug) ?? baseMedia : baseMedia;
      return {
        loc: `/blog/${article.slug}`,
        lastmod: withEditorialLastmod(
          getArticleEditorialModifiedAt(article.slug, article.updatedAt),
          Boolean(getArticleEditorial(article.slug)),
        ),
        changefreq: "monthly" as const,
        priority: 0.6,
        images: media.src ? [{ loc: media.src, title: article.title, caption: media.alt }] : [],
      };
    });
    return xmlResponse(urlset([...reportEntries, ...articleEntries]));
  }

  return new Response("not found", { status: 404 });
}
