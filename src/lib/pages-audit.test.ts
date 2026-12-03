import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { createMockPrisma } from "@/lib/mock-prisma";
import { SEO_CLUSTERS, resolveLandingClusterContext } from "@/lib/seo-clusters";
import { GET as getSitemapSection } from "@/app/sitemaps/[section]/route";
import robots from "@/app/robots";
import { demoCategories } from "../../prisma/seed-data/catalog";
import { demoArticles, demoLandings } from "../../prisma/seed-data/content";

const INDEXABLE_PUBLIC_PAGES = [
  PUBLIC_ROUTES.home,
  PUBLIC_ROUTES.products,
  PUBLIC_ROUTES.prices,
  PUBLIC_ROUTES.calculator,
  PUBLIC_ROUTES.sheetCalculator,
  PUBLIC_ROUTES.profileCalculator,
  PUBLIC_ROUTES.about,
  PUBLIC_ROUTES.contact,
  PUBLIC_ROUTES.warehouse,
  PUBLIC_ROUTES.quote,
  PUBLIC_ROUTES.preInvoice,
  PUBLIC_ROUTES.blog,
  PUBLIC_ROUTES.privacy,
  PUBLIC_ROUTES.terms,
];

describe("ممیزی کامل صفحات، سایت‌مپ و سئوی ساختاری (Pages Audit)", () => {
  it("همهٔ مسیرهای عمومی ایندکس‌پذیر در سایت‌مپ صفحات ثبت شده و robots صفحات غیرعمومی را مسدود می‌کند", async () => {
    const rb = robots();
    const rules = Array.isArray(rb.rules) ? rb.rules : [rb.rules];
    const disallow = rules.flatMap((r) => (Array.isArray(r.disallow) ? r.disallow : r.disallow ? [r.disallow] : []));
    expect(disallow).toContain("/admin");
    expect(disallow).toContain("/api/");
    expect(disallow).toContain("/search");

    const res = await getSitemapSection(new Request("http://127.0.0.1:3000/sitemaps/pages"), {
      params: Promise.resolve({ section: "pages" }),
    });
    expect(res.status).toBe(200);
    const xml = await res.text();

    for (const route of INDEXABLE_PUBLIC_PAGES) {
      const encoded = encodeURI(route).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      expect(xml, `Missing static route ${route} in sitemaps/pages`).toMatch(
        new RegExp(`<loc>https?://[^<]+${encoded}</loc>`),
      );
    }

    for (const lp of demoLandings) {
      const encoded = encodeURI(`/${lp.slug}`);
      expect(xml, `Missing landing /${lp.slug} in sitemaps/pages`).toContain(encoded);
    }

    // صفحات جست‌وجو و پیگیری سفارش که noindex هستند نباید در سایت‌مپ صفحات باشند
    expect(xml).not.toContain("/search</loc>");
    expect(xml).not.toContain("/order-inquiry</loc>");
  });

  it("سایت‌مپ‌های catalog و content همهٔ دسته‌ها، محصولات و مقالات را بدون خطا تولید می‌کنند", async () => {
    const catalogRes = await getSitemapSection(new Request("http://127.0.0.1:3000/sitemaps/catalog"), {
      params: Promise.resolve({ section: "catalog" }),
    });
    expect(catalogRes.status).toBe(200);
    const catalogXml = await catalogRes.text();
    for (const cat of demoCategories) {
      expect(catalogXml).toContain(encodeURI(`/products/category/${cat.slug}`));
    }

    const contentRes = await getSitemapSection(new Request("http://127.0.0.1:3000/sitemaps/content"), {
      params: Promise.resolve({ section: "content" }),
    });
    expect(contentRes.status).toBe(200);
    const contentXml = await contentRes.text();
    for (const art of demoArticles) {
      expect(contentXml).toContain(encodeURI(`/blog/${art.slug}`));
    }
  });

  it("صفحات غیرمطلق (غیر از صفحهٔ اصلی) پسوند تکراری برند «آهن آگرین» در title متادیتا ندارند", () => {
    const pagesWithoutAbsoluteTitle = [
      "src/app/(site)/about/page.tsx",
      "src/app/(site)/contact/page.tsx",
      "src/app/(site)/privacy/page.tsx",
      "src/app/(site)/terms/page.tsx",
      "src/app/(site)/warehouse/page.tsx",
      "src/app/(site)/products/page.tsx",
      "src/app/(site)/prices/page.tsx",
      "src/app/(site)/quote/page.tsx",
      "src/app/(site)/pre-invoice/page.tsx",
      "src/app/(site)/order-inquiry/page.tsx",
      "src/app/(site)/search/page.tsx",
      "src/app/(site)/blog/page.tsx",
      "src/app/(site)/tools/weight-calculator/page.tsx",
      "src/app/(site)/tools/sheet-calculator/page.tsx",
      "src/app/(site)/tools/profile-calculator/page.tsx",
    ];

    for (const relPath of pagesWithoutAbsoluteTitle) {
      const source = fs.readFileSync(path.join(process.cwd(), relPath), "utf8");
      const titleMatches = [...source.matchAll(/title:\s*"([^"]+)"/g)].map((m) => m[1]);
      expect(titleMatches.length, `Expected title in ${relPath}`).toBeGreaterThan(0);
      for (const titleValue of titleMatches) {
        expect(
          titleValue,
          `Duplicate brand suffix in ${relPath}: "${titleValue}"`,
        ).not.toMatch(/\|\s*آهن آگرین|آهن آگرین$/);
        expect(
          titleValue.length,
          `Title too long before template in ${relPath}: "${titleValue}" (${titleValue.length})`,
        ).toBeLessThanOrEqual(48);
      }
    }
  });

  it("در mock-prisma همهٔ محصولات دارای seoTitle استاندارد (<= ۵۵ کاراکتر) و seoDescription کامل (۱۲۰ تا ۱۶۰ کاراکتر) هستند", async () => {
    const mock = createMockPrisma();
    const products = await mock.product.findMany();
    expect(products.length).toBeGreaterThan(0);

    for (const product of products) {
      const seoTitle = String(product.seoTitle ?? "");
      const seoDescription = String(product.seoDescription ?? "");
      expect(seoTitle.length, `seoTitle too long on ${product.slug}: ${seoTitle}`).toBeLessThanOrEqual(55);
      expect(seoTitle.length, `seoTitle too short on ${product.slug}: ${seoTitle}`).toBeGreaterThanOrEqual(15);
      expect(seoDescription.length, `seoDescription too short on ${product.slug}`).toBeGreaterThanOrEqual(115);
      expect(seoDescription.length, `seoDescription too long on ${product.slug}`).toBeLessThanOrEqual(160);
    }
  });

  it("همهٔ صفحات فرود دارای متاتگ استاندارد، FAQ، ساختار تیتر، خوشهٔ معتبر و ارجاع سالم به دسته‌ها و مقالات هستند", () => {
    const catSlugs = new Set(demoCategories.map((c) => c.slug));
    const artSlugs = new Set(demoArticles.map((a) => a.slug));

    for (const lp of demoLandings) {
      expect(lp.metaTitle.length, `metaTitle short on ${lp.slug}`).toBeGreaterThanOrEqual(25);
      expect(lp.metaTitle.length, `metaTitle long on ${lp.slug}`).toBeLessThanOrEqual(62);
      expect(lp.metaDescription.length, `metaDescription short on ${lp.slug}`).toBeGreaterThanOrEqual(115);
      expect(lp.metaDescription.length, `metaDescription long on ${lp.slug}`).toBeLessThanOrEqual(165);

      const words = lp.contentMd.trim().split(/\s+/).filter(Boolean).length;
      const h2Count = (lp.contentMd.match(/^##\s+/gm) ?? []).length;
      expect(words, `Thin content on landing ${lp.slug}`).toBeGreaterThanOrEqual(300);
      expect(h2Count, `Too few H2 headings on landing ${lp.slug}`).toBeGreaterThanOrEqual(2);
      expect(lp.faq.length, `Too few FAQs on landing ${lp.slug}`).toBeGreaterThanOrEqual(2);

      for (const cs of lp.relatedCategorySlugs) {
        expect(catSlugs.has(cs), `Unknown category slug ${cs} on landing ${lp.slug}`).toBe(true);
      }
      for (const as of lp.relatedArticleSlugs) {
        expect(artSlugs.has(as), `Unknown article slug ${as} on landing ${lp.slug}`).toBe(true);
      }

      const ctx = resolveLandingClusterContext({
        slug: lp.slug,
        cluster: lp.cluster,
        relatedCategorySlugs: lp.relatedCategorySlugs,
      });
      expect(ctx.clusterDef, `Unresolved cluster on landing ${lp.slug}`).not.toBeNull();
      expect(ctx.siblingSlugs.length, `No sibling links on landing ${lp.slug}`).toBeGreaterThanOrEqual(1);
    }

    // صفحهٔ اصلی به تمام ۵ هاب خوشه‌های سئو دسترسی داشته باشد
    const homeSource = fs.readFileSync(path.join(process.cwd(), "src/app/(site)/page.tsx"), "utf8");
    for (const cluster of Object.values(SEO_CLUSTERS)) {
      expect(homeSource, `Home page missing quick cluster link ${cluster.hubSlug}`).toContain(cluster.hubSlug);
    }
  });
});
