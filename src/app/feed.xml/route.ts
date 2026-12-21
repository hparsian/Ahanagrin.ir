import { prisma } from "@/lib/db";
import { getArticleEditorialModifiedAt } from "@/lib/article-editorial";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { escapeXml } from "@/lib/sitemap";
import { encodePath } from "@/lib/slug";

export const dynamic = "force-dynamic";

export async function GET() {
  const articles = await prisma.article
    .findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishedAt: "desc" },
      take: 50,
      select: {
        slug: true,
        title: true,
        excerpt: true,
        cluster: true,
        publishedAt: true,
        updatedAt: true,
      },
    })
    .catch(() => []);

  const lastBuildDate = articles.length
    ? articles
        .map((a) => getArticleEditorialModifiedAt(a.slug, a.updatedAt))
        .sort((a, b) => b.getTime() - a.getTime())[0]
        .toUTCString()
    : new Date("2026-12-17T13:07:56Z").toUTCString();

  const itemsXml = articles
    .map((article) => {
      const link = encodePath(`${SITE_URL}/blog/${article.slug}`);
      const pubDate = (article.publishedAt ?? article.updatedAt).toUTCString();
      const category = article.cluster ? `<category>${escapeXml(article.cluster)}</category>` : "";
      const description = escapeXml(article.excerpt);
      return [
        "<item>",
        `<title>${escapeXml(article.title)}</title>`,
        `<link>${escapeXml(link)}</link>`,
        `<guid isPermaLink="true">${escapeXml(link)}</guid>`,
        `<pubDate>${pubDate}</pubDate>`,
        `<description>${description}</description>`,
        category,
        "</item>",
      ].join("");
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${escapeXml(SITE_NAME)} — مقالات فنی آهن و فولاد</title><link>${escapeXml(SITE_URL)}</link><description>${escapeXml("راهنماهای فنی انتخاب ضخامت، مقایسه گرید ورق و پروفیل، محاسبه وزن نظری و استانداردهای فولاد.")}</description><language>fa-IR</language><lastBuildDate>${lastBuildDate}</lastBuildDate><atom:link href="${escapeXml(`${SITE_URL}/feed.xml`)}" rel="self" type="application/rss+xml"/>${itemsXml}</channel></rss>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=1800, stale-while-revalidate=3600",
    },
  });
}
