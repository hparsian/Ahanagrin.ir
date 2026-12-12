import { prisma } from "@/lib/db";
import {
  getArticleMedia,
  getCategoryImage,
  getLandingMedia,
  getProductMedia,
  isLegacySharedImage,
  PAGE_MEDIA,
  resolveStoredMediaUrl,
} from "@/lib/category-media";
import { urlset, xmlResponse, type SitemapEntry } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

const staticPages: SitemapEntry[] = [
  {
    loc: "/",
    changefreq: "daily",
    priority: 1,
    images: [{ loc: PAGE_MEDIA.home.src, title: "آهن آگرین", caption: PAGE_MEDIA.home.alt }],
  },
  {
    loc: "/products",
    changefreq: "daily",
    priority: 0.9,
    images: [{ loc: PAGE_MEDIA.products.src, title: "کاتالوگ محصولات فولادی", caption: PAGE_MEDIA.products.alt }],
  },
  {
    loc: "/prices",
    changefreq: "daily",
    priority: 0.8,
    images: [{ loc: PAGE_MEDIA.prices.src, title: "قیمت روز آهن آلات", caption: PAGE_MEDIA.prices.alt }],
  },
  {
    loc: "/tools/weight-calculator",
    changefreq: "monthly",
    priority: 0.7,
    images: [
      { loc: PAGE_MEDIA.weightCalculator.src, title: "محاسبه‌گر وزن آهن آلات", caption: PAGE_MEDIA.weightCalculator.alt },
    ],
  },
  {
    loc: "/tools/sheet-calculator",
    changefreq: "monthly",
    priority: 0.8,
    images: [
      { loc: PAGE_MEDIA.sheetCalculator.src, title: "محاسبه‌گر تخصصی وزن و قیمت ورق", caption: PAGE_MEDIA.sheetCalculator.alt },
    ],
  },
  {
    loc: "/tools/profile-calculator",
    changefreq: "monthly",
    priority: 0.8,
    images: [
      {
        loc: PAGE_MEDIA.profileCalculator.src,
        title: "محاسبه‌گر تخصصی وزن و قیمت پروفیل",
        caption: PAGE_MEDIA.profileCalculator.alt,
      },
    ],
  },
  {
    loc: "/about",
    changefreq: "monthly",
    priority: 0.6,
    images: [{ loc: PAGE_MEDIA.about.src, title: "دربارهٔ آهن آگرین", caption: PAGE_MEDIA.about.alt }],
  },
  {
    loc: "/contact",
    changefreq: "monthly",
    priority: 0.6,
    images: [{ loc: PAGE_MEDIA.contact.src, title: "تماس با واحد فروش آهن آگرین", caption: PAGE_MEDIA.contact.alt }],
  },
  {
    loc: "/warehouse",
    changefreq: "monthly",
    priority: 0.6,
    images: [{ loc: PAGE_MEDIA.warehouse.src, title: "انبارهای شادآباد و شمس‌آباد", caption: PAGE_MEDIA.warehouse.alt }],
  },
  {
    loc: "/quote",
    changefreq: "monthly",
    priority: 0.7,
    images: [{ loc: PAGE_MEDIA.quote.src, title: "فرم استعلام قیمت آهن آلات", caption: PAGE_MEDIA.quote.alt }],
  },
  {
    loc: "/pre-invoice",
    changefreq: "monthly",
    priority: 0.6,
    images: [{ loc: PAGE_MEDIA.preInvoice.src, title: "درخواست پیش‌فاکتور", caption: PAGE_MEDIA.preInvoice.alt }],
  },
  {
    loc: "/blog",
    changefreq: "weekly",
    priority: 0.7,
    images: [{ loc: PAGE_MEDIA.blog.src, title: "مقالات فنی آهن و فولاد", caption: PAGE_MEDIA.blog.alt }],
  },
  {
    loc: "/privacy",
    changefreq: "yearly",
    priority: 0.3,
    images: [{ loc: PAGE_MEDIA.privacy.src, title: "حریم خصوصی آهن آگرین", caption: PAGE_MEDIA.privacy.alt }],
  },
  {
    loc: "/terms",
    changefreq: "yearly",
    priority: 0.3,
    images: [{ loc: PAGE_MEDIA.terms.src, title: "قوانین و مقررات آهن آگرین", caption: PAGE_MEDIA.terms.alt }],
  },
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
    const entries: SitemapEntry[] = [
      ...staticPages,
      ...landings.map((page) => {
        const media = getLandingMedia(page);
        return {
          loc: `/${page.slug}`,
          lastmod: page.updatedAt,
          changefreq: "monthly" as const,
          priority: 0.7,
          images: [{ loc: media.src, title: page.title, caption: media.alt }],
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
          },
          orderBy: { updatedAt: "desc" },
          take: 5000,
        }),
      ]);
    } catch {
      return unavailable();
    }
    const entries: SitemapEntry[] = [
      ...categories.map((category) => {
        const fallback = getCategoryImage(category.iconKey, category.slug);
        const catLoc = resolveStoredMediaUrl(category.imageUrl, fallback.src);
        return {
          loc: `/products/category/${category.slug}`,
          lastmod: category.updatedAt,
          changefreq: "weekly" as const,
          priority: 0.8,
          images: [
            {
              loc: catLoc,
              title: category.name,
              caption: category.imageAlt && catLoc === category.imageUrl ? category.imageAlt : fallback.alt,
            },
          ],
        };
      }),
      ...products.map((product) => {
        const fallback = getProductMedia(product);
        const validImgs = product.images.filter((img) => !isLegacySharedImage(img.url));
        const imgs = validImgs.length
          ? validImgs.map((img) => ({
              loc: img.url,
              title: product.name,
              caption: img.alt ?? fallback.alt,
            }))
          : [{ loc: fallback.src, title: product.name, caption: fallback.alt }];
        return {
          loc: `/products/${product.slug}`,
          lastmod: product.updatedAt,
          changefreq: "weekly" as const,
          priority: 0.7,
          images: imgs,
        };
      }),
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
    const entries: SitemapEntry[] = articles.map((article) => {
      const media = getArticleMedia(article);
      return {
        loc: `/blog/${article.slug}`,
        lastmod: article.updatedAt,
        changefreq: "monthly" as const,
        priority: 0.6,
        images: [{ loc: media.src, title: article.title, caption: media.alt }],
      };
    });
    return xmlResponse(urlset(entries));
  }

  return new Response("not found", { status: 404 });
}
