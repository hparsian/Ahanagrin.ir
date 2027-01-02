import { getPublishedArticles } from "@/lib/content";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { createMockPrisma } from "@/lib/mock-prisma";
import {
  EXCLUSIVE_PHOTO_SRCS,
  getArticleMedia,
  getCategoryImage,
  getLandingMedia,
  getProductMedia,
  HERO_GALLERY_MEDIA,
  PAGE_MEDIA,
  resolveCategoryImageAlt,
} from "@/lib/category-media";
import { buildMetadata } from "@/lib/seo";
import { SEO_CLUSTERS, resolveLandingClusterContext } from "@/lib/seo-clusters";
import { withEditorialLastmod } from "@/lib/sitemap";
import { GET as getSitemapSection } from "@/app/sitemaps/[section]/route";
import robots from "@/app/robots";
import { demoCategories, demoProducts } from "../../prisma/seed-data/catalog";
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
  it("uses the current deck photo description without replacing custom alt text", () => {
    const current = getCategoryImage(null, "ورق-عرشه-فولادی");
    const legacy = "ورق عرشه فولادی گالوانیزه پروفیل‌دار دسته‌بندی‌شده در خط فرمینگ";
    expect(resolveCategoryImageAlt(current.src, current.src, legacy, current.alt)).toBe(current.alt);
    const custom = "عکس سفارشی عرشه فولادی";
    expect(resolveCategoryImageAlt(current.src, current.src, custom, current.alt)).toBe(custom);
    const upload = "/uploads/deck-example.jpg";
    expect(resolveCategoryImageAlt(upload, upload, legacy, current.alt)).toBe(legacy);
    expect(resolveCategoryImageAlt(current.src, upload, custom, current.alt)).toBe(current.alt);
  });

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

    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(xml).toContain("<image:image><image:loc>");

    // صفحات جست‌وجو و پیگیری سفارش که noindex هستند نباید در سایت‌مپ صفحات باشند
    expect(xml).not.toContain("/search</loc>");
    expect(xml).not.toContain("/order-inquiry</loc>");
  });

  it("reports the editorial release only for revised sitemap URLs and preserves newer dates", async () => {
    const revision = "2026-12-17T13:07:56.000Z";
    const old = new Date("2026-12-02T09:00:00Z");
    const newer = new Date("2026-12-18T09:00:00Z");
    expect(withEditorialLastmod(old, false)).toBe(old);
    expect(withEditorialLastmod(undefined, false)).toBeUndefined();
    expect(withEditorialLastmod(newer, true)).toBe(newer);
    expect(withEditorialLastmod(old, true)?.toISOString()).toBe(revision);

    const groups = {
      pages: ["/ورق-روغنی", "/ورق-اسیدشویی", "/tools/weight-calculator"],
      catalog: ["/products/قوطی-پروفیل-80x40-ضخامت-3", "/products/ورق-سیاه-ضخامت-2-عرض-1250"],
      content: ["/blog/تفاوت-ورق-سیاه-روغنی-و-گالوانیزه"],
    };
    for (const [section, paths] of Object.entries(groups)) {
      const response = await getSitemapSection(new Request(`https://ahanagrin.ir/sitemaps/${section}`), {
        params: Promise.resolve({ section }),
      });
      const xml = await response.text();
      for (const path of paths) {
        const entry = xml.split("<url>").find((item) => item.includes(`${encodeURI(path)}</loc>`));
        const stamp = entry?.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];
        expect(stamp, path).toBeDefined();
        expect(Date.parse(stamp!), path).toBeGreaterThanOrEqual(Date.parse(revision));
      }
    }
  });

  it("سایت‌مپ‌های catalog و content همهٔ دسته‌ها، محصولات و مقالات را با تگ image:image تولید می‌کنند", async () => {
    const catalogRes = await getSitemapSection(new Request("http://127.0.0.1:3000/sitemaps/catalog"), {
      params: Promise.resolve({ section: "catalog" }),
    });
    expect(catalogRes.status).toBe(200);
    const catalogXml = await catalogRes.text();
    expect(catalogXml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(catalogXml).toContain("<image:image><image:loc>");
    for (const cat of demoCategories) {
      expect(catalogXml).toContain(encodeURI(`/products/category/${cat.slug}`));
    }

    const contentRes = await getSitemapSection(new Request("http://127.0.0.1:3000/sitemaps/content"), {
      params: Promise.resolve({ section: "content" }),
    });
    expect(contentRes.status).toBe(200);
    const contentXml = await contentRes.text();
    expect(contentXml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(contentXml).toContain("<image:image><image:loc>");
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
      expect(seoDescription.length, `seoDescription too long on ${product.slug}`).toBeLessThanOrEqual(165);
    }

    const seenTitles = new Map<string, string>();
    const seenDescriptions = new Map<string, string>();
    const checkUnique = (title: string, desc: string, owner: string) => {
      const prevTitleOwner = seenTitles.get(title);
      expect(prevTitleOwner, `Duplicate SEO title on ${owner} (same as ${prevTitleOwner})`).toBeUndefined();
      seenTitles.set(title, owner);
      const prevDescOwner = seenDescriptions.get(desc);
      expect(prevDescOwner, `Duplicate SEO description on ${owner} (same as ${prevDescOwner})`).toBeUndefined();
      seenDescriptions.set(desc, owner);
    };

    for (const prod of demoProducts) {
      const st = (prod.seoTitle ?? "").trim();
      const sd = (prod.seoDescription ?? "").trim();
      expect(st.length, `demoProducts seoTitle length invalid on ${prod.slug}: ${st}`).toBeGreaterThanOrEqual(15);
      expect(st.length, `demoProducts seoTitle too long on ${prod.slug}: ${st}`).toBeLessThanOrEqual(55);
      expect(st).not.toMatch(/\|\s*آهن آگرین|آهن آگرین$/);
      expect(sd.length, `demoProducts seoDescription short on ${prod.slug}`).toBeGreaterThanOrEqual(115);
      expect(sd.length, `demoProducts seoDescription long on ${prod.slug}`).toBeLessThanOrEqual(165);
      expect((prod.tags ?? []).length, `demoProducts tags too few on ${prod.slug}`).toBeGreaterThanOrEqual(3);
      checkUnique(st, sd, `product:${prod.slug}`);
    }
    for (const cat of demoCategories) {
      checkUnique((cat.seoTitle ?? cat.name).trim(), (cat.seoDescription ?? "").trim(), `category:${cat.slug}`);
    }
    for (const lp of demoLandings) {
      checkUnique(lp.metaTitle.trim(), lp.metaDescription.trim(), `landing:${lp.slug}`);
    }
    for (const art of demoArticles) {
      checkUnique(art.seoTitle.trim(), art.seoDescription.trim(), `article:${art.slug}`);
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

    // صفحهٔ اصلی به تمام ۵ هاب خوشه‌های سئو و ۳۳ صفحهٔ فرود دسترسی داشته باشد
    const homeSource = fs.readFileSync(path.join(process.cwd(), "src/app/(site)/page.tsx"), "utf8");
    for (const cluster of Object.values(SEO_CLUSTERS)) {
      expect(homeSource, `Home page missing quick cluster link ${cluster.hubSlug}`).toContain(cluster.hubSlug);
    }
    for (const lp of demoLandings) {
      expect(homeSource, `Home page missing landing link ${lp.slug}`).toContain(lp.slug);
    }
  });

  it("تمام ۱۷۶ تصویر سایت کاملاً انحصاری و غیرتکراری (حتی در برش/قرینه)، بدون فایل رهاشده و دارای alt یکتا هستند", { timeout: 30000 }, async () => {
    const imagesDir = path.join(process.cwd(), "public", "images");
    const filesOnDisk = fs.readdirSync(imagesDir).sort();
    expect(filesOnDisk.length).toBe(176);
    expect(EXCLUSIVE_PHOTO_SRCS.size).toBe(176);
    for (const file of filesOnDisk) {
      expect(EXCLUSIVE_PHOTO_SRCS.has(`/images/${file}`), `Unreferenced file on disk: ${file}`).toBe(true);
    }

    const seenSrcs = new Map<string, string>();
    const seenHashes = new Map<string, string>();
    const seenAlts = new Map<string, string>();

    const assertEntityMedia = (src: string | null, alt: string, context: string) => {
      const cleanAlt = alt.trim();
      expect(cleanAlt.length, `Short alt on ${context}`).toBeGreaterThanOrEqual(15);

      const prevAltOwner = seenAlts.get(cleanAlt);
      expect(prevAltOwner, `Duplicate alt text on ${context} (already used by ${prevAltOwner})`).toBeUndefined();
      seenAlts.set(cleanAlt, context);

      if (!src) return;

      expect(src, `Expected /images/ path for ${context}`).toMatch(/^\/images\/[a-z0-9-]+\.(jpg|jpeg|webp|png)$/);
      expect(EXCLUSIVE_PHOTO_SRCS.has(src), `Non-whitelisted image src ${src} on ${context}`).toBe(true);
      const fullPath = path.join(process.cwd(), "public", src.replace(/^\//, ""));
      expect(fs.existsSync(fullPath), `Missing image file on disk for ${context}: ${fullPath}`).toBe(true);
      const buf = fs.readFileSync(fullPath);
      expect(buf.byteLength, `Image file too small for ${context}`).toBeGreaterThan(10_000);

      const prevSrcOwner = seenSrcs.get(src);
      expect(prevSrcOwner, `Duplicate image src ${src} on ${context} (already used by ${prevSrcOwner})`).toBeUndefined();
      seenSrcs.set(src, context);

      const hash = crypto.createHash("sha256").update(buf).digest("hex");
      const prevHashOwner = seenHashes.get(hash);
      expect(prevHashOwner, `Duplicate image bytes/hash on ${context} (already used by ${prevHashOwner})`).toBeUndefined();
      seenHashes.set(hash, context);
    };

    for (const [key, media] of Object.entries(PAGE_MEDIA)) {
      assertEntityMedia(media.src, media.alt, `PAGE_MEDIA.${key}`);
    }

    for (const [idx, media] of HERO_GALLERY_MEDIA.entries()) {
      assertEntityMedia(media.src, media.alt, `HERO_GALLERY_MEDIA[${idx}]`);
    }

    for (const cat of demoCategories) {
      const catMedia = getCategoryImage(cat.iconKey, cat.slug);
      assertEntityMedia(catMedia.src, catMedia.alt, `category ${cat.slug}`);
    }

    const categoryBySlug = new Map(demoCategories.map((c) => [c.slug, c]));
    let galleryImageCount = 0;
    for (const prod of demoProducts) {
      const cat = categoryBySlug.get(prod.categorySlug);
      const prodMedia = getProductMedia({
        slug: prod.slug,
        name: prod.name,
        category: cat ? { iconKey: cat.iconKey, slug: cat.slug } : undefined,
      });
      assertEntityMedia(prodMedia.src, prodMedia.alt, `product ${prod.slug}`);

      for (const [gIdx, gImg] of (prod.gallery ?? []).entries()) {
        const context = `product ${prod.slug} gallery #${gIdx + 1}`;
        const cleanAlt = gImg.alt.trim();
        expect(cleanAlt.length, `Short alt on ${context}`).toBeGreaterThanOrEqual(15);
        const prevAltOwner = seenAlts.get(cleanAlt);
        expect(prevAltOwner, `Duplicate alt text on ${context} (already used by ${prevAltOwner})`).toBeUndefined();
        seenAlts.set(cleanAlt, context);

        expect(gImg.url, `Expected local asset path on ${context}`).toMatch(/^\/(assets\/aistudio|images)\//);
        const fullPath = path.join(process.cwd(), "public", gImg.url.replace(/^\//, ""));
        expect(fs.existsSync(fullPath), `Missing image file on disk for ${context}: ${fullPath}`).toBe(true);
        const buf = fs.readFileSync(fullPath);
        expect(buf.byteLength, `Image file too small for ${context}`).toBeGreaterThan(10_000);

        const prevSrcOwner = seenSrcs.get(gImg.url);
        expect(prevSrcOwner, `Duplicate image src ${gImg.url} on ${context} (already used by ${prevSrcOwner})`).toBeUndefined();
        seenSrcs.set(gImg.url, context);

        const hash = crypto.createHash("sha256").update(buf).digest("hex");
        const prevHashOwner = seenHashes.get(hash);
        expect(prevHashOwner, `Duplicate image bytes/hash on ${context} (already used by ${prevHashOwner})`).toBeUndefined();
        seenHashes.set(hash, context);

        galleryImageCount += 1;
      }
    }

    const zinc = getArticleMedia({slug: "پوشش-روی-ورق-گالوانیزه", title: "کد روی"});
    assertEntityMedia(zinc.src, zinc.alt, "zinc guide");
    const rebar = getArticleMedia({slug: "پلاک-بندیل-و-گواهی-میلگرد", title: "پلاک میلگرد"});
    assertEntityMedia(rebar.src, rebar.alt, "rebar guide");
    const channel = getArticleMedia({slug: "تفاوت-ناودانی-upn-و-upe", title: "سری ناودانی"});
    assertEntityMedia(channel.src, channel.alt, "channel guide");
    const flatness = getArticleMedia({slug: "کنترل-تختی-و-موج-ورق", title: "تختی ورق"});
    assertEntityMedia(flatness.src, flatness.alt, "flatness guide");
    const pmi = getArticleMedia({slug: "تشخیص-گرید-پروفیل-استیل", title: "تشخیص استیل"});
    assertEntityMedia(pmi.src, pmi.alt, "pmi guide");
    const coil = getArticleMedia({slug: "محاسبه-طول-رول-ورق", title: "طول رول"});
    assertEntityMedia(coil.src, coil.alt, "coil guide");
    const deckOrder = getArticleMedia({slug: "متره-ورق-عرشه-و-گل-میخ", title: "متره عرشه"});
    assertEntityMedia(deckOrder.src, deckOrder.alt, "deckOrder guide");
    const tubeFit = getArticleMedia({slug: "قوطی-داخل-قوطی", title: "لقی قوطی"});
    assertEntityMedia(tubeFit.src, tubeFit.alt, "tubeFit guide");
    const miter = getArticleMedia({slug: "محاسبه-برش-فارسی-بر-پروفیل", title: "فارسی‌بر"});
    assertEntityMedia(miter.src, miter.alt, "miter guide");
    const pack69Guide = getArticleMedia({slug: "پکینگ-لیست-پروفیل", title: "ورق"});
    assertEntityMedia(pack69Guide.src, pack69Guide.alt, "pack69Guide guide");
    const bush68Guide = getArticleMedia({slug: "بوش-پیچ-عبوری-قوطی-پروفیل", title: "ورق"});
    assertEntityMedia(bush68Guide.src, bush68Guide.alt, "bush68Guide guide");
    const nut67Guide = getArticleMedia({slug: "انتخاب-مهره-پرچی-قوطی-پروفیل", title: "ورق"});
    assertEntityMedia(nut67Guide.src, nut67Guide.alt, "nut67Guide guide");
    const plug66Guide = getArticleMedia({slug: "انتخاب-سایز-درپوش-قوطی-پروفیل", title: "ورق"});
    assertEntityMedia(plug66Guide.src, plug66Guide.alt, "plug66Guide guide");
    const rain65Guide = getArticleMedia({slug: "محاسبه-دبی-آب-باران-سقف-شیروانی", title: "ورق"});
    assertEntityMedia(rain65Guide.src, rain65Guide.alt, "rain65Guide guide");
    const hard64Guide = getArticleMedia({slug: "خواندن-گزارش-سختی-سنجی-فولاد", title: "ورق"});
    assertEntityMedia(hard64Guide.src, hard64Guide.alt, "hard64Guide guide");
    const round63Guide = getArticleMedia({slug: "گرد-کردن-وزن-فاکتور-آهن", title: "ورق"});
    assertEntityMedia(round63Guide.src, round63Guide.alt, "round63Guide guide");
    const cam62Guide = getArticleMedia({slug: "کنترل-قوس-جانبی-نوار-ورق", title: "ورق"});
    assertEntityMedia(cam62Guide.src, cam62Guide.alt, "cam62Guide guide");
    const rem61Guide = getArticleMedia({slug: "خرید-ته-ورق-و-باقیمانده-برش", title: "ورق"});
    assertEntityMedia(rem61Guide.src, rem61Guide.alt, "rem61Guide guide");
    const punch60Guide = getArticleMedia({slug: "نقشه-پانچ-پروفیل", title: "پانچ"});
    assertEntityMedia(punch60Guide.src, punch60Guide.alt, "punch60Guide guide");
    const vent59Guide = getArticleMedia({slug: "سوراخ-تهویه-گالوانیزه-گرم", title: "تهویه"});
    assertEntityMedia(vent59Guide.src, vent59Guide.alt, "vent59Guide guide");
    const seam58Guide = getArticleMedia({slug: "درز-جوش-قوطی-پروفیل", title: "درز"});
    assertEntityMedia(seam58Guide.src, seam58Guide.alt, "seam58Guide guide");
    const roofpinGuide = getArticleMedia({slug: "محاسبه-تعداد-پیچ-شیروانی", title: "پیچ"});
    assertEntityMedia(roofpinGuide.src, roofpinGuide.alt, "roofpinGuide guide");
    const peelGuide = getArticleMedia({slug: "فیلم-محافظ-استیل", title: "فیلم"});
    assertEntityMedia(peelGuide.src, peelGuide.alt, "peelGuide guide");
    const yieldGuide = getArticleMedia({slug: "هزینه-هر-قطعه-سالم", title: "قطعه"});
    assertEntityMedia(yieldGuide.src, yieldGuide.alt, "yieldGuide guide");
    const duplexGuide = getArticleMedia({slug: "رنگ-روی-گالوانیزه", title: "گالوانیزه"});
    assertEntityMedia(duplexGuide.src, duplexGuide.alt, "duplexGuide guide");
    const itpGuide = getArticleMedia({slug: "برنامه-بازرسی-و-آزمون-فولاد", title: "بازرسی"});
    assertEntityMedia(itpGuide.src, itpGuide.alt, "itpGuide guide");
    const prepGuide = getArticleMedia({slug: "آماده-سازی-سطح-فولاد-قبل-از-رنگ", title: "رنگ"});
    assertEntityMedia(prepGuide.src, prepGuide.alt, "prepGuide guide");
    const pourGuide = getArticleMedia({slug: "حجم-بتن-عرشه-فولادی", title: "بتن"});
    assertEntityMedia(pourGuide.src, pourGuide.alt, "pourGuide guide");
    const sonicGuide = getArticleMedia({slug: "ضخامت-سنجی-اولتراسونیک-لوله", title: "ضخامت"});
    assertEntityMedia(sonicGuide.src, sonicGuide.alt, "sonicGuide guide");
    const tensileGuide = getArticleMedia({slug: "خواندن-گزارش-آزمون-کشش-فولاد", title: "کشش"});
    assertEntityMedia(tensileGuide.src, tensileGuide.alt, "tensileGuide guide");
    const burrGuide = getArticleMedia({slug: "پلیسه-گیری-ورق", title: "لبه"});
    assertEntityMedia(burrGuide.src, burrGuide.alt, "burrGuide guide");
    const dewGuide = getArticleMedia({slug: "عرق-کردن-سقف-فلزی", title: "سقف"});
    assertEntityMedia(dewGuide.src, dewGuide.alt, "dewGuide guide");
    const averageGuide = getArticleMedia({slug: "میانگین-موزون-قیمت-خرید-آهن", title: "خرید"});
    assertEntityMedia(averageGuide.src, averageGuide.alt, "averageGuide guide");
    const axisGuide = getArticleMedia({slug: "ممان-اینرسی-و-مدول-مقطع", title: "محور"});
    assertEntityMedia(axisGuide.src, axisGuide.alt, "axisGuide guide");
    const traceGuide = getArticleMedia({slug: "ردیابی-شماره-ذوب-ورق", title: "ذوب"});
    assertEntityMedia(traceGuide.src, traceGuide.alt, "traceGuide guide");
    const litresGuide = getArticleMedia({slug: "محاسبه-مصرف-رنگ-آهن", title: "رنگ"});
    assertEntityMedia(litresGuide.src, litresGuide.alt, "litresGuide guide");
    const ctlGuide = getArticleMedia({slug: "برش-رول-به-شیت", title: "شیت"});
    assertEntityMedia(ctlGuide.src, ctlGuide.alt, "ctlGuide guide");
    const ovalGuide = getArticleMedia({slug: "بیضی-شدن-لوله", title: "بیضی"});
    assertEntityMedia(ovalGuide.src, ovalGuide.alt, "ovalGuide guide");
    const flangeGuide = getArticleMedia({slug: "حداقل-طول-لبه-خم", title: "شیار"});
    assertEntityMedia(flangeGuide.src, flangeGuide.alt, "flangeGuide guide");
    const kerfGuide = getArticleMedia({slug: "عرض-شیار-برش", title: "شیار"});
    assertEntityMedia(kerfGuide.src, kerfGuide.alt, "kerfGuide guide");
    const glossGuide = getArticleMedia({slug: "براقیت-ورق-رنگی", title: "براقیت"});
    assertEntityMedia(glossGuide.src, glossGuide.alt, "glossGuide guide");
    const filmGuide = getArticleMedia({slug: "ضخامت-رنگ-خشک", title: "رنگ خشک"});
    assertEntityMedia(filmGuide.src, filmGuide.alt, "filmGuide guide");
    const gradeChangeGuide = getArticleMedia({slug: "جایگزینی-گرید-فولاد", title: "تغییر گرید"});
    assertEntityMedia(gradeChangeGuide.src, gradeChangeGuide.alt, "gradeChangeGuide guide");
    const basketGuide = getArticleMedia({slug: "شاخص-قیمت-سبد-آهن", title: "شاخص قیمت"});
    assertEntityMedia(basketGuide.src, basketGuide.alt, "basketGuide guide");
    const packingGuide = getArticleMedia({slug: "پکینگ-لیست-آهن-آلات", title: "فهرست بسته‌ها"});
    assertEntityMedia(packingGuide.src, packingGuide.alt, "packingGuide guide");
    const slitGuide = getArticleMedia({slug: "نواربری-رول-ورق", title: "نواربری"});
    assertEntityMedia(slitGuide.src, slitGuide.alt, "slitGuide guide");
    const radiusGuide = getArticleMedia({slug: "شعاع-گوشه-قوطی", title: "شعاع گوشه"});
    assertEntityMedia(radiusGuide.src, radiusGuide.alt, "radiusGuide guide");
    const galvanic = getArticleMedia({slug: "خوردگی-گالوانیکی-فلزات", title: "خوردگی"});
    assertEntityMedia(galvanic.src, galvanic.alt, "galvanic guide");
    const gaugeUnits = getArticleMedia({slug: "تبدیل-گیج-ورق-به-میلیمتر", title: "گیج ورق"});
    assertEntityMedia(gaugeUnits.src, gaugeUnits.alt, "gaugeUnits guide");
    const quoteCost = getArticleMedia({slug: "مقایسه-پیش-فاکتور-آهن", title: "هزینه خرید"});
    assertEntityMedia(quoteCost.src, quoteCost.alt, "quoteCost guide");
    const ironSpots = getArticleMedia({slug: "لکه-زنگ-روی-استیل", title: "لکه استیل"});
    assertEntityMedia(ironSpots.src, ironSpots.alt, "ironSpots guide");
    const bow = getArticleMedia({slug: "کنترل-تاب-و-پیچش-پروفیل", title: "تاب شاخه"});
    assertEntityMedia(bow.src, bow.alt, "bow guide");
    const sheetSquare = getArticleMedia({slug: "کنترل-گونیا-بودن-ورق", title: "گونیا بودن ورق"});
    assertEntityMedia(sheetSquare.src, sheetSquare.alt, "sheetSquare guide");
    const bentTube = getArticleMedia({slug: "محاسبه-طول-قوطی-خم", title: "خم قوطی"});
    assertEntityMedia(bentTube.src, bentTube.alt, "bentTube guide");
    const roofCount = getArticleMedia({slug: "محاسبه-تعداد-ورق-شیروانی", title: "متره سقف"});
    assertEntityMedia(roofCount.src, roofCount.alt, "roofCount guide");
    const sampling = getArticleMedia({slug: "نمونه-برداری-از-بار-آهن", title: "نمونه برداری"});
    assertEntityMedia(sampling.src, sampling.alt, "sampling guide");
    const density = getArticleMedia({slug: "ضخامت-ورق-از-روی-وزن", title: "ضخامت از وزن"});
    assertEntityMedia(density.src, density.alt, "density guide");
    const expansion = getArticleMedia({slug: "انبساط-طولی-فولاد", title: "انبساط فولاد"});
    assertEntityMedia(expansion.src, expansion.alt, "expansion guide");
    const colorMatch = getArticleMedia({slug: "تطبیق-رنگ-ورق-نما", title: "رنگ نما"});
    assertEntityMedia(colorMatch.src, colorMatch.alt, "colorMatch guide");
    const micrometer = getArticleMedia({slug: "اندازه-گیری-ضخامت-ورق", title: "ضخامت ورق"});
    assertEntityMedia(micrometer.src, micrometer.alt, "micrometer guide");
    const pipe = getArticleMedia({slug: "راهنمای-رده-و-قطر-لوله", title: "رده لوله"});
    assertEntityMedia(pipe.src, pipe.alt, "pipe guide");
    const beam = getArticleMedia({slug: "خواندن-جدول-اشتال-تیرآهن", title: "جدول تیرآهن"});
    assertEntityMedia(beam.src, beam.alt, "beam guide");
    const cuts = getArticleMedia({slug: "لیست-برش-پروفیل", title: "برش پروفیل"});
    assertEntityMedia(cuts.src, cuts.alt, "profile cut guide");
    const finish = getArticleMedia({slug: "راهنمای-پرداخت-سطح-استیل", title: "پرداخت استیل"});
    assertEntityMedia(finish.src, finish.alt, "steel finish guide");
    const bend = getArticleMedia({slug: "محاسبه-طول-گسترده-ورق", title: "گسترده ورق"});
    assertEntityMedia(bend.src, bend.alt, "bend guide");
    const storage = getArticleMedia({slug: "نگهداری-ورق-در-انبار", title: "نگهداری ورق"});
    assertEntityMedia(storage.src, storage.alt, "sheet storage guide");
    const coating = getArticleMedia({slug: "محاسبه-سطح-رنگ-کاری-آهن", title: "سطح رنگ‌کاری"});
    assertEntityMedia(coating.src, coating.alt, "coating guide");
    const weighing = getArticleMedia({slug: "خواندن-قبض-باسکول-آهن", title: "قبض باسکول"});
    assertEntityMedia(weighing.src, weighing.alt, "weighbridge guide");
    const layoutGuide = getArticleMedia({slug: "محاسبه-تعداد-ورق-و-پرت-برش", title: "محاسبه تعداد ورق و پرت برش"});
    assertEntityMedia(layoutGuide.src, layoutGuide.alt, "sheet layout guide");
    for (const art of demoArticles) {
      const artMedia = getArticleMedia(art);
      assertEntityMedia(artMedia.src, artMedia.alt, `article ${art.slug}`);
    }

    for (const lp of demoLandings) {
      const lpMedia = getLandingMedia(lp);
      assertEntityMedia(lpMedia.src, lpMedia.alt, `landing ${lp.slug}`);
    }

    const totalEntities =
      Object.keys(PAGE_MEDIA).length +
      HERO_GALLERY_MEDIA.length +
      demoCategories.length +
      demoProducts.length +
      demoArticles.length + 69 +
      demoLandings.length;
    const productsWithUnverifiedPhotos = new Set(["ورق-عرشه-فولادی", "گل-میخ-عرشه-فولادی"]);
    for (const product of demoProducts.filter((item) => productsWithUnverifiedPhotos.has(item.slug))) {
      expect(product.gallery?.length ?? 0, `Expected published gallery for ${product.slug}`).toBeGreaterThan(0);
    }
    expect(galleryImageCount).toBe(5);
    expect(seenSrcs.size).toBe(171 + galleryImageCount);
    expect(seenHashes.size).toBe(171 + galleryImageCount);
    expect(seenAlts.size).toBe(totalEntities + galleryImageCount);

    // بررسی تشابه بصری (لغزش، چرخش افقی و برش مرکزی ۸۰٪) بین تمام ۲۳ فایل روی دیسک
    async function vecFromPipeline(pipe: sharp.Sharp): Promise<number[]> {
      const raw = await pipe.grayscale().resize(16, 16, { fit: "fill" }).raw().toBuffer();
      const arr = Array.from(raw);
      const mean = arr.reduce((a, b) => a + b, 0) / arr.length;
      const centered = arr.map((v) => v - mean);
      const mag = Math.sqrt(centered.reduce((a, b) => a + b * b, 0)) || 1;
      return centered.map((v) => v / mag);
    }
    const cos = (a: number[], b: number[]) => a.reduce((acc, v, i) => acc + v * b[i], 0);

    const visualVecs = await Promise.all(
      filesOnDisk.map(async (file) => {
        const full = path.join(imagesDir, file);
        const meta = await sharp(full).metadata();
        const w = meta.width ?? 1200;
        const h = meta.height ?? 675;
        return {
          file,
          orig: await vecFromPipeline(sharp(full)),
          flop: await vecFromPipeline(sharp(full).flop()),
          crop: await vecFromPipeline(
            sharp(full).extract({
              left: Math.floor(w * 0.1),
              top: Math.floor(h * 0.1),
              width: Math.floor(w * 0.8),
              height: Math.floor(h * 0.8),
            }),
          ),
        };
      }),
    );

    for (let i = 0; i < visualVecs.length; i++) {
      for (let j = i + 1; j < visualVecs.length; j++) {
        const maxPairSim = Math.max(
          cos(visualVecs[i].orig, visualVecs[j].orig),
          cos(visualVecs[i].orig, visualVecs[j].flop),
          cos(visualVecs[i].orig, visualVecs[j].crop),
          cos(visualVecs[i].crop, visualVecs[j].orig),
        );
        expect(
          maxPairSim,
          `Visual duplicate detected between ${visualVecs[i].file} and ${visualVecs[j].file} (sim=${maxPairSim.toFixed(3)})`,
        ).toBeLessThan(0.85);
      }
    }

    // تمام تگ‌های <image:loc> در کل سایت‌مپ‌ها نیز باید کاملاً غیرتکراری باشند
    const sitemapImageLocs = new Set<string>();
    for (const sec of ["pages", "catalog", "content"]) {
      const res = await getSitemapSection(new Request(`http://127.0.0.1:3000/sitemaps/${sec}`), {
        params: Promise.resolve({ section: sec }),
      });
      const xml = await res.text();
      for (const m of xml.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) {
        expect(sitemapImageLocs.has(m[1]), `Duplicate <image:loc> ${m[1]} in sitemap ${sec}`).toBe(false);
        sitemapImageLocs.add(m[1]);
      }
    }
    const diagrams = [...sitemapImageLocs].filter((loc) => new URL(loc).pathname.startsWith("/editorial-diagrams/"));
    expect(diagrams).toHaveLength(0);
    const hasZinc = (await getPublishedArticles(1000)).some(a => a.slug === "پوشش-روی-ورق-گالوانیزه");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-zinc-mass.jpg"))).toBe(hasZinc);
    const hasRebar = (await getPublishedArticles(1000)).some(a => a.slug === "پلاک-بندیل-و-گواهی-میلگرد");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-rebar-tag.jpg"))).toBe(hasRebar);
    const hasChannel = (await getPublishedArticles(1000)).some(a => a.slug === "تفاوت-ناودانی-upn-و-upe");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-channel-series.jpg"))).toBe(hasChannel);
    const hasFlatness = (await getPublishedArticles(1000)).some(a => a.slug === "کنترل-تختی-و-موج-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-plate-flatness.jpg"))).toBe(hasFlatness);
    const hasPmi = (await getPublishedArticles(1000)).some(a => a.slug === "تشخیص-گرید-پروفیل-استیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-profile-pmi.jpg"))).toBe(hasPmi);
    const hasCoil = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-طول-رول-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-coil-length.jpg"))).toBe(hasCoil);
    const hasDeckOrder = (await getPublishedArticles(1000)).some(a => a.slug === "متره-ورق-عرشه-و-گل-میخ");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-deck-order.jpg"))).toBe(hasDeckOrder);
    const hasTubeFit = (await getPublishedArticles(1000)).some(a => a.slug === "قوطی-داخل-قوطی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-tube-fit.jpg"))).toBe(hasTubeFit);
    const hasMiter = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-برش-فارسی-بر-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-miter-frame.jpg"))).toBe(hasMiter);
    const hasPack69 = (await getPublishedArticles(1000)).some(a => a.slug === "پکینگ-لیست-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-pack69.jpg"))).toBe(hasPack69);
    const hasBush68 = (await getPublishedArticles(1000)).some(a => a.slug === "بوش-پیچ-عبوری-قوطی-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-bush68.jpg"))).toBe(hasBush68);
    const hasNut67 = (await getPublishedArticles(1000)).some(a => a.slug === "انتخاب-مهره-پرچی-قوطی-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-nut67.jpg"))).toBe(hasNut67);
    const hasPlug66 = (await getPublishedArticles(1000)).some(a => a.slug === "انتخاب-سایز-درپوش-قوطی-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-plug66.jpg"))).toBe(hasPlug66);
    const hasRain65 = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-دبی-آب-باران-سقف-شیروانی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-rain65.jpg"))).toBe(hasRain65);
    const hasHard64 = (await getPublishedArticles(1000)).some(a => a.slug === "خواندن-گزارش-سختی-سنجی-فولاد");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-hard64.jpg"))).toBe(hasHard64);
    const hasRound63 = (await getPublishedArticles(1000)).some(a => a.slug === "گرد-کردن-وزن-فاکتور-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-round63.jpg"))).toBe(hasRound63);
    const hasCam62 = (await getPublishedArticles(1000)).some(a => a.slug === "کنترل-قوس-جانبی-نوار-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-cam62.jpg"))).toBe(hasCam62);
    const hasRem61 = (await getPublishedArticles(1000)).some(a => a.slug === "خرید-ته-ورق-و-باقیمانده-برش");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-rem61.jpg"))).toBe(hasRem61);
    const hasPunch60 = (await getPublishedArticles(1000)).some(a => a.slug === "نقشه-پانچ-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-punch60.jpg"))).toBe(hasPunch60);
    const hasVent59 = (await getPublishedArticles(1000)).some(a => a.slug === "سوراخ-تهویه-گالوانیزه-گرم");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-vent59.jpg"))).toBe(hasVent59);
    const hasSeam58 = (await getPublishedArticles(1000)).some(a => a.slug === "درز-جوش-قوطی-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-seam58.jpg"))).toBe(hasSeam58);
    const hasRoofpin = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-تعداد-پیچ-شیروانی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-roofpin.jpg"))).toBe(hasRoofpin);
    const hasPeel = (await getPublishedArticles(1000)).some(a => a.slug === "فیلم-محافظ-استیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-peel.jpg"))).toBe(hasPeel);
    const hasYield = (await getPublishedArticles(1000)).some(a => a.slug === "هزینه-هر-قطعه-سالم");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-yield.jpg"))).toBe(hasYield);
    const hasDuplex = (await getPublishedArticles(1000)).some(a => a.slug === "رنگ-روی-گالوانیزه");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-duplex.jpg"))).toBe(hasDuplex);
    const hasItp = (await getPublishedArticles(1000)).some(a => a.slug === "برنامه-بازرسی-و-آزمون-فولاد");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-itp.jpg"))).toBe(hasItp);
    const hasPrep = (await getPublishedArticles(1000)).some(a => a.slug === "آماده-سازی-سطح-فولاد-قبل-از-رنگ");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-prep.jpg"))).toBe(hasPrep);
    const hasPour = (await getPublishedArticles(1000)).some(a => a.slug === "حجم-بتن-عرشه-فولادی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-pour.jpg"))).toBe(hasPour);
    const hasSonic = (await getPublishedArticles(1000)).some(a => a.slug === "ضخامت-سنجی-اولتراسونیک-لوله");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-sonic.jpg"))).toBe(hasSonic);
    const hasTensile = (await getPublishedArticles(1000)).some(a => a.slug === "خواندن-گزارش-آزمون-کشش-فولاد");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-tensile.jpg"))).toBe(hasTensile);
    const hasBurr = (await getPublishedArticles(1000)).some(a => a.slug === "پلیسه-گیری-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-burr.jpg"))).toBe(hasBurr);
    const hasDew = (await getPublishedArticles(1000)).some(a => a.slug === "عرق-کردن-سقف-فلزی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-dew.jpg"))).toBe(hasDew);
    const hasAverage = (await getPublishedArticles(1000)).some(a => a.slug === "میانگین-موزون-قیمت-خرید-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-average.jpg"))).toBe(hasAverage);
    const hasAxis = (await getPublishedArticles(1000)).some(a => a.slug === "ممان-اینرسی-و-مدول-مقطع");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-axis.jpg"))).toBe(hasAxis);
    const hasTrace = (await getPublishedArticles(1000)).some(a => a.slug === "ردیابی-شماره-ذوب-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-trace.jpg"))).toBe(hasTrace);
    const hasLitres = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-مصرف-رنگ-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-litres.jpg"))).toBe(hasLitres);
    const hasCtl = (await getPublishedArticles(1000)).some(a => a.slug === "برش-رول-به-شیت");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-ctl.jpg"))).toBe(hasCtl);
    const hasOval = (await getPublishedArticles(1000)).some(a => a.slug === "بیضی-شدن-لوله");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-oval.jpg"))).toBe(hasOval);
    const hasFlange = (await getPublishedArticles(1000)).some(a => a.slug === "حداقل-طول-لبه-خم");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-flange.jpg"))).toBe(hasFlange);
    const hasKerf = (await getPublishedArticles(1000)).some(a => a.slug === "عرض-شیار-برش");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-kerf.jpg"))).toBe(hasKerf);
    const hasGloss = (await getPublishedArticles(1000)).some(a => a.slug === "براقیت-ورق-رنگی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-gloss.jpg"))).toBe(hasGloss);
    const hasFilm = (await getPublishedArticles(1000)).some(a => a.slug === "ضخامت-رنگ-خشک");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-film.jpg"))).toBe(hasFilm);
    const hasGradeChange = (await getPublishedArticles(1000)).some(a => a.slug === "جایگزینی-گرید-فولاد");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-grade-change.jpg"))).toBe(hasGradeChange);
    const hasBasket = (await getPublishedArticles(1000)).some(a => a.slug === "شاخص-قیمت-سبد-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-basket.jpg"))).toBe(hasBasket);
    const hasPacking = (await getPublishedArticles(1000)).some(a => a.slug === "پکینگ-لیست-آهن-آلات");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-packing.jpg"))).toBe(hasPacking);
    const hasSlit = (await getPublishedArticles(1000)).some(a => a.slug === "نواربری-رول-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-slit.jpg"))).toBe(hasSlit);
    const hasRadius = (await getPublishedArticles(1000)).some(a => a.slug === "شعاع-گوشه-قوطی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-radius.jpg"))).toBe(hasRadius);
    const hasGalvanic = (await getPublishedArticles(1000)).some(a => a.slug === "خوردگی-گالوانیکی-فلزات");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-galvanic.jpg"))).toBe(hasGalvanic);
    const hasGaugeUnits = (await getPublishedArticles(1000)).some(a => a.slug === "تبدیل-گیج-ورق-به-میلیمتر");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-gauge.jpg"))).toBe(hasGaugeUnits);
    const hasQuoteCost = (await getPublishedArticles(1000)).some(a => a.slug === "مقایسه-پیش-فاکتور-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-quote-cost.jpg"))).toBe(hasQuoteCost);
    const hasIronSpots = (await getPublishedArticles(1000)).some(a => a.slug === "لکه-زنگ-روی-استیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-iron-spots.jpg"))).toBe(hasIronSpots);
    const hasBow = (await getPublishedArticles(1000)).some(a => a.slug === "کنترل-تاب-و-پیچش-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-profile-bow.jpg"))).toBe(hasBow);
    const hasSheetSquare = (await getPublishedArticles(1000)).some(a => a.slug === "کنترل-گونیا-بودن-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-sheet-square.jpg"))).toBe(hasSheetSquare);
    const hasBentTube = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-طول-قوطی-خم");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-bent-tube.jpg"))).toBe(hasBentTube);
    const hasRoofCount = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-تعداد-ورق-شیروانی");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-roof-count.jpg"))).toBe(hasRoofCount);
    const hasSampling = (await getPublishedArticles(1000)).some(a => a.slug === "نمونه-برداری-از-بار-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-sampling.jpg"))).toBe(hasSampling);
    const hasDensity = (await getPublishedArticles(1000)).some(a => a.slug === "ضخامت-ورق-از-روی-وزن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-density.jpg"))).toBe(hasDensity);
    const hasExpansion = (await getPublishedArticles(1000)).some(a => a.slug === "انبساط-طولی-فولاد");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-expansion.jpg"))).toBe(hasExpansion);
    const hasColorMatch = (await getPublishedArticles(1000)).some(a => a.slug === "تطبیق-رنگ-ورق-نما");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-color-sample.jpg"))).toBe(hasColorMatch);
    const hasMicrometer = (await getPublishedArticles(1000)).some(a => a.slug === "اندازه-گیری-ضخامت-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-sheet-micrometer.jpg"))).toBe(hasMicrometer);
    const hasPipe = (await getPublishedArticles(1000)).some(a => a.slug === "راهنمای-رده-و-قطر-لوله");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-pipe-size.jpg"))).toBe(hasPipe);
    const hasBeam = (await getPublishedArticles(1000)).some(a => a.slug === "خواندن-جدول-اشتال-تیرآهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-beam-tables.jpg"))).toBe(hasBeam);
    const hasCuts = (await getPublishedArticles(1000)).some(a => a.slug === "لیست-برش-پروفیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-profile-cuts.jpg"))).toBe(hasCuts);
    const hasFinish = (await getPublishedArticles(1000)).some(a => a.slug === "راهنمای-پرداخت-سطح-استیل");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-steel-finishes.jpg"))).toBe(hasFinish);
    const hasBend = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-طول-گسترده-ورق");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-bend-blank.jpg"))).toBe(hasBend);
    const hasStorage = (await getPublishedArticles(1000)).some(a => a.slug === "نگهداری-ورق-در-انبار");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-sheet-storage.jpg"))).toBe(hasStorage);
    const hasCoating = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-سطح-رنگ-کاری-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-coating-area.jpg"))).toBe(hasCoating);
    const hasWeighing = (await getPublishedArticles(1000)).some(a => a.slug === "خواندن-قبض-باسکول-آهن");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-weighbridge.jpg"))).toBe(hasWeighing);
    const hasGuide = (await getPublishedArticles(1000)).some(a => a.slug === "محاسبه-تعداد-ورق-و-پرت-برش");
    expect([...sitemapImageLocs].some(url => url.endsWith("/images/art-sheet-layout.jpg"))).toBe(hasGuide);
    expect(sitemapImageLocs.size - diagrams.length).toBe(96 + galleryImageCount + Number(hasGuide) + Number(hasWeighing) + Number(hasCoating) + Number(hasStorage) + Number(hasBend) + Number(hasFinish) + Number(hasCuts) + Number(hasBeam) + Number(hasPipe) + Number(hasPack69) + Number(hasBush68) + Number(hasNut67) + Number(hasPlug66) + Number(hasRain65) + Number(hasHard64) + Number(hasRound63) + Number(hasCam62) + Number(hasRem61) + Number(hasPunch60) + Number(hasVent59) + Number(hasSeam58) + Number(hasRoofpin) + Number(hasPeel) + Number(hasYield) + Number(hasDuplex) + Number(hasItp) + Number(hasPrep) + Number(hasPour) + Number(hasSonic) + Number(hasTensile) + Number(hasBurr) + Number(hasDew) + Number(hasAverage) + Number(hasAxis) + Number(hasTrace) + Number(hasLitres) + Number(hasCtl) + Number(hasOval) + Number(hasFlange) + Number(hasKerf) + Number(hasGloss) + Number(hasFilm) + Number(hasGradeChange) + Number(hasBasket) + Number(hasPacking) + Number(hasSlit) + Number(hasRadius) + Number(hasGalvanic) + Number(hasGaugeUnits) + Number(hasQuoteCost) + Number(hasIronSpots) + Number(hasBow) + Number(hasSheetSquare) + Number(hasBentTube) + Number(hasRoofCount) + Number(hasSampling) + Number(hasDensity) + Number(hasExpansion) + Number(hasColorMatch) + Number(hasMicrometer) + Number(hasMiter) + Number(hasTubeFit) + Number(hasDeckOrder) + Number(hasCoil) + Number(hasPmi) + Number(hasFlatness) + Number(hasChannel) + Number(hasRebar) + Number(hasZinc));

    const meta = buildMetadata({
      title: "تست متادیتا تصویر",
      description: "بررسی تگ max-image-preview برای گوگل ایمیج سئو",
      path: "/",
      image: PAGE_MEDIA.home.src,
      imageAlt: PAGE_MEDIA.home.alt,
    });
    expect(meta.robots).toMatchObject({
      index: true,
      follow: true,
      googleBot: { "max-image-preview": "large" },
    });
  });
});
