import { cache } from "react";
import { prisma } from "@/lib/db";
import type { NavLocation } from "@prisma/client";

export const getPublishedArticles = cache(async (limit = 9) => {
  return prisma.article.findMany({
    where: { status: "PUBLISHED", publishedAt: { not: null } },
    orderBy: { publishedAt: "desc" },
    take: limit,
    select: {
      id: true,
      slug: true,
      title: true,
      excerpt: true,
      coverImageUrl: true,
      coverAlt: true,
      cluster: true,
      readMinutes: true,
      publishedAt: true,
      tags: true,
      authorName: true,
    },
  });
});

export const getArticleBySlug = cache(async (slug: string) => {
  return prisma.article.findFirst({
    where: { slug, status: "PUBLISHED" },
    include: { author: { select: { name: true } } },
  });
});

export const getRelatedArticles = cache(async (slug: string, cluster: string | null, limit = 3) => {
  const selectFields = {
    slug: true,
    title: true,
    excerpt: true,
    coverImageUrl: true,
    coverAlt: true,
    readMinutes: true,
    publishedAt: true,
    cluster: true,
  } as const;

  const sameCluster = cluster
    ? await prisma.article.findMany({
        where: { status: "PUBLISHED", slug: { not: slug }, cluster },
        orderBy: { publishedAt: "desc" },
        take: limit,
        select: selectFields,
      })
    : [];

  if (sameCluster.length >= limit) {
    return sameCluster;
  }

  const excluded = [slug, ...sameCluster.map((item) => item.slug)];
  const fallback = await prisma.article.findMany({
    where: { status: "PUBLISHED", slug: { notIn: excluded } },
    orderBy: { publishedAt: "desc" },
    take: limit - sameCluster.length,
    select: selectFields,
  });

  return [...sameCluster, ...fallback];
});

export const getRelatedProductsBySlugs = cache(async (slugs: string[]) => {
  const cleanSlugs = slugs.map((s) => s.trim()).filter(Boolean);
  if (!cleanSlugs.length) return [];
  const rows = await prisma.product.findMany({
    where: { isActive: true, slug: { in: cleanSlugs } },
    select: {
      id: true,
      slug: true,
      name: true,
      dimensions: true,
      category: { select: { name: true, slug: true } },
    },
  });
  const bySlug = new Map(rows.map((p) => [p.slug, p]));
  return cleanSlugs.map((s) => bySlug.get(s)).filter((p): p is NonNullable<typeof p> => Boolean(p));
});

export const getLandingBySlug = cache(async (slug: string) => {
  return prisma.landingPage.findFirst({ where: { slug, isActive: true } });
});

export const getLandingPages = cache(async () => {
  return prisma.landingPage.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
    select: {
      slug: true,
      title: true,
      summary: true,
      cluster: true,
      relatedCategorySlugs: true,
      relatedArticleSlugs: true,
      faq: true,
    },
  });
});

export const getNavigation = cache(async (location: NavLocation) => {
  return prisma.navigationItem.findMany({
    where: { location, isActive: true, parentId: null },
    orderBy: { sortOrder: "asc" },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });
});

export const getHomeSections = cache(async () => {
  const rows = await prisma.homeSection.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } });
  const map: Record<string, { title: string | null; subtitle: string | null; body: string | null; data: unknown }> = {};
  for (const row of rows) {
    map[row.key] = { title: row.title, subtitle: row.subtitle, body: row.body, data: row.data };
  }
  return map;
});

export async function getSearchResults(q: string, page = 1, pageSize = 10) {
  const term = q.trim();
  if (!term) {
    return { products: [], articles: [], landings: [], total: 0, page, totalPages: 1 };
  }
  const [products, articles, landings] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: term, mode: "insensitive" } },
          { description: { contains: term, mode: "insensitive" } },
          { standard: { contains: term, mode: "insensitive" } },
          { dimensions: { contains: term, mode: "insensitive" } },
          { tags: { has: term } },
          {
            variants: {
              some: {
                isActive: true,
                OR: [
                  { sku: { contains: term, mode: "insensitive" } },
                  { displayTitle: { contains: term, mode: "insensitive" } },
                  { dimensions: { contains: term, mode: "insensitive" } },
                ],
              },
            },
          },
        ],
      },
      take: pageSize,
      select: { id: true, slug: true, name: true, category: { select: { name: true } }, description: true },
    }),
    prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: term, mode: "insensitive" } },
          { excerpt: { contains: term, mode: "insensitive" } },
          { contentMd: { contains: term, mode: "insensitive" } },
        ],
      },
      take: pageSize,
      select: { slug: true, title: true, excerpt: true },
    }),
    prisma.landingPage.findMany({
      where: {
        isActive: true,
        OR: [
          { title: { contains: term, mode: "insensitive" } },
          { summary: { contains: term, mode: "insensitive" } },
        ],
      },
      take: pageSize,
      select: { slug: true, title: true, summary: true },
    }),
  ]);

  const total = products.length + articles.length + landings.length;
  return { products, articles, landings, total, page, totalPages: 1 };
}
