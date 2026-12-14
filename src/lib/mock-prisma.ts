import bcrypt from "bcryptjs";
import type { PrismaClient } from "@prisma/client";
import { demoCategories, demoProducts, getDemoVariantsForProduct } from "../../prisma/seed-data/catalog";
import { demoArticles, demoLandings } from "../../prisma/seed-data/content";
import { truncate } from "./format";
import { getArticleMedia, getCategoryImage, getProductMedia } from "./category-media";

type Row = Record<string, any>;

// بدون node:crypto تا این ماژول در باندل edge/instrumentation هم قابل استفاده باشد
const randomUUID = (): string => globalThis.crypto.randomUUID();

type MockStore = {
  user: Row[];
  session: Row[];
  siteSetting: Row[];
  category: Row[];
  specificationField: Row[];
  product: Row[];
  productVariant: Row[];
  variantSpecValue: Row[];
  productImage: Row[];
  priceEntry: Row[];
  customer: Row[];
  inquiry: Row[];
  inquiryEvent: Row[];
  article: Row[];
  landingPage: Row[];
  homeSection: Row[];
  navigationItem: Row[];
  redirect: Row[];
  mediaAsset: Row[];
  auditLog: Row[];
  notificationChannel: Row[];
  priceSource: Row[];
  priceQuote: Row[];
  rateLimit: Row[];
  errorLog: Row[];
};

const globalForMock = globalThis as unknown as { __ahanagrinMockStore?: MockStore };

function createInitialStore(): MockStore {
  if (process.env.NODE_ENV === "production") {
    throw new Error("MOCK_PRISMA_FORBIDDEN_IN_PRODUCTION");
  }
  const now = new Date();
  const adminEmail = process.env.ADMIN_EMAIL || "admin@ahanagrin.local";
  const adminPassword = process.env.ADMIN_PASSWORD || globalThis.crypto.randomUUID();
  const adminName = process.env.ADMIN_NAME || "مدیر ارشد آهن آگرین";

  const adminUser: Row = {
    id: "user_super_admin",
    name: adminName,
    email: adminEmail,
    phone: null,
    passwordHash: bcrypt.hashSync(adminPassword, 10),
    role: "SUPER_ADMIN",
    isActive: true,
    lastLoginAt: null,
    createdAt: now,
    updatedAt: now,
  };

  const siteSetting: Row = {
    id: "singleton",
    brandName: "آهن آگرین",
    brandLatin: "Ahan Agrin",
    slogan: null,
    managerName: "هادی پارساییان",
    phone: "02144069168",
    mobile: "09126541978",
    whatsapp: "09375958151",
    landline: "021-44069168",
    email: "agrin.sazan@gmail.com",
    officeAddress: "تهران - آریاشهر ابتدای بلوار فردوس شرق ساختمان شماره 68 طبقه 5 واحد 21",
    officePostalCode: null,
    officeHours: null,
    officeMapUrl: "https://maps.app.goo.gl/6TPrKH6W1gYbB4K76",
    warehouseAddress: "بازار آهن شادآباد، اخوان یارلو",
    warehouseMapUrl: null,
    warehouseNote: null,
    salesCoverage: "تهران و سراسر ایران",
    deliveryNote: "ارسال بار به سراسر کشور",
    currency: "TOMAN",
    logoUrl: null,
    aboutShort:
      "آهن آگرین، تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پروژه‌های ساختمانی و صنعتی در تهران و سراسر ایران.",
    priceDisclaimer:
      "قیمت‌های این صفحه، قیمت فروش قطعی نیستند. قیمت نهایی پس از تأیید مقدار، کارخانه، استاندارد و مقصد تحویل اعلام می‌شود. قیمت‌های منقضی‌شده به‌صورت خودکار به وضعیت «جهت استعلام قیمت تماس بگیرید» بازمی‌گردند.",
    pricesEnabled: false,
    priceStaleHours: 48,
    emailNotificationsEnabled: false,
    notificationEmail: null,
    smsNotificationsEnabled: false,
    analyticsEnabled: false,
    gaMeasurementId: null,
    gtmContainerId: null,
    searchConsoleVerification:
      process.env.GOOGLE_SITE_VERIFICATION?.replace(/^google-site-verification=/i, "").trim() ||
      "qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c",
    whatsappMessageTemplate: "سلام، برای استعلام قیمت محصولات با شما تماس گرفتم.",
    updatedAt: now,
  };

  const categories: Row[] = [];
  const specFields: Row[] = [];
  const categoryIdBySlug = new Map<string, string>();

  demoCategories.forEach((cat, idx) => {
    const id = `cat_${idx + 1}`;
    const media = getCategoryImage(cat.iconKey, cat.slug);
    categoryIdBySlug.set(cat.slug, id);
    categories.push({
      id,
      slug: cat.slug,
      name: cat.name,
      shortName: cat.shortName ?? null,
      tagline: cat.tagline ?? null,
      description: cat.description ?? null,
      imageUrl: media.src,
      imageAlt: media.alt,
      iconKey: cat.iconKey ?? null,
      specTemplateKey: null,
      parentId: null,
      sortOrder: cat.sortOrder,
      isActive: true,
      featured: cat.featured,
      seoTitle: cat.seoTitle ?? null,
      seoDescription: cat.seoDescription ?? null,
      createdAt: now,
      updatedAt: now,
    });

    cat.specFields.forEach((field, fIdx) => {
      specFields.push({
        id: `spec_${idx + 1}_${fIdx + 1}`,
        categoryId: id,
        key: field.key,
        label: field.label,
        unit: field.unit ?? null,
        type: field.type,
        options: field.options ?? [],
        placeholder: field.placeholder ?? null,
        helpText: null,
        required: field.required ?? false,
        sortOrder: field.sortOrder,
        showInCard: field.showInCard ?? true,
        createdAt: now,
        updatedAt: now,
      });
    });
  });

  const products: Row[] = [];
  const productVariants: Row[] = [];
  const variantSpecValues: Row[] = [];
  const productImages: Row[] = [];

  demoProducts.forEach((prod, idx) => {
    const categoryId = categoryIdBySlug.get(prod.categorySlug);
    if (!categoryId) return;
    const productId = `prod_${idx + 1}`;
    const catMeta = demoCategories.find((c) => c.slug === prod.categorySlug);
    const prodMedia = getProductMedia({
      slug: prod.slug,
      name: prod.name,
      category: { slug: prod.categorySlug, iconKey: catMeta?.iconKey, name: catMeta?.name },
    });
    if (prod.gallery?.length) {
      prod.gallery.forEach((gImg, gIdx) => {
        productImages.push({
          id: `pimg_${idx + 1}_${gIdx + 1}`,
          productId,
          url: gImg.url,
          alt: gImg.alt,
          sortOrder: gIdx + 1,
          createdAt: now,
        });
      });
    } else if (prodMedia.src) {
      productImages.push({
        id: `pimg_${idx + 1}_1`,
        productId,
        url: prodMedia.src,
        alt: prodMedia.alt,
        sortOrder: 1,
        createdAt: now,
      });
    }
    products.push({
      id: productId,
      slug: prod.slug,
      name: prod.name,
      categoryId,
      brand: prod.brand ?? null,
      manufacturer: prod.manufacturer ?? null,
      description: prod.description,
      application: prod.application ?? null,
      standard: prod.standard ?? null,
      dimensions: prod.dimensions ?? null,
      thicknessMm: prod.thicknessMm ?? null,
      lengthMm: prod.lengthMm ?? null,
      widthMm: prod.widthMm ?? null,
      unitWeightKg: null,
      unitOfSale: prod.unitOfSale,
      availability: "UNKNOWN",
      priceMode: "QUOTE",
      priceAmount: null,
      priceUnit: null,
      priceUpdatedAt: null,
      priceExpiresAt: null,
      priceSource: null,
      pricePublished: false,
      specs: prod.specs ?? {},
      seoTitle:
        prod.seoTitle ??
        (prod.name.length > 26 ? prod.name : `${prod.name} | مشخصات و استعلام قیمت`),
      seoDescription:
        prod.seoDescription ??
        (() => {
          const clean = prod.description.replace(/\s+/g, " ").trim();
          const enriched =
            clean.length >= 120
              ? clean
              : `${clean} — مشاهدهٔ جدول مشخصات فنی، استاندارد تولید و ثبت درخواست استعلام قیمت روز در آهن آگرین.`;
          return truncate(enriched, 155);
        })(),
      tags: prod.tags ?? [],
      featured: prod.featured ?? false,
      isActive: true,
      sortOrder: idx + 1,
      createdAt: now,
      updatedAt: now,
    });

    const catSpecFields = specFields.filter((f) => f.categoryId === categoryId);
    const variants = getDemoVariantsForProduct(prod, idx);
    variants.forEach((v, vIdx) => {
      const variantId = `var_${idx + 1}_${vIdx + 1}`;
      productVariants.push({
        id: variantId,
        productId,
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
        priceAmount: null,
        priceUnit: null,
        priceUpdatedAt: null,
        priceExpiresAt: null,
        priceSource: null,
        pricePublished: false,
        isDefault: Boolean(v.isDefault),
        isActive: true,
        sortOrder: vIdx + 1,
        specs: v.specs ?? {},
        createdAt: now,
        updatedAt: now,
      });

      catSpecFields.forEach((field) => {
        const val = v.specs?.[field.key];
        if (!val) return;
        variantSpecValues.push({
          id: `vsv_${idx + 1}_${vIdx + 1}_${field.key}`,
          variantId,
          specFieldId: field.id,
          key: field.key,
          label: field.label,
          value: String(val),
          unit: field.unit ?? null,
          sortOrder: field.sortOrder,
        });
      });
    });
  });

  const articles: Row[] = demoArticles.map((art, idx) => {
    const artMedia = getArticleMedia(art);
    return {
      id: `art_${idx + 1}`,
      slug: art.slug,
      title: art.title,
      excerpt: art.excerpt,
      contentMd: art.contentMd,
      coverImageUrl: artMedia.src,
      coverAlt: artMedia.alt,
      cluster: art.cluster ?? null,
    readMinutes: art.readMinutes ?? 5,
    status: "PUBLISHED",
    publishedAt: new Date(now.getTime() - (idx + 3) * 24 * 3600 * 1000),
    seoTitle: art.seoTitle ?? null,
    seoDescription: art.seoDescription ?? null,
    authorId: adminUser.id,
    authorName: "تحریریهٔ آهن آگرین",
    tags: art.tags ?? [],
    relatedProductSlugs: art.relatedProductSlugs ?? [],
    createdAt: now,
    updatedAt: now,
    };
  });

  const landingPages: Row[] = demoLandings.map((lp, idx) => ({
    id: `lp_${idx + 1}`,
    slug: lp.slug,
    title: lp.title,
    metaTitle: lp.metaTitle,
    metaDescription: lp.metaDescription,
    summary: lp.summary,
    contentMd: lp.contentMd,
    faq: lp.faq ?? null,
    relatedCategorySlugs: lp.relatedCategorySlugs ?? [],
    relatedArticleSlugs: lp.relatedArticleSlugs ?? [],
    cluster: lp.cluster ?? null,
    isActive: true,
    sortOrder: lp.sortOrder,
    createdAt: now,
    updatedAt: now,
  }));

  const homeSections: Row[] = [
    {
      id: "hs_1",
      key: "hero",
      title: "پروفیل و ورق فولادی،",
      subtitle: "تأمین فولاد صنعتی و ساختمانی",
      body: "تأمین مطمئن با مشخصات دقیق",
      data: {
        subtitle:
          "آهن آگرین تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی برای پیمانکاران، تولیدکنندگان و خریداران خرد و عمده است. برای دریافت قیمت روز و شرایط تحویل، استعلام ثبت کنید.",
        primaryCta: "درخواست استعلام قیمت",
        secondaryCta: "تماس با واحد فروش",
      },
      sortOrder: 1,
      isActive: true,
      updatedAt: now,
    },
    {
      id: "hs_2",
      key: "why",
      title: "چرا آهن آگرین",
      subtitle: "آنچه به‌صورت واقعی می‌توانیم تعهد کنیم — بدون اغراق و بدون ادعای تأییدیه‌های ناموجود.",
      body: null,
      data: null,
      sortOrder: 2,
      isActive: true,
      updatedAt: now,
    },
    {
      id: "hs_3",
      key: "categories",
      title: "گروه‌های اصلی محصولات",
      subtitle: "از پروفیل و قوطی تا ورق، تیرآهن، میلگرد و لوله؛ مشخصات هر محصول را پیش از استعلام ببینید.",
      body: null,
      data: null,
      sortOrder: 3,
      isActive: true,
      updatedAt: now,
    },
    {
      id: "hs_4",
      key: "quote",
      title: "استعلام قیمت و موجودی",
      subtitle:
        "مشخصات مقطع، ضخامت، طول و مقدار را ثبت کنید؛ کارشناس فروش برای تأیید قیمت و شرایط تحویل تماس می‌گیرد.",
      body: null,
      data: null,
      sortOrder: 4,
      isActive: true,
      updatedAt: now,
    },
    {
      id: "hs_5",
      key: "calculator",
      title: "وزن را قبل از سفارش بدانید",
      subtitle: "محاسبهٔ وزن نظری قوطی، لوله، ورق، میلگرد و تیرآهن بر اساس ابعاد و چگالی فولاد.",
      body: null,
      data: null,
      sortOrder: 5,
      isActive: true,
      updatedAt: now,
    },
    {
      id: "hs_6",
      key: "articles",
      title: "راهنمای خرید و دانش فنی",
      subtitle: "مقاله‌های کاربردی دربارهٔ انواع پروفیل، استانداردها و محاسبات وزن.",
      body: null,
      data: null,
      sortOrder: 6,
      isActive: true,
      updatedAt: now,
    },
    {
      id: "hs_7",
      key: "coverage",
      title: "پوشش فروش و ارسال",
      subtitle: null,
      body: "دفتر مرکزی ما در تهران است و سفارش‌ها به تهران و سراسر ایران ارسال می‌شود. مقصد، وزن بار و نوع محصول در انتخاب روش حمل تعیین‌کننده است.",
      data: null,
      sortOrder: 7,
      isActive: true,
      updatedAt: now,
    },
  ];

  const navigationItems: Row[] = [
    { id: "nav_1", label: "صفحهٔ اصلی", href: "/", location: "HEADER", parentId: null, sortOrder: 1, isActive: true, openInNewTab: false },
    { id: "nav_2", label: "محصولات", href: "/products", location: "HEADER", parentId: null, sortOrder: 2, isActive: true, openInNewTab: false },
    { id: "nav_3", label: "قیمت روز", href: "/prices", location: "HEADER", parentId: null, sortOrder: 3, isActive: true, openInNewTab: false },
    { id: "nav_4", label: "محاسبه‌گر وزن", href: "/tools/weight-calculator", location: "HEADER", parentId: null, sortOrder: 4, isActive: true, openInNewTab: false },
    { id: "nav_5", label: "مقالات", href: "/blog", location: "HEADER", parentId: null, sortOrder: 5, isActive: true, openInNewTab: false },
    { id: "nav_6", label: "دربارهٔ ما", href: "/about", location: "HEADER", parentId: null, sortOrder: 6, isActive: true, openInNewTab: false },
    { id: "nav_7", label: "تماس با ما", href: "/contact", location: "HEADER", parentId: null, sortOrder: 7, isActive: true, openInNewTab: false },
    ...demoCategories.map((cat, idx) => ({
      id: `nav_cat_${idx + 1}`,
      label: cat.name,
      href: `/products/category/${cat.slug}`,
      location: "HEADER",
      parentId: "nav_2",
      sortOrder: idx + 1,
      isActive: true,
      openInNewTab: false,
    })),
    { id: "nav_f1", label: "دربارهٔ آهن آگرین", href: "/about", location: "FOOTER", parentId: null, sortOrder: 1, isActive: true, openInNewTab: false },
    { id: "nav_f2", label: "قیمت روز آهن آلات", href: "/prices", location: "FOOTER", parentId: null, sortOrder: 2, isActive: true, openInNewTab: false },
    { id: "nav_f3", label: "محاسبه‌گر وزن", href: "/tools/weight-calculator", location: "FOOTER", parentId: null, sortOrder: 3, isActive: true, openInNewTab: false },
    { id: "nav_f4", label: "انبار و حمل‌ونقل", href: "/warehouse", location: "FOOTER", parentId: null, sortOrder: 4, isActive: true, openInNewTab: false },
    { id: "nav_f5", label: "پیگیری سفارش", href: "/order-inquiry", location: "FOOTER", parentId: null, sortOrder: 5, isActive: true, openInNewTab: false },
    { id: "nav_f6", label: "مقالات فنی", href: "/blog", location: "FOOTER", parentId: null, sortOrder: 6, isActive: true, openInNewTab: false },
    { id: "nav_l1", label: "حریم خصوصی", href: "/privacy", location: "FOOTER_LEGAL", parentId: null, sortOrder: 1, isActive: true, openInNewTab: false },
    { id: "nav_l2", label: "قوانین و مقررات", href: "/terms", location: "FOOTER_LEGAL", parentId: null, sortOrder: 2, isActive: true, openInNewTab: false },
    { id: "nav_l3", label: "تماس با ما", href: "/contact", location: "FOOTER_LEGAL", parentId: null, sortOrder: 3, isActive: true, openInNewTab: false },
  ];

  return {
    user: [adminUser],
    session: [],
    siteSetting: [siteSetting],
    category: categories,
    specificationField: specFields,
    product: products,
    productVariant: productVariants,
    variantSpecValue: variantSpecValues,
    productImage: productImages,
    priceEntry: [],
    customer: [],
    inquiry: [],
    inquiryEvent: [],
    article: articles,
    landingPage: landingPages,
    homeSection: homeSections,
    navigationItem: navigationItems,
    redirect: [],
    mediaAsset: [],
    auditLog: [],
    notificationChannel: [],
    priceSource: [],
    priceQuote: [],
    rateLimit: [],
    errorLog: [],
  };
}

function getStore(): MockStore {
  if (!globalForMock.__ahanagrinMockStore) {
    globalForMock.__ahanagrinMockStore = createInitialStore();
  }
  return globalForMock.__ahanagrinMockStore;
}

function matchesCondition(value: any, cond: any): boolean {
  if (cond === undefined) return true;
  if (cond === null) return value === null || value === undefined;
  if (typeof cond !== "object" || cond instanceof Date) {
    return value === cond;
  }
  const keys = Object.keys(cond);
  const operators = new Set(["equals", "not", "in", "notIn", "lt", "lte", "gt", "gte", "contains", "startsWith", "endsWith", "has", "mode"]);
  if (keys.some((k) => operators.has(k))) {
    const insensitive = cond.mode === "insensitive";
    if ("equals" in cond && value !== cond.equals) return false;
    if ("not" in cond) {
      if (cond.not === null) {
        if (value === null || value === undefined) return false;
      } else if (value === cond.not) {
        return false;
      }
    }
    if ("in" in cond && Array.isArray(cond.in) && !cond.in.includes(value)) return false;
    if ("notIn" in cond && Array.isArray(cond.notIn) && cond.notIn.includes(value)) return false;
    if ("lt" in cond && (value === null || value === undefined || !(value < cond.lt))) return false;
    if ("lte" in cond && (value === null || value === undefined || !(value <= cond.lte))) return false;
    if ("gt" in cond && (value === null || value === undefined || !(value > cond.gt))) return false;
    if ("gte" in cond && (value === null || value === undefined || !(value >= cond.gte))) return false;
    if ("contains" in cond) {
      const str = String(value ?? "");
      const needle = String(cond.contains ?? "");
      if (insensitive ? !str.toLowerCase().includes(needle.toLowerCase()) : !str.includes(needle)) return false;
    }
    if ("startsWith" in cond) {
      const str = String(value ?? "");
      const needle = String(cond.startsWith ?? "");
      if (insensitive ? !str.toLowerCase().startsWith(needle.toLowerCase()) : !str.startsWith(needle)) return false;
    }
    if ("endsWith" in cond) {
      const str = String(value ?? "");
      const needle = String(cond.endsWith ?? "");
      if (insensitive ? !str.toLowerCase().endsWith(needle.toLowerCase()) : !str.endsWith(needle)) return false;
    }
    if ("has" in cond) {
      if (!Array.isArray(value) || !value.includes(cond.has)) return false;
    }
    return true;
  }
  return value === cond;
}

function matchesWhere(modelName: keyof MockStore, row: Row, where: Row | undefined, store: MockStore): boolean {
  if (!where) return true;
  for (const [key, val] of Object.entries(where)) {
    if (val === undefined) continue;
    if (key === "AND") {
      const arr = Array.isArray(val) ? val : [val];
      if (!arr.every((sub) => matchesWhere(modelName, row, sub, store))) return false;
      continue;
    }
    if (key === "OR") {
      const arr = Array.isArray(val) ? val : [val];
      if (!arr.some((sub) => matchesWhere(modelName, row, sub, store))) return false;
      continue;
    }
    if (key === "NOT") {
      const arr = Array.isArray(val) ? val : [val];
      if (arr.some((sub) => matchesWhere(modelName, row, sub, store))) return false;
      continue;
    }
    if (key === "categoryId_key" && typeof val === "object" && val !== null) {
      if (row.categoryId !== val.categoryId || row.key !== val.key) return false;
      continue;
    }
    if (key === "variantId_key" && typeof val === "object" && val !== null) {
      if (row.variantId !== val.variantId || row.key !== val.key) return false;
      continue;
    }
    if (modelName === "product" && key === "category" && typeof val === "object" && val !== null) {
      const cat = store.category.find((c) => c.id === row.categoryId);
      if (!cat || !matchesWhere("category", cat, val, store)) return false;
      continue;
    }
    if (modelName === "product" && key === "variants" && typeof val === "object" && val !== null) {
      const vars = store.productVariant.filter((v) => v.productId === row.id);
      if ("some" in val && !vars.some((v) => matchesWhere("productVariant", v, val.some, store))) return false;
      if ("every" in val && !vars.every((v) => matchesWhere("productVariant", v, val.every, store))) return false;
      if ("none" in val && vars.some((v) => matchesWhere("productVariant", v, val.none, store))) return false;
      continue;
    }
    if (modelName === "productVariant" && key === "product" && typeof val === "object" && val !== null) {
      const prod = store.product.find((p) => p.id === row.productId);
      if (!prod || !matchesWhere("product", prod, val, store)) return false;
      continue;
    }
    if (!matchesCondition(row[key], val)) return false;
  }
  return true;
}

function sortRows(modelName: keyof MockStore, rows: Row[], orderBy: any, store: MockStore): Row[] {
  if (!orderBy) return [...rows];
  const clauses = Array.isArray(orderBy) ? orderBy : [orderBy];
  return [...rows].sort((a, b) => {
    for (const clause of clauses) {
      for (const [field, dirOrObj] of Object.entries(clause)) {
        let va: any = a[field];
        let vb: any = b[field];
        let dir: "asc" | "desc" = "asc";
        if (typeof dirOrObj === "string") {
          dir = dirOrObj as "asc" | "desc";
        } else if (typeof dirOrObj === "object" && dirOrObj !== null) {
          if (modelName === "product" && field === "category") {
            const catA = store.category.find((c) => c.id === a.categoryId);
            const catB = store.category.find((c) => c.id === b.categoryId);
            const [subField, subDir] = Object.entries(dirOrObj)[0] as [string, "asc" | "desc"];
            va = catA?.[subField];
            vb = catB?.[subField];
            dir = subDir;
          }
        }
        if (va instanceof Date) va = va.getTime();
        if (vb instanceof Date) vb = vb.getTime();
        if (va === vb) continue;
        if (va === null || va === undefined) return 1;
        if (vb === null || vb === undefined) return -1;
        const cmp = va < vb ? -1 : 1;
        return dir === "desc" ? -cmp : cmp;
      }
    }
    return 0;
  });
}

function resolveRelation(
  modelName: keyof MockStore,
  row: Row,
  relName: string,
  relSpec: any,
  store: MockStore,
): any {
  const opts = typeof relSpec === "object" && relSpec !== null ? relSpec : {};
  const shape = (relModel: keyof MockStore, item: Row | null) =>
    item ? applySelectAndInclude(relModel, item, opts.select, opts.include, store) : null;
  const shapeMany = (relModel: keyof MockStore, list: Row[]) => {
    let filtered = opts.where ? list.filter((r) => matchesWhere(relModel, r, opts.where, store)) : list;
    if (opts.orderBy) filtered = sortRows(relModel, filtered, opts.orderBy, store);
    if (typeof opts.take === "number") filtered = filtered.slice(0, opts.take);
    return filtered.map((r) => applySelectAndInclude(relModel, r, opts.select, opts.include, store));
  };

  if (modelName === "category") {
    if (relName === "parent") return shape("category", store.category.find((c) => c.id === row.parentId) ?? null);
    if (relName === "children") return shapeMany("category", store.category.filter((c) => c.parentId === row.id));
    if (relName === "specFields") return shapeMany("specificationField", store.specificationField.filter((f) => f.categoryId === row.id));
    if (relName === "products") return shapeMany("product", store.product.filter((p) => p.categoryId === row.id));
  }
  if (modelName === "specificationField" && relName === "category") {
    return shape("category", store.category.find((c) => c.id === row.categoryId) ?? null);
  }
  if (modelName === "product") {
    if (relName === "category") return shape("category", store.category.find((c) => c.id === row.categoryId) ?? null);
    if (relName === "images") return shapeMany("productImage", store.productImage.filter((i) => i.productId === row.id));
    if (relName === "variants") return shapeMany("productVariant", store.productVariant.filter((v) => v.productId === row.id));
    if (relName === "prices") return shapeMany("priceEntry", store.priceEntry.filter((p) => p.productId === row.id));
    if (relName === "related") return [];
  }
  if (modelName === "productVariant") {
    if (relName === "product") return shape("product", store.product.find((p) => p.id === row.productId) ?? null);
    if (relName === "specValues") return shapeMany("variantSpecValue", store.variantSpecValue.filter((sv) => sv.variantId === row.id));
    if (relName === "prices") return shapeMany("priceEntry", store.priceEntry.filter((p) => p.variantId === row.id));
  }
  if (modelName === "variantSpecValue") {
    if (relName === "variant") return shape("productVariant", store.productVariant.find((v) => v.id === row.variantId) ?? null);
    if (relName === "specField") return shape("specificationField", store.specificationField.find((f) => f.id === row.specFieldId) ?? null);
  }
  if (modelName === "productImage" && relName === "product") {
    return shape("product", store.product.find((p) => p.id === row.productId) ?? null);
  }
  if (modelName === "priceEntry") {
    if (relName === "product") return shape("product", store.product.find((p) => p.id === row.productId) ?? null);
    if (relName === "variant") return shape("productVariant", store.productVariant.find((v) => v.id === row.variantId) ?? null);
    if (relName === "createdBy") return shape("user", store.user.find((u) => u.id === row.createdById) ?? null);
  }
  if (modelName === "inquiry") {
    if (relName === "product") return shape("product", store.product.find((p) => p.id === row.productId) ?? null);
    if (relName === "variant") return shape("productVariant", store.productVariant.find((v) => v.id === row.variantId) ?? null);
    if (relName === "category") return shape("category", store.category.find((c) => c.id === row.categoryId) ?? null);
    if (relName === "customer") return shape("customer", store.customer.find((c) => c.id === row.customerId) ?? null);
    if (relName === "assignedTo") return shape("user", store.user.find((u) => u.id === row.assignedToId) ?? null);
    if (relName === "events") return shapeMany("inquiryEvent", store.inquiryEvent.filter((e) => e.inquiryId === row.id));
  }
  if (modelName === "inquiryEvent") {
    if (relName === "inquiry") return shape("inquiry", store.inquiry.find((i) => i.id === row.inquiryId) ?? null);
    if (relName === "user") return shape("user", store.user.find((u) => u.id === row.userId) ?? null);
  }
  if (modelName === "article" && relName === "author") {
    return shape("user", store.user.find((u) => u.id === row.authorId) ?? null);
  }
  if (modelName === "session" && relName === "user") {
    return shape("user", store.user.find((u) => u.id === row.userId) ?? null);
  }
  if (modelName === "navigationItem") {
    if (relName === "parent") return shape("navigationItem", store.navigationItem.find((n) => n.id === row.parentId) ?? null);
    if (relName === "children") return shapeMany("navigationItem", store.navigationItem.filter((n) => n.parentId === row.id));
  }
  if (modelName === "auditLog" && relName === "user") {
    return shape("user", store.user.find((u) => u.id === row.userId) ?? null);
  }
  if (modelName === "mediaAsset" && relName === "uploadedBy") {
    return shape("user", store.user.find((u) => u.id === row.uploadedById) ?? null);
  }
  if (modelName === "priceSource" && relName === "quotes") {
    return shapeMany("priceQuote", store.priceQuote.filter((q) => q.sourceId === row.id));
  }
  if (modelName === "priceQuote") {
    if (relName === "source") return shape("priceSource", store.priceSource.find((s) => s.id === row.sourceId) ?? null);
    if (relName === "product") return shape("product", store.product.find((p) => p.id === row.productId) ?? null);
    if (relName === "variant") return shape("productVariant", store.productVariant.find((v) => v.id === row.variantId) ?? null);
  }
  return null;
}

function resolveCount(modelName: keyof MockStore, row: Row, countSpec: any, store: MockStore): Row {
  const select = countSpec?.select ?? {};
  const result: Row = {};
  for (const [relName, relFilter] of Object.entries(select)) {
    const where = typeof relFilter === "object" && relFilter !== null && "where" in relFilter ? (relFilter as any).where : undefined;
    if (modelName === "category" && relName === "products") {
      result.products = store.product.filter((p) => p.categoryId === row.id && matchesWhere("product", p, where, store)).length;
    } else if (modelName === "category" && relName === "specFields") {
      result.specFields = store.specificationField.filter((f) => f.categoryId === row.id && matchesWhere("specificationField", f, where, store)).length;
    } else if (modelName === "product" && relName === "images") {
      result.images = store.productImage.filter((i) => i.productId === row.id && matchesWhere("productImage", i, where, store)).length;
    } else if (modelName === "product" && relName === "variants") {
      result.variants = store.productVariant.filter((v) => v.productId === row.id && matchesWhere("productVariant", v, where, store)).length;
    } else if (modelName === "inquiry" && relName === "events") {
      result.events = store.inquiryEvent.filter((e) => e.inquiryId === row.id && matchesWhere("inquiryEvent", e, where, store)).length;
    } else {
      result[relName] = 0;
    }
  }
  return result;
}

function applySelectAndInclude(
  modelName: keyof MockStore,
  row: Row,
  select: Row | undefined,
  include: Row | undefined,
  store: MockStore,
): Row {
  if (select) {
    const out: Row = {};
    for (const [k, v] of Object.entries(select)) {
      if (!v) continue;
      if (k === "_count") {
        out._count = resolveCount(modelName, row, v, store);
      } else if (k in row) {
        out[k] = row[k];
      } else {
        out[k] = resolveRelation(modelName, row, k, v, store);
      }
    }
    return out;
  }

  const out: Row = { ...row };
  if (include) {
    for (const [k, v] of Object.entries(include)) {
      if (!v) continue;
      if (k === "_count") {
        out._count = resolveCount(modelName, row, v, store);
      } else {
        out[k] = resolveRelation(modelName, row, k, v, store);
      }
    }
  }
  return out;
}

function applyDataUpdate(existing: Row, data: Row): Row {
  const updated: Row = { ...existing, updatedAt: new Date() };
  for (const [k, v] of Object.entries(data)) {
    if (v === undefined) continue;
    if (typeof v === "object" && v !== null && "increment" in v) {
      updated[k] = Number(updated[k] ?? 0) + Number((v as any).increment);
    } else {
      updated[k] = v;
    }
  }
  return updated;
}

function makeDelegate(modelName: keyof MockStore) {
  return {
    async findMany(args: any = {}) {
      const store = getStore();
      let list = store[modelName].filter((r) => matchesWhere(modelName, r, args.where, store));
      if (args.orderBy) list = sortRows(modelName, list, args.orderBy, store);
      if (Array.isArray(args.distinct) && args.distinct.length > 0) {
        const seen = new Set<string>();
        list = list.filter((r) => {
          const key = args.distinct.map((f: string) => String(r[f])).join("|");
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      }
      if (typeof args.skip === "number") list = list.slice(args.skip);
      if (typeof args.take === "number") list = list.slice(0, args.take);
      return list.map((r) => applySelectAndInclude(modelName, r, args.select, args.include, store));
    },

    async findFirst(args: any = {}) {
      const store = getStore();
      let list = store[modelName].filter((r) => matchesWhere(modelName, r, args.where, store));
      if (args.orderBy) list = sortRows(modelName, list, args.orderBy, store);
      const first = list[0];
      return first ? applySelectAndInclude(modelName, first, args.select, args.include, store) : null;
    },

    async findUnique(args: any = {}) {
      const store = getStore();
      const row = store[modelName].find((r) => matchesWhere(modelName, r, args.where, store));
      return row ? applySelectAndInclude(modelName, row, args.select, args.include, store) : null;
    },

    async count(args: any = {}) {
      const store = getStore();
      return store[modelName].filter((r) => matchesWhere(modelName, r, args.where, store)).length;
    },

    async groupBy(args: any = {}) {
      const store = getStore();
      const by: string[] = Array.isArray(args.by) ? args.by : [args.by];
      const list = store[modelName].filter((r) => matchesWhere(modelName, r, args.where, store));
      const groups = new Map<string, { keyObj: Row; count: number }>();
      for (const r of list) {
        const keyStr = by.map((f) => String(r[f])).join("|");
        if (!groups.has(keyStr)) {
          const keyObj: Row = {};
          for (const f of by) keyObj[f] = r[f];
          groups.set(keyStr, { keyObj, count: 0 });
        }
        groups.get(keyStr)!.count += 1;
      }
      return Array.from(groups.values()).map((g) => ({
        ...g.keyObj,
        _count: { _all: g.count },
      }));
    },

    async create(args: any) {
      const store = getStore();
      const now = new Date();
      const created: Row = {
        id: args.data?.id ?? randomUUID(),
        createdAt: now,
        updatedAt: now,
        ...args.data,
      };
      if (modelName === "inquiry" && !created.status) created.status = "NEW";
      if (modelName === "inquiry" && !created.preferredContact) created.preferredContact = "PHONE";
      if (modelName === "priceEntry" && !created.effectiveAt) created.effectiveAt = now;
      if (modelName === "priceSource") {
        if (created.isActive === undefined) created.isActive = true;
        if (created.lastCount === undefined) created.lastCount = 0;
        if (created.lastRunAt === undefined) created.lastRunAt = null;
        if (created.lastError === undefined) created.lastError = null;
        if (created.basis === undefined) created.basis = null;
      }
      if (modelName === "priceQuote") {
        if (!created.unit) created.unit = "تومان";
        if (created.matchScore === undefined) created.matchScore = 0;
        if (!created.status) created.status = "PENDING";
        if (!created.fetchedAt) created.fetchedAt = now;
        if (created.appliedAt === undefined) created.appliedAt = null;
      }
      if (modelName === "errorLog") {
        if (!created.level) created.level = "error";
        if (created.count === undefined || created.count === null) created.count = 1;
        if (!created.firstSeenAt) created.firstSeenAt = now;
        if (!created.lastSeenAt) created.lastSeenAt = now;
        if (created.resolvedAt === undefined) created.resolvedAt = null;
        if (created.resolvedBy === undefined) created.resolvedBy = null;
      }
      store[modelName].push(created);
      return applySelectAndInclude(modelName, created, args.select, args.include, store);
    },

    async createMany(args: any = {}) {
      const store = getStore();
      const items: Row[] = Array.isArray(args.data) ? args.data : args.data ? [args.data] : [];
      let count = 0;
      for (const item of items) {
        if (args.skipDuplicates && modelName === "priceSource" && item?.url) {
          if (store.priceSource.some((s) => s.url === item.url)) continue;
        }
        await this.create({ data: item });
        count += 1;
      }
      return { count };
    },

    async update(args: any) {
      const store = getStore();
      const idx = store[modelName].findIndex((r) => matchesWhere(modelName, r, args.where, store));
      if (idx === -1) throw new Error(`Record not found in ${String(modelName)}`);
      const updated = applyDataUpdate(store[modelName][idx], args.data ?? {});
      store[modelName][idx] = updated;
      return applySelectAndInclude(modelName, updated, args.select, args.include, store);
    },

    async updateMany(args: any = {}) {
      const store = getStore();
      let count = 0;
      store[modelName] = store[modelName].map((r) => {
        if (!matchesWhere(modelName, r, args.where, store)) return r;
        count += 1;
        return applyDataUpdate(r, args.data ?? {});
      });
      return { count };
    },

    async upsert(args: any) {
      const store = getStore();
      const idx = store[modelName].findIndex((r) => matchesWhere(modelName, r, args.where, store));
      if (idx !== -1) {
        const updated = applyDataUpdate(store[modelName][idx], args.update ?? {});
        store[modelName][idx] = updated;
        return applySelectAndInclude(modelName, updated, args.select, args.include, store);
      }
      return this.create({ data: args.create, select: args.select, include: args.include });
    },

    async delete(args: any) {
      const store = getStore();
      const idx = store[modelName].findIndex((r) => matchesWhere(modelName, r, args.where, store));
      if (idx === -1) throw new Error(`Record not found in ${String(modelName)}`);
      const [removed] = store[modelName].splice(idx, 1);
      return removed;
    },

    async deleteMany(args: any = {}) {
      const store = getStore();
      const before = store[modelName].length;
      store[modelName] = store[modelName].filter((r) => !matchesWhere(modelName, r, args.where, store));
      return { count: before - store[modelName].length };
    },
  };
}

export function createMockPrisma(): PrismaClient {
  if (process.env.NODE_ENV === "production") {
    throw new Error("MOCK_PRISMA_FORBIDDEN_IN_PRODUCTION");
  }
  const client: Record<string, any> = {
    user: makeDelegate("user"),
    session: makeDelegate("session"),
    siteSetting: makeDelegate("siteSetting"),
    category: makeDelegate("category"),
    specificationField: makeDelegate("specificationField"),
    product: makeDelegate("product"),
    productVariant: makeDelegate("productVariant"),
    variantSpecValue: makeDelegate("variantSpecValue"),
    productImage: makeDelegate("productImage"),
    priceEntry: makeDelegate("priceEntry"),
    customer: makeDelegate("customer"),
    inquiry: makeDelegate("inquiry"),
    inquiryEvent: makeDelegate("inquiryEvent"),
    article: makeDelegate("article"),
    landingPage: makeDelegate("landingPage"),
    homeSection: makeDelegate("homeSection"),
    navigationItem: makeDelegate("navigationItem"),
    redirect: makeDelegate("redirect"),
    mediaAsset: makeDelegate("mediaAsset"),
    auditLog: makeDelegate("auditLog"),
    notificationChannel: makeDelegate("notificationChannel"),
    priceSource: makeDelegate("priceSource"),
    priceQuote: makeDelegate("priceQuote"),
    rateLimit: makeDelegate("rateLimit"),
    errorLog: makeDelegate("errorLog"),
    async $transaction(arg: any) {
      if (typeof arg === "function") {
        return arg(client);
      }
      if (Array.isArray(arg)) {
        return Promise.all(arg);
      }
      return arg;
    },
    async $queryRaw() {
      return [{ "?column?": 1 }];
    },
    async $connect() {},
    async $disconnect() {},
  };

  return client as unknown as PrismaClient;
}
