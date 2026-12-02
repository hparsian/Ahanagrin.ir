import { prisma } from "@/lib/db";
import { urlset, xmlResponse, type SitemapEntry } from "@/lib/sitemap";

export const dynamic = "force-dynamic";

const staticPages: SitemapEntry[] = [
  { loc: "/", changefreq: "daily", priority: 1 },
  { loc: "/products", changefreq: "daily", priority: 0.9 },
  { loc: "/prices", changefreq: "daily", priority: 0.8 },
  { loc: "/tools/weight-calculator", changefreq: "monthly", priority: 0.7 },
  { loc: "/tools/sheet-calculator", changefreq: "monthly", priority: 0.8 },
  { loc: "/tools/profile-calculator", changefreq: "monthly", priority: 0.8 },
  { loc: "/about", changefreq: "monthly", priority: 0.6 },
  { loc: "/contact", changefreq: "monthly", priority: 0.6 },
  { loc: "/warehouse", changefreq: "monthly", priority: 0.6 },
  { loc: "/quote", changefreq: "monthly", priority: 0.7 },
  { loc: "/pre-invoice", changefreq: "monthly", priority: 0.6 },
  { loc: "/blog", changefreq: "weekly", priority: 0.7 },
  { loc: "/privacy", changefreq: "yearly", priority: 0.3 },
  { loc: "/terms", changefreq: "yearly", priority: 0.3 },
];

export async function GET(_request: Request, { params }: { params: Promise<{ section: string }> }) {
  const { section } = await params;

  if (section === "pages") {
    const landings = await prisma.landingPage
      .findMany({
        where: { isActive: true },
        select: { slug: true, updatedAt: true },
      })
      .catch(() => []);
    const entries: SitemapEntry[] = [
      ...staticPages,
      ...landings.map((page) => ({
        loc: `/${page.slug}`,
        lastmod: page.updatedAt,
        changefreq: "monthly" as const,
        priority: 0.7,
      })),
    ];
    return xmlResponse(urlset(entries));
  }

  if (section === "catalog") {
    const [categories, products] = await Promise.all([
      prisma.category
        .findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } })
        .catch(() => []),
      prisma.product
        .findMany({
          where: { isActive: true },
          select: { slug: true, updatedAt: true },
          orderBy: { updatedAt: "desc" },
          take: 5000,
        })
        .catch(() => []),
    ]);
    const entries: SitemapEntry[] = [
      ...categories.map((category) => ({
        loc: `/products/category/${category.slug}`,
        lastmod: category.updatedAt,
        changefreq: "weekly" as const,
        priority: 0.8,
      })),
      ...products.map((product) => ({
        loc: `/products/${product.slug}`,
        lastmod: product.updatedAt,
        changefreq: "weekly" as const,
        priority: 0.7,
      })),
    ];
    return xmlResponse(urlset(entries));
  }

  if (section === "content") {
    const articles = await prisma.article
      .findMany({
        where: { status: "PUBLISHED" },
        select: { slug: true, updatedAt: true },
        orderBy: { publishedAt: "desc" },
        take: 5000,
      })
      .catch(() => []);
    const entries: SitemapEntry[] = articles.map((article) => ({
      loc: `/blog/${article.slug}`,
      lastmod: article.updatedAt,
      changefreq: "monthly" as const,
      priority: 0.6,
    }));
    return xmlResponse(urlset(entries));
  }

  return new Response("not found", { status: 404 });
}
