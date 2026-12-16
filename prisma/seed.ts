/**
 * دادهٔ نمونه و راه‌اندازی اولیه — AHAN AGRIN
 *
 * ⚠️ همهٔ محتوای این seed «دادهٔ نمایشی» است: توضیحات محصولات، مقالات، صفحه‌های فرود،
 * منوها و بخش‌های صفحهٔ اصلی. هیچ قیمت، موجودی، شمارهٔ تماس، گواهی یا نظر مشتری
 * ساختگی در آن وجود ندارد. پیش از انتشار تجاری، محتوا را با اطلاعات واقعی جایگزین کنید.
 *
 * اجرا: npm run db:seed
 */
import crypto from "node:crypto";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { demoCategories, demoProducts, getDemoVariantsForProduct } from "./seed-data/catalog";
import { demoLandings, demoArticles } from "./seed-data/content";
import {
  getArticleMedia,
  getCategoryImage,
  getProductMedia,
  isLegacySharedImage,
  resolveOptionalStoredMediaUrl,
  resolveStoredMediaUrl,
} from "../src/lib/category-media";

const prisma = new PrismaClient();

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ahanagrin.local";
const GENERATED_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD
  ? null
  : crypto.randomBytes(12).toString("base64url");
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || GENERATED_ADMIN_PASSWORD || "";
const ADMIN_NAME = process.env.ADMIN_NAME || "مدیر ارشد آهن آگرین";

const OFFICE_ADDRESS =
  "تهران، صادقیه، بلوار فردوس شرق، ساختمان شماره ۶۸، طبقه ۵، واحد ۲۱";
const WAREHOUSE_ADDRESS = "بازار آهن شادآباد، اخوان یارلو";

async function seedSettings() {
  const defaults = {
    brandName: "آهن آگرین",
    brandLatin: "Ahan Agrin",
    phone: "021-44069168",
    mobile: "09375958151",
    whatsapp: "00989375958151",
    landline: "021-44069168",
    email: "agrin.sazan@gmail.com",
    officeAddress: OFFICE_ADDRESS,
    warehouseAddress: WAREHOUSE_ADDRESS,
    salesCoverage: "تهران و سراسر ایران",
    deliveryNote: "ارسال بار به سراسر کشور",
    aboutShort:
      "آهن آگرین تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پروژه‌های ساختمانی و صنعتی در تهران و سراسر ایران است.",
    currency: "TOMAN",
    pricesEnabled: false,
    priceStaleHours: 48,
    priceDisclaimer:
      "قیمت محصولات فولادی به تاریخ استعلام، مقدار سفارش، کارخانهٔ تولید و مقصد تحویل وابسته است. اعداد این سایت مبنای قطعی فروش نیستند و پس از استعلام تأیید می‌شوند.",
    searchConsoleVerification:
      process.env.GOOGLE_SITE_VERIFICATION?.replace(/^google-site-verification=/i, "").trim() ||
      "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c",
    whatsappMessageTemplate: "سلام، برای استعلام قیمت محصولات با شما تماس گرفتم.",
  };

  const existing = await prisma.siteSetting.findUnique({ where: { id: "singleton" } });
  if (!existing) {
    await prisma.siteSetting.create({ data: { id: "singleton", ...defaults } });
  } else {
    await prisma.siteSetting.update({
      where: { id: "singleton" },
      data: {
        phone: existing.phone || defaults.phone,
        mobile: existing.mobile || defaults.mobile,
        whatsapp: existing.whatsapp || defaults.whatsapp,
        landline: existing.landline || defaults.landline,
        email: existing.email || defaults.email,
        officeAddress: existing.officeAddress || defaults.officeAddress,
        warehouseAddress: existing.warehouseAddress || defaults.warehouseAddress,
        salesCoverage: existing.salesCoverage || defaults.salesCoverage,
        deliveryNote: existing.deliveryNote || defaults.deliveryNote,
        aboutShort: existing.aboutShort || defaults.aboutShort,
        priceDisclaimer: existing.priceDisclaimer || defaults.priceDisclaimer,
        whatsappMessageTemplate: existing.whatsappMessageTemplate || defaults.whatsappMessageTemplate,
      },
    });
  }
  console.log("✓ تنظیمات سایت");
}

async function seedUsers() {
  if (process.env.NODE_ENV === "production" && !process.env.ADMIN_PASSWORD) {
    throw new Error("ADMIN_PASSWORD در محیط production برای اجرای seed الزامی است.");
  }
  const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
  await prisma.user.upsert({
    where: { email: ADMIN_EMAIL },
    create: {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
    update: {},
  });
  console.log(`✓ کاربر مدیر ارشد: ${ADMIN_EMAIL}`);
}

async function seedCatalog() {
  for (const category of demoCategories) {
    const catMedia = getCategoryImage(category.iconKey, category.slug);
    const existingCat = await prisma.category.findUnique({
      where: { slug: category.slug },
      select: { imageUrl: true, imageAlt: true },
    });
    const resolvedCatUrl = resolveStoredMediaUrl(existingCat?.imageUrl, catMedia.src);
    const resolvedCatAlt =
      existingCat?.imageAlt && resolvedCatUrl === existingCat?.imageUrl ? existingCat.imageAlt : catMedia.alt;
    const saved = await prisma.category.upsert({
      where: { slug: category.slug },
      create: {
        slug: category.slug,
        name: category.name,
        shortName: category.shortName,
        tagline: category.tagline,
        description: category.description,
        imageUrl: catMedia.src,
        imageAlt: catMedia.alt,
        iconKey: category.iconKey,
        featured: category.featured,
        sortOrder: category.sortOrder,
        isActive: true,
        seoTitle: category.seoTitle,
        seoDescription: category.seoDescription,
      },
      update: {
        name: category.name,
        shortName: category.shortName,
        tagline: category.tagline,
        description: category.description,
        imageUrl: resolvedCatUrl,
        imageAlt: resolvedCatAlt,
        iconKey: category.iconKey,
        featured: category.featured,
        sortOrder: category.sortOrder,
        seoTitle: category.seoTitle,
        seoDescription: category.seoDescription,
      },
    });

    // فیلدهای موجود گروه (مثلاً در سایت زنده) با کلید یا برچسب یکسان بازاستفاده می‌شوند
    // تا اجرای دوبارهٔ seed فیلد مشخصات تکراری در گروه نسازد.
    const existingFields = await prisma.specificationField.findMany({
      where: { categoryId: saved.id },
      orderBy: { sortOrder: "asc" },
    });
    const fieldByKey = new Map(existingFields.map((item) => [item.key, item]));
    const fieldByLabel = new Map(existingFields.map((item) => [item.label.trim(), item]));
    for (const field of category.specFields) {
      const data = {
        label: field.label,
        unit: field.unit ?? null,
        type: field.type,
        options: field.options ?? [],
        placeholder: field.placeholder ?? null,
        required: field.required ?? false,
        sortOrder: field.sortOrder,
        showInCard: field.showInCard ?? true,
      };
      const matched = fieldByKey.get(field.key) ?? fieldByLabel.get(field.label.trim());
      if (matched) {
        // کلید فیلد موجود حفظ می‌شود تا مقادیر مشخصات محصولات به آن وابسته بمانند.
        const updated = await prisma.specificationField.update({ where: { id: matched.id }, data });
        fieldByKey.set(updated.key, updated);
        fieldByLabel.set(updated.label.trim(), updated);
      } else {
        const created = await prisma.specificationField.create({
          data: { categoryId: saved.id, key: field.key, ...data },
        });
        fieldByKey.set(created.key, created);
        fieldByLabel.set(created.label.trim(), created);
      }
    }
  }
  console.log(`✓ ${demoCategories.length} گروه محصول با الگوی مشخصات`);

  let productCount = 0;
  let variantCount = 0;
  for (let idx = 0; idx < demoProducts.length; idx += 1) {
    const product = demoProducts[idx];
    const category = await prisma.category.findUnique({
      where: { slug: product.categorySlug },
      include: { specFields: true },
    });
    if (!category) continue;
    const data = {
      name: product.name,
      categoryId: category.id,
      brand: product.brand ?? null,
      manufacturer: product.manufacturer ?? null,
      description: product.description,
      application: product.application ?? null,
      standard: product.standard ?? null,
      dimensions: product.dimensions ?? null,
      thicknessMm: product.thicknessMm ?? null,
      lengthMm: product.lengthMm ?? null,
      widthMm: product.widthMm ?? null,
      unitOfSale: product.unitOfSale,
      availability: "UNKNOWN" as const,
      priceMode: "QUOTE" as const,
      pricePublished: false,
      specs: product.specs,
      tags: product.tags ?? [],
      featured: product.featured ?? false,
      isActive: true,
      seoTitle:
        product.seoTitle ??
        (product.name.length > 26 ? product.name : `${product.name} | مشخصات و استعلام قیمت`),
      seoDescription:
        product.seoDescription ??
        (() => {
          const clean = product.description.replace(/\s+/g, " ").trim();
          const enriched =
            clean.length >= 120
              ? clean
              : `${clean} — مشاهدهٔ جدول مشخصات فنی، استاندارد تولید و ثبت درخواست استعلام قیمت روز در آهن آگرین.`;
          return enriched.length > 155 ? `${enriched.slice(0, 154).trim()}…` : enriched;
        })(),
    };
    const savedProduct = await prisma.product.upsert({
      where: { slug: product.slug },
      create: { ...data, slug: product.slug },
      update: data,
    });
    productCount += 1;

    const prodMedia = getProductMedia({
      slug: product.slug,
      name: product.name,
      category: { slug: category.slug, iconKey: category.iconKey, name: category.name },
    });
    const existingImages = await prisma.productImage.findMany({
      where: { productId: savedProduct.id },
      orderBy: { sortOrder: "asc" },
    });
    if (product.gallery?.length) {
      for (const img of existingImages) {
        if (isLegacySharedImage(img.url)) {
          await prisma.productImage.delete({ where: { id: img.id } });
        }
      }
      const remaining = existingImages.filter((img) => !isLegacySharedImage(img.url));
      if (remaining.length === 0) {
        for (let gIdx = 0; gIdx < product.gallery.length; gIdx += 1) {
          const gImg = product.gallery[gIdx];
          await prisma.productImage.create({
            data: {
              productId: savedProduct.id,
              url: gImg.url,
              alt: gImg.alt,
              sortOrder: gIdx + 1,
            },
          });
        }
      }
    } else if (prodMedia.src) {
      if (existingImages.length === 0) {
        await prisma.productImage.create({
          data: {
            productId: savedProduct.id,
            url: prodMedia.src,
            alt: prodMedia.alt,
            sortOrder: 1,
          },
        });
      } else if (existingImages.length === 1 && isLegacySharedImage(existingImages[0].url)) {
        await prisma.productImage.update({
          where: { id: existingImages[0].id },
          data: { url: prodMedia.src, alt: prodMedia.alt },
        });
      }
    } else {
      for (const img of existingImages) {
        if (isLegacySharedImage(img.url)) {
          await prisma.productImage.delete({ where: { id: img.id } });
        }
      }
    }

    const variants = getDemoVariantsForProduct(product, idx);
    for (let vIdx = 0; vIdx < variants.length; vIdx += 1) {
      const v = variants[vIdx];
      const savedVariant = await prisma.productVariant.upsert({
        where: { sku: v.sku },
        create: {
          productId: savedProduct.id,
          sku: v.sku,
          displayTitle: v.displayTitle,
          manufacturer: v.manufacturer ?? null,
          standard: v.standard ?? null,
          dimensions: v.dimensions ?? null,
          thicknessMm: v.thicknessMm ?? null,
          lengthMm: v.lengthMm ?? null,
          widthMm: v.widthMm ?? null,
          unitWeightKg: v.unitWeightKg ?? null,
          unitOfSale: v.unitOfSale,
          availability: "UNKNOWN",
          priceMode: "QUOTE",
          pricePublished: false,
          isDefault: Boolean(v.isDefault),
          isActive: true,
          sortOrder: vIdx + 1,
          specs: v.specs,
        },
        update: {
          displayTitle: v.displayTitle,
          manufacturer: v.manufacturer ?? null,
          standard: v.standard ?? null,
          dimensions: v.dimensions ?? null,
          thicknessMm: v.thicknessMm ?? null,
          lengthMm: v.lengthMm ?? null,
          widthMm: v.widthMm ?? null,
          unitWeightKg: v.unitWeightKg ?? null,
          unitOfSale: v.unitOfSale,
          specs: v.specs,
        },
      });
      variantCount += 1;

      for (const field of category.specFields) {
        const val = v.specs[field.key];
        if (!val) continue;
        await prisma.variantSpecValue.upsert({
          where: { variantId_key: { variantId: savedVariant.id, key: field.key } },
          create: {
            variantId: savedVariant.id,
            specFieldId: field.id,
            key: field.key,
            label: field.label,
            value: String(val),
            unit: field.unit ?? null,
            sortOrder: field.sortOrder,
          },
          update: {
            label: field.label,
            value: String(val),
            unit: field.unit ?? null,
            sortOrder: field.sortOrder,
          },
        });
      }
    }
  }
  console.log(`✓ ${productCount} محصول و ${variantCount} تنوع نمونه (بدون قیمت و بدون ادعای موجودی)`);
}

async function seedContent() {
  const now = Date.now();
  for (let index = 0; index < demoArticles.length; index += 1) {
    const article = demoArticles[index];
    const publishedAt = new Date(now - (index + 3) * 24 * 3600 * 1000);
    const artMedia = getArticleMedia(article);
    const existingArticle = await prisma.article.findUnique({
      where: { slug: article.slug },
      select: { coverImageUrl: true, coverAlt: true },
    });
    const resolvedCoverUrl = resolveOptionalStoredMediaUrl(
      existingArticle?.coverImageUrl,
      artMedia.src,
      "/images/art-",
    );
    const resolvedCoverAlt =
      resolvedCoverUrl && existingArticle?.coverAlt && resolvedCoverUrl === existingArticle?.coverImageUrl
        ? existingArticle.coverAlt
        : artMedia.alt;
    const data = {
      title: article.title,
      excerpt: article.excerpt,
      contentMd: article.contentMd,
      coverImageUrl: resolvedCoverUrl,
      coverAlt: resolvedCoverAlt,
      cluster: article.cluster,
      readMinutes: article.readMinutes,
      status: "PUBLISHED" as const,
      publishedAt,
      seoTitle: article.seoTitle,
      seoDescription: article.seoDescription,
      authorName: "تحریریهٔ آهن آگرین",
      tags: article.tags,
      relatedProductSlugs: article.relatedProductSlugs,
    };
    await prisma.article.upsert({
      where: { slug: article.slug },
      create: { ...data, slug: article.slug },
      update: data,
    });
  }
  console.log(`✓ ${demoArticles.length} مقالهٔ نمونه`);

  for (const landing of demoLandings) {
    const data = {
      title: landing.title,
      metaTitle: landing.metaTitle,
      metaDescription: landing.metaDescription,
      summary: landing.summary,
      contentMd: landing.contentMd,
      faq: landing.faq,
      relatedCategorySlugs: landing.relatedCategorySlugs,
      relatedArticleSlugs: landing.relatedArticleSlugs,
      cluster: landing.cluster,
      isActive: true,
      sortOrder: landing.sortOrder,
    };
    await prisma.landingPage.upsert({
      where: { slug: landing.slug },
      create: { ...data, slug: landing.slug },
      update: data,
    });
  }
  console.log(`✓ ${demoLandings.length} صفحهٔ فرود سئو`);
}

async function seedHome() {
  const sections = [
    {
      key: "hero",
      title: "پروفیل و ورق فولادی،",
      subtitle: "تأمین فولاد صنعتی و ساختمانی",
      body: "با مشخصات دقیق و تأمین مطمئن",
      data: {
        subtitle:
          "آهن آگرین تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پیمانکاران، تولیدکنندگان و خریداران خرد و عمده است. برای دریافت قیمت روز و شرایط تحویل، استعلام ثبت کنید.",
        primaryCta: "درخواست استعلام قیمت",
        secondaryCta: "تماس با واحد فروش",
      },
      sortOrder: 1,
    },
    {
      key: "why",
      title: "چرا آهن آگرین",
      subtitle: "آنچه به‌صورت واقعی می‌توانیم تعهد کنیم — بدون اغراق و بدون ادعای تأییدیه‌های ناموجود.",
      body: null,
      data: {
        items: [
          {
            icon: "layers",
            title: "تمرکز بر پروفیل و ورق",
            body: "گروه اصلی محصولات ما پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی است؛ همراه با تأمین تیرآهن، میلگرد، نبشی، ناودانی و لوله.",
          },
          {
            icon: "warehouse",
            title: "دفتر مرکزی و دو انبار مشخص",
            body: "دفتر مرکزی در صادقیه، بلوار فردوس شرق؛ انبار شماره ۱ در بازار آهن شادآباد (اخوان یارلو) و انبار شماره ۲ در شمس‌آباد (بلوار نخلستان، گلشید سه).",
          },
          {
            icon: "truck",
            title: "ارسال به سراسر ایران",
            body: "پوشش فروش تهران و سراسر کشور؛ ارسال بار مطابق مقصد و حجم سفارش هماهنگ می‌شود.",
          },
          {
            icon: "quote",
            title: "قیمت شفاف بر اساس استعلام",
            body: "قیمت آهن آلات روزانه تغییر می‌کند؛ به‌جای اعلام عدد قدیمی، قیمت را برای همان سفارش و تاریخ استعلام می‌کنیم.",
          },
          {
            icon: "network",
            title: "خرید خرد و عمده",
            body: "از خریدار فردی تا پیمانکار، تولیدکننده و بنکدار؛ مقدار و مشخصات سفارش تعیین‌کنندهٔ شرایط تأمین است.",
          },
          {
            icon: "support",
            title: "پیگیری با کد استعلام",
            body: "هر درخواست یک کد رهگیری یکتا دریافت می‌کند تا وضعیت بررسی و پاسخ قابل پیگیری باشد.",
          },
        ],
      },
      sortOrder: 2,
    },
    {
      key: "categories",
      title: "گروه‌های اصلی محصولات",
      subtitle: "از پروفیل و قوطی تا ورق، تیرآهن، میلگرد و لوله؛ مشخصات هر محصول را پیش از استعلام ببینید.",
      body: null,
      data: null,
      sortOrder: 3,
    },
    {
      key: "quote",
      title: "استعلام قیمت و موجودی",
      subtitle:
        "مشخصات مقطع، ضخامت، طول و مقدار را ثبت کنید؛ کارشناس فروش برای تأیید قیمت و شرایط تحویل تماس می‌گیرد.",
      body: null,
      data: null,
      sortOrder: 4,
    },
    {
      key: "calculator",
      title: "وزن را قبل از سفارش بدانید",
      subtitle: "محاسبهٔ وزن نظری قوطی، لوله، ورق، میلگرد و تیرآهن بر اساس ابعاد و چگالی فولاد.",
      body: null,
      data: null,
      sortOrder: 5,
    },
    {
      key: "articles",
      title: "راهنمای خرید و دانش فنی",
      subtitle: "مقاله‌های کاربردی دربارهٔ انواع پروفیل، استانداردها و محاسبات وزن.",
      body: null,
      data: null,
      sortOrder: 6,
    },
    {
      key: "coverage",
      title: "پوشش فروش و ارسال",
      subtitle: null,
      body: "دفتر مرکزی ما در تهران است و سفارش‌ها به تهران و سراسر ایران ارسال می‌شود. مقصد، وزن بار و نوع محصول در انتخاب روش حمل تعیین‌کننده است.",
      data: null,
      sortOrder: 7,
    },
  ];

  for (const section of sections) {
    await prisma.homeSection.upsert({
      where: { key: section.key },
      create: {
        key: section.key,
        title: section.title,
        subtitle: section.subtitle,
        body: section.body,
        data: section.data ?? undefined,
        sortOrder: section.sortOrder,
        isActive: true,
      },
      update: {
        title: section.title,
        subtitle: section.subtitle,
        body: section.body,
        data: section.data ?? undefined,
        sortOrder: section.sortOrder,
      },
    });
  }
  console.log(`✓ ${sections.length} بخش محتوایی صفحهٔ اصلی`);
}

async function seedNavigation() {
  const existing = await prisma.navigationItem.count();
  if (existing > 0) {
    console.log("• منوها از قبل وجود دارند؛ تغییری اعمال نشد.");
    return;
  }

  const header = [
    { label: "صفحهٔ اصلی", href: "/", sortOrder: 1 },
    { label: "محصولات", href: "/products", sortOrder: 2 },
    { label: "قیمت روز", href: "/prices", sortOrder: 3 },
    { label: "محاسبه‌گر وزن", href: "/tools/weight-calculator", sortOrder: 4 },
    { label: "مقالات", href: "/blog", sortOrder: 5 },
    { label: "دربارهٔ ما", href: "/about", sortOrder: 6 },
    { label: "تماس با ما", href: "/contact", sortOrder: 7 },
  ];

  const productsParent = await prisma.navigationItem.create({
    data: { label: "محصولات", href: "/products", location: "HEADER", sortOrder: 2, isActive: true },
  });

  for (const item of header) {
    if (item.label === "محصولات") continue;
    await prisma.navigationItem.create({
      data: { ...item, location: "HEADER", isActive: true },
    });
  }

  for (let index = 0; index < demoCategories.length; index += 1) {
    const category = demoCategories[index];
    await prisma.navigationItem.create({
      data: {
        label: category.name,
        href: `/products/category/${category.slug}`,
        location: "HEADER",
        parentId: productsParent.id,
        sortOrder: index + 1,
        isActive: true,
      },
    });
  }

  const footer = [
    { label: "دربارهٔ آهن آگرین", href: "/about", sortOrder: 1 },
    { label: "قیمت روز آهن آلات", href: "/prices", sortOrder: 2 },
    { label: "محاسبه‌گر وزن", href: "/tools/weight-calculator", sortOrder: 3 },
    { label: "انبار و حمل‌ونقل", href: "/warehouse", sortOrder: 4 },
    { label: "پیگیری سفارش", href: "/order-inquiry", sortOrder: 5 },
    { label: "مقالات فنی", href: "/blog", sortOrder: 6 },
  ];
  for (const item of footer) {
    await prisma.navigationItem.create({ data: { ...item, location: "FOOTER", isActive: true } });
  }

  const legal = [
    { label: "حریم خصوصی", href: "/privacy", sortOrder: 1 },
    { label: "قوانین و مقررات", href: "/terms", sortOrder: 2 },
    { label: "تماس با ما", href: "/contact", sortOrder: 3 },
  ];
  for (const item of legal) {
    await prisma.navigationItem.create({ data: { ...item, location: "FOOTER_LEGAL", isActive: true } });
  }

  console.log("✓ منوهای هدر و فوتر");
}

async function main() {
  console.log("\n—— راه‌اندازی دادهٔ نمونهٔ آهن آگرین ——\n");
  await seedSettings();
  await seedUsers();
  await seedCatalog();
  await seedContent();
  await seedHome();
  await seedNavigation();

  console.log("\n—— پایان ——");
  console.log("ورود پنل مدیریت:");
  console.log(`  ایمیل: ${ADMIN_EMAIL}`);
  console.log(
    process.env.ADMIN_PASSWORD
      ? "  گذرواژه: مقدار متغیر محیطی ADMIN_PASSWORD"
      : `  گذرواژه یک‌بارمصرف تولیدشده: ${GENERATED_ADMIN_PASSWORD}  ⚠️ فوراً تغییر دهید یا در محیط بعدی ADMIN_PASSWORD تنظیم کنید.`,
  );
  console.log("\n⚠️ همهٔ محتوا «نمونه» است. شمارهٔ تماس، دستهٔ قیمت و موجودی را از پنل تنظیم کنید.\n");
}

main()
  .catch((error) => {
    console.error("seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
