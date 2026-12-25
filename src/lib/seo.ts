import type { Metadata } from "next";
import type { PublicSettings } from "@/lib/settings";
import {
  INSTAGRAM_URL,
  SECONDARY_MOBILE,
  SITE_LOCALE,
  SITE_NAME,
  SITE_URL,
  WAREHOUSE_1_ADDRESS,
  WAREHOUSE_2_ADDRESS,
} from "@/lib/constants";
import { PAGE_MEDIA } from "@/lib/category-media";
import { formatMoney, truncate } from "@/lib/format";
import { encodePath } from "@/lib/slug";
import {
  GOOGLE_TAXONOMY_URL,
  googleProductCategoryId,
  merchantReturnPolicy,
  offerShippingDetails,
} from "@/lib/merchant-policy";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return encodePath(path);
  return encodePath(`${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`);
}

/** پارامترهای پیش‌پر‌کردن فرم استعلام؛ وجود هرکدام صفحه را به نسخهٔ تکراریِ فرم تبدیل می‌کند. */
const INQUIRY_PREFILL_KEYS = ["product", "variant", "category", "productName", "specs", "qty", "unit", "fromCart"] as const;

export function hasInquiryPrefill(searchParams: Record<string, string | string[] | undefined>): boolean {
  return INQUIRY_PREFILL_KEYS.some((key) => {
    const value = searchParams[key];
    return Array.isArray(value) ? value.some(Boolean) : Boolean(value);
  });
}

type MetaInput = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string | null;
  noindex?: boolean;
  absoluteTitle?: boolean;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  keywords?: string[];
};

export function buildMetadata(input: MetaInput): Metadata {
  const canonical = absoluteUrl(input.path);
  const hasCustomImage = Boolean(input.image);
  const image = input.image ? absoluteUrl(input.image) : absoluteUrl("/opengraph-image");
  const imageAlt = input.imageAlt?.trim() || input.title;
  const desc = truncate(input.description, 300);
  return {
    title: input.absoluteTitle ? { absolute: input.title } : input.title,
    description: desc,
    keywords: input.keywords,
    alternates: {
      canonical,
      types: {
        "application/rss+xml": `${SITE_URL}/feed.xml`,
      },
    },
    robots: input.noindex
      ? { index: false, follow: false, nocache: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      title: input.title,
      description: desc,
      url: canonical,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: input.type ?? "website",
      images: [
        {
          url: image,
          width: 1200,
          height: hasCustomImage ? 675 : 630,
          alt: imageAlt,
        },
      ],
      ...(input.type === "article"
        ? {
            publishedTime: input.publishedTime ?? undefined,
            modifiedTime: input.modifiedTime ?? undefined,
          }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: truncate(input.description, 200),
      images: [image],
    },
  };
}

/** فقط اطلاعات تأییدشدهٔ کسب‌وکار؛ بدون ادعای ثبت، مجوز یا امتیاز */
export function organizationJsonLd(settings: PublicSettings) {
  const sameAs = [INSTAGRAM_URL, settings.officeMapUrl, settings.warehouseMapUrl].filter(Boolean) as string[];
  const contactPoints = [
    ...(settings.phone || settings.landline || settings.mobile
      ? [
          {
            "@type": "ContactPoint",
            telephone: settings.phone || settings.mobile || settings.landline,
            contactType: "sales",
            areaServed: "IR",
            availableLanguage: ["fa"],
          },
        ]
      : []),
    {
      "@type": "ContactPoint",
      telephone: SECONDARY_MOBILE,
      contactType: "sales",
      areaServed: "IR",
      availableLanguage: ["fa"],
    },
  ];

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#organization`,
    name: settings.brandName,
    alternateName: settings.brandLatin,
    url: SITE_URL,
    logo: settings.logoUrl ? absoluteUrl(settings.logoUrl) : absoluteUrl("/icon.png"),
    image: settings.logoUrl
      ? absoluteUrl(settings.logoUrl)
      : [absoluteUrl(PAGE_MEDIA.home.src)],
    description:
      settings.aboutShort ??
      "تأمین‌کنندهٔ پروفیل، قوطی، ورق فولادی، تیرآهن، میلگرد و لوله در تهران و سراسر ایران",
    telephone: settings.phone ?? settings.mobile ?? settings.landline ?? SECONDARY_MOBILE,
    email: settings.email ?? undefined,
    address: settings.officeAddress
      ? {
          "@type": "PostalAddress",
          streetAddress: settings.officeAddress,
          addressLocality: "تهران",
          addressCountry: "IR",
          postalCode: settings.officePostalCode ?? undefined,
        }
      : undefined,
    areaServed: settings.salesCoverage ?? "ایران",
    department: [
      {
        "@type": "Place",
        name: "انبار شماره ۱ آهن آگرین (شادآباد)",
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS,
          addressLocality: "تهران",
          addressCountry: "IR",
        },
      },
      {
        "@type": "Place",
        name: "انبار شماره ۲ آهن آگرین (شمس‌آباد)",
        address: {
          "@type": "PostalAddress",
          streetAddress: settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS,
          addressLocality: "تهران",
          addressCountry: "IR",
        },
      },
    ],
    contactPoint: contactPoints.length ? contactPoints : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    slogan: settings.slogan ?? undefined,
    knowsAbout: [
      "پروفیل صنعتی و ساختمانی",
      "قوطی پروفیل",
      "ورق سیاه ST37 و ST52",
      "ورق روغنی، گالوانیزه و رنگی",
      "ورق و پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶",
      "تیرآهن IPE و IPB",
      "میلگرد آجدار A2 و A3",
      "نبشی، ناودانی و لوله فولادی",
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `کاتالوگ محصولات ${settings.brandName}`,
      url: absoluteUrl("/products"),
    },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: SITE_NAME,
    inLanguage: "fa-IR",
    publisher: { "@id": `${SITE_URL}/#organization` },
    potentialAction: {
      "@type": "SearchAction",
      target: `${SITE_URL}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href),
    })),
  };
}

function imageObject(url: string, caption?: string | null) {
  return {
    "@type": "ImageObject",
    url: absoluteUrl(url),
    width: 1200,
    height: 675,
    ...(caption ? { caption } : {}),
  };
}

export function collectionPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string | null;
  items: { name: string; href: string }[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: truncate(input.description, 300),
    url: absoluteUrl(input.path),
    inLanguage: "fa-IR",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    ...(input.image ? { primaryImageOfPage: imageObject(input.image, input.imageAlt ?? input.name) } : {}),
    ...(input.items.length
      ? {
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: input.items.length,
            itemListElement: input.items.slice(0, 30).map((item, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: item.name,
              url: absoluteUrl(item.href),
            })),
          },
        }
      : {}),
  };
}

export function webApplicationJsonLd(input: {
  name: string;
  description: string;
  path: string;
  image?: string | null;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: input.name,
    description: truncate(input.description, 300),
    url: absoluteUrl(input.path),
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    inLanguage: "fa-IR",
    ...(input.image ? { image: absoluteUrl(input.image) } : {}),
    provider: { "@id": `${SITE_URL}/#organization` },
  };
}

export function aboutPageJsonLd(description: string, image?: string | null, imageAlt?: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: `دربارهٔ ${SITE_NAME}`,
    description: truncate(description, 300),
    url: absoluteUrl("/about"),
    inLanguage: "fa-IR",
    ...(image ? { primaryImageOfPage: imageObject(image, imageAlt ?? `دربارهٔ ${SITE_NAME}`) } : {}),
    mainEntity: { "@id": `${SITE_URL}/#organization` },
  };
}

export function contactPageJsonLd(description: string, image?: string | null, imageAlt?: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: `تماس با ${SITE_NAME}`,
    description: truncate(description, 300),
    url: absoluteUrl("/contact"),
    inLanguage: "fa-IR",
    ...(image ? { primaryImageOfPage: imageObject(image, imageAlt ?? `تماس با ${SITE_NAME}`) } : {}),
    mainEntity: { "@id": `${SITE_URL}/#organization` },
  };
}

export function webPageJsonLd(input: {
  name: string;
  description: string;
  path: string;
  image?: string | null;
  imageAlt?: string | null;
  type?: "WebPage" | "ItemPage";
}) {
  return {
    "@context": "https://schema.org",
    "@type": input.type ?? "WebPage",
    name: input.name,
    description: truncate(input.description, 300),
    url: absoluteUrl(input.path),
    inLanguage: "fa-IR",
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    ...(input.image ? { primaryImageOfPage: imageObject(input.image, input.imageAlt ?? input.name) } : {}),
  };
}

export function guideArticleJsonLd(input: {
  title: string;
  description: string;
  path: string;
  updatedAt: Date;
  /** آخرین تغییر واقعی محتوای زنده (مثلاً نرخ روز)؛ اگر تازه‌تر باشد dateModified می‌شود. */
  modifiedAt?: Date | null;
  image?: string | null;
  imageAlt?: string | null;
  cluster?: string | null;
}) {
  const modified =
    input.modifiedAt && input.modifiedAt.getTime() > input.updatedAt.getTime() ? input.modifiedAt : input.updatedAt;
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: truncate(input.description, 300),
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(input.path) },
    // Article بدون datePublished در نتایج غنی گوگل واجد شرایط نیست؛ آخرین به‌روزرسانی نزدیک‌ترین تاریخ قابل اتکاست.
    datePublished: input.updatedAt.toISOString(),
    dateModified: modified.toISOString(),
    ...(input.image ? { image: [imageObject(input.image, input.imageAlt ?? input.title)] } : {}),
    ...(input.cluster ? { articleSection: input.cluster } : {}),
    author: { "@id": `${SITE_URL}/#organization` },
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "fa-IR",
  };
}

type VariantOfferForSchema = {
  sku: string;
  priceAmount: number;
  priceExpiresAt?: Date | null;
  availability: "IN_STOCK" | "ORDER_ONLY" | "OUT_OF_STOCK" | "UNKNOWN";
  url: string;
};

type ProductForSchema = {
  name: string;
  slug: string;
  description: string;
  brand?: string | null;
  standard?: string | null;
  sku?: string;
  images: { url: string; alt: string }[];
  priceMode: "QUOTE" | "FIXED";
  priceAmount?: number | null;
  pricePublished: boolean;
  priceUpdatedAt?: Date | null;
  priceExpiresAt?: Date | null;
  currency: string;
  availability: "IN_STOCK" | "ORDER_ONLY" | "OUT_OF_STOCK" | "UNKNOWN";
  categoryName: string;
  categorySlug?: string | null;
  variantOffers?: VariantOfferForSchema[];
  updatedAt?: Date | null;
  specs?: { name: string; value: string }[];
};

function schemaAvailability(status: "IN_STOCK" | "ORDER_ONLY" | "OUT_OF_STOCK" | "UNKNOWN"): string {
  switch (status) {
    case "IN_STOCK":
      return "https://schema.org/InStock";
    case "OUT_OF_STOCK":
      return "https://schema.org/OutOfStock";
    case "ORDER_ONLY":
      return "https://schema.org/PreOrder";
    default:
      return "https://schema.org/LimitedAvailability";
  }
}

function formatTehranDate(date: Date | string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(date));
}

function toIsoPriceAmount(amount: number, currency: string): number {
  return currency === "RIAL" ? amount : Math.round(amount * 10);
}

/**
 * Product schema فقط برای محصول واقعی.
 * Offer تنها زمانی اضافه می‌شود که قیمت منتشرشدهٔ معتبر و منقضی‌نشده وجود داشته باشد.
 * Google برای Product حداقل یکی از offers/review/aggregateRating را الزامی می‌داند؛
 * پس اگر هیچ Offer معتبری وجود نداشت، null برمی‌گردد تا اسکیمای نامعتبر چاپ نشود.
 * برای سازگاری کامل با استاندارد ISO 4217 و نتایج غنی گوگل، قیمت تومانی با ضرب در ۱۰ به ریال (IRR) تبدیل می‌شود.
 */
export function productJsonLd(product: ProductForSchema): Record<string, unknown> | null {
  const isExpired =
    product.priceExpiresAt != null && Date.now() > new Date(product.priceExpiresAt).getTime();

  const hasSingleOffer =
    product.priceMode === "FIXED" &&
    product.pricePublished &&
    !isExpired &&
    typeof product.priceAmount === "number" &&
    product.priceAmount > 0;

  const validVariantOffers = (product.variantOffers ?? []).filter((v) => v.priceAmount > 0);
  const priceCurrency = "IRR";
  const productUrl = absoluteUrl(`/products/${product.slug}`);
  const itemCondition = "https://schema.org/NewCondition";

  const validFromDate = product.priceUpdatedAt ? formatTehranDate(product.priceUpdatedAt) : undefined;
  // Merchant listing: شرایط ارسال و مرجوعی برای هر Offer (مقادیر در merchant-policy.ts و نیازمند تأیید مالک).
  // آدرس Offer همیشه آدرس canonical محصول است تا گوگل نسخه‌های ?variant= را به‌عنوان صفحهٔ جایگزین کشف نکند.
  const merchantTerms = {
    shippingDetails: offerShippingDetails(priceCurrency),
    hasMerchantReturnPolicy: merchantReturnPolicy(),
  };

  let offersBlock: Record<string, unknown> | undefined;
  if (validVariantOffers.length > 1) {
    const prices = validVariantOffers.map((v) => toIsoPriceAmount(v.priceAmount, product.currency));
    offersBlock = {
      "@type": "AggregateOffer",
      offerCount: validVariantOffers.length,
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      priceCurrency,
      offers: validVariantOffers.slice(0, 15).map((v) => ({
        "@type": "Offer",
        sku: v.sku,
        url: productUrl,
        priceCurrency,
        price: toIsoPriceAmount(v.priceAmount, product.currency),
        ...(validFromDate ? { validFrom: validFromDate } : {}),
        priceValidUntil: v.priceExpiresAt ? formatTehranDate(v.priceExpiresAt) : undefined,
        availability: schemaAvailability(v.availability),
        itemCondition,
        seller: { "@id": `${SITE_URL}/#organization` },
        ...merchantTerms,
      })),
    };
  } else if (validVariantOffers.length === 1) {
    const v = validVariantOffers[0];
    offersBlock = {
      "@type": "Offer",
      sku: v.sku,
      url: productUrl,
      priceCurrency,
      price: toIsoPriceAmount(v.priceAmount, product.currency),
      ...(validFromDate ? { validFrom: validFromDate } : {}),
      priceValidUntil: v.priceExpiresAt ? formatTehranDate(v.priceExpiresAt) : undefined,
      availability: schemaAvailability(v.availability),
      itemCondition,
      seller: { "@id": `${SITE_URL}/#organization` },
      ...merchantTerms,
    };
  } else if (hasSingleOffer) {
    offersBlock = {
      "@type": "Offer",
      url: productUrl,
      priceCurrency,
      price: toIsoPriceAmount(product.priceAmount as number, product.currency),
      ...(validFromDate ? { validFrom: validFromDate } : {}),
      priceValidUntil: product.priceExpiresAt ? formatTehranDate(product.priceExpiresAt) : undefined,
      availability: schemaAvailability(product.availability),
      itemCondition,
      seller: { "@id": `${SITE_URL}/#organization` },
      ...merchantTerms,
    };
  }

  if (!offersBlock) return null;

  const properties: { "@type": "PropertyValue"; name: string; value: string }[] = [];
  if (product.standard) properties.push({ "@type": "PropertyValue", name: "استاندارد", value: product.standard });
  for (const spec of (product.specs ?? []).slice(0, 30)) {
    if (!spec.name || !spec.value) continue;
    if (properties.some((prop) => prop.name === spec.name)) continue;
    properties.push({ "@type": "PropertyValue", name: truncate(spec.name, 80), value: truncate(spec.value, 200) });
  }
  const lastModified = product.priceUpdatedAt ?? product.updatedAt ?? null;
  const productSku = product.sku?.trim() || `AG-${product.slug}`;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${productUrl}#product`,
    url: productUrl,
    name: product.name,
    description: truncate(product.description, 500),
    sku: productSku,
    // شناسهٔ کالای فروشنده؛ GTIN واقعی برای مقاطع فولادی وجود ندارد و ساخته نمی‌شود.
    mpn: productSku,
    // Google Product Category به‌صورت CategoryCode + نام گروه سایت به‌عنوان product type
    category: [
      {
        "@type": "CategoryCode",
        inCodeSet: GOOGLE_TAXONOMY_URL,
        codeValue: googleProductCategoryId(product.categorySlug, product.categoryName),
      },
      product.categoryName,
    ],
    brand: { "@type": "Brand", name: product.brand?.trim() || SITE_NAME },
    material: "فولاد",
    image: product.images.length
      ? product.images.map((img) => absoluteUrl(img.url))
      : [absoluteUrl("/opengraph-image")],
    additionalProperty: properties.length ? properties : undefined,
    ...(lastModified ? { dateModified: lastModified.toISOString() } : {}),
    offers: offersBlock,
  };
}

export function faqJsonLd(items: { question: string; answer: string }[]) {
  if (!items.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}

export function articleJsonLd(input: {
  title: string;
  description: string;
  slug: string;
  publishedAt: Date | null;
  updatedAt: Date;
  image?: string | null;
  authorName?: string | null;
  cluster?: string | null;
  tags?: string[];
  wordCount?: number;
  readMinutes?: number;
}) {
  const url = absoluteUrl(`/blog/${input.slug}`);
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: truncate(input.description, 300),
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    datePublished: (input.publishedAt ?? input.updatedAt).toISOString(),
    dateModified: input.updatedAt.toISOString(),
    image: [input.image ? absoluteUrl(input.image) : absoluteUrl("/opengraph-image")],
    author: { "@type": "Organization", name: input.authorName || SITE_NAME },
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "fa-IR",
    ...(input.cluster ? { articleSection: input.cluster } : {}),
    ...(input.tags && input.tags.length ? { keywords: input.tags.join(", ") } : {}),
    ...(input.wordCount && input.wordCount > 0 ? { wordCount: input.wordCount } : {}),
    ...(input.readMinutes && input.readMinutes > 0 ? { timeRequired: `PT${input.readMinutes}M` } : {}),
  };
}

export function productOfferLabel(product: {
  priceMode: "QUOTE" | "FIXED";
  pricePublished: boolean;
  priceAmount: unknown;
  priceUpdatedAt?: Date | null;
  priceExpiresAt?: Date | null;
  priceUnit?: string | null;
  currency: string;
  staleHours?: number;
}): { kind: "price" | "stale" | "quote"; label: string } {
  if (product.priceMode !== "FIXED" || !product.pricePublished || product.priceAmount == null) {
    return { kind: "quote", label: "جهت استعلام قیمت تماس بگیرید" };
  }
  if (product.priceExpiresAt && Date.now() > new Date(product.priceExpiresAt).getTime()) {
    return { kind: "quote", label: "جهت استعلام قیمت تماس بگیرید" };
  }
  const amount = Number(product.priceAmount.toString());
  const updated = product.priceUpdatedAt;
  const staleMs = (product.staleHours ?? 48) * 3600 * 1000;
  if (!updated || Date.now() - updated.getTime() > staleMs) {
    return {
      kind: "stale",
      label: `آخرین قیمت ثبت‌شده ${formatMoney(amount, product.currency)} — قیمت به‌روز نیست؛ استعلام بگیرید`,
    };
  }
  return { kind: "price", label: formatMoney(amount, product.currency) };
}
