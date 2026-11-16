import type { Metadata } from "next";
import type { PublicSettings } from "@/lib/settings";
import { SITE_LOCALE, SITE_NAME, SITE_URL } from "@/lib/constants";
import { formatMoney, truncate } from "@/lib/format";
import { encodePath } from "@/lib/slug";

export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//.test(path)) return encodePath(path);
  return encodePath(`${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`);
}

type MetaInput = {
  title: string;
  description: string;
  path: string;
  image?: string | null;
  noindex?: boolean;
  type?: "website" | "article";
  publishedTime?: string | null;
  modifiedTime?: string | null;
  keywords?: string[];
};

export function buildMetadata(input: MetaInput): Metadata {
  const canonical = absoluteUrl(input.path);
  const image = input.image ? absoluteUrl(input.image) : undefined;
  return {
    title: input.title,
    description: truncate(input.description, 300),
    keywords: input.keywords,
    alternates: { canonical },
    robots: input.noindex
      ? { index: false, follow: false, nocache: true }
      : { index: true, follow: true },
    openGraph: {
      title: input.title,
      description: truncate(input.description, 300),
      url: canonical,
      siteName: SITE_NAME,
      locale: SITE_LOCALE,
      type: input.type ?? "website",
      images: image ? [{ url: image, alt: input.title }] : undefined,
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
      images: image ? [image] : undefined,
    },
  };
}

/** فقط اطلاعات تأییدشدهٔ کسب‌وکار؛ بدون ادعای ثبت، مجوز یا امتیاز */
export function organizationJsonLd(settings: PublicSettings) {
  const sameAs = [settings.officeMapUrl, settings.warehouseMapUrl].filter(Boolean) as string[];
  const contactPoints =
    settings.phone || settings.landline || settings.mobile
      ? [
          {
            "@type": "ContactPoint",
            telephone: settings.phone || settings.mobile || settings.landline,
            contactType: "sales",
            areaServed: "IR",
            availableLanguage: ["fa"],
          },
        ]
      : [];

  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${SITE_URL}/#organization`,
    name: settings.brandName,
    alternateName: settings.brandLatin,
    url: SITE_URL,
    logo: settings.logoUrl ? absoluteUrl(settings.logoUrl) : undefined,
    image: settings.logoUrl ? absoluteUrl(settings.logoUrl) : undefined,
    description:
      settings.aboutShort ??
      "تأمین‌کنندهٔ پروفیل، قوطی، ورق فولادی، تیرآهن، میلگرد و لوله در تهران و سراسر ایران",
    ...(settings.logoUrl ? {} : {}),
    telephone: settings.phone ?? undefined,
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
    department: settings.warehouseAddress
      ? [
          {
            "@type": "Place",
            name: "انبار آهن آگرین",
            address: {
              "@type": "PostalAddress",
              streetAddress: settings.warehouseAddress,
              addressLocality: "تهران",
              addressCountry: "IR",
            },
          },
        ]
      : undefined,
    contactPoint: contactPoints.length ? contactPoints : undefined,
    sameAs: sameAs.length ? sameAs : undefined,
    slogan: settings.slogan ?? undefined,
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
  currency: string;
  availability: "IN_STOCK" | "ORDER_ONLY" | "OUT_OF_STOCK" | "UNKNOWN";
  categoryName: string;
};

/**
 * Product schema فقط برای محصول واقعی.
 * Offer تنها زمانی اضافه می‌شود که قیمت منتشرشدهٔ معتبر وجود داشته باشد.
 */
export function productJsonLd(product: ProductForSchema) {
  const hasOffer =
    product.priceMode === "FIXED" &&
    product.pricePublished &&
    typeof product.priceAmount === "number" &&
    product.priceAmount > 0;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: truncate(product.description, 500),
    sku: product.sku,
    category: product.categoryName,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    material: "فولاد",
    image: product.images.map((img) => absoluteUrl(img.url)),
    additionalProperty: product.standard
      ? [{ "@type": "PropertyValue", name: "استاندارد", value: product.standard }]
      : undefined,
    ...(hasOffer
      ? {
          offers: {
            "@type": "Offer",
            url: absoluteUrl(`/products/${product.slug}`),
            priceCurrency: product.currency === "RIAL" ? "IRR" : "IRT",
            price: product.priceAmount,
            priceValidUntil: undefined,
            availability:
              product.availability === "IN_STOCK"
                ? "https://schema.org/InStock"
                : "https://schema.org/PreOrder",
            seller: { "@id": `${SITE_URL}/#organization` },
          },
        }
      : {}),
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
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    description: input.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": absoluteUrl(`/blog/${input.slug}`) },
    datePublished: input.publishedAt?.toISOString() ?? undefined,
    dateModified: input.updatedAt.toISOString(),
    image: input.image ? [absoluteUrl(input.image)] : undefined,
    author: { "@type": "Organization", name: input.authorName || SITE_NAME },
    publisher: { "@id": `${SITE_URL}/#organization` },
    inLanguage: "fa-IR",
  };
}

export function productOfferLabel(product: {
  priceMode: "QUOTE" | "FIXED";
  pricePublished: boolean;
  priceAmount: unknown;
  priceUpdatedAt?: Date | null;
  priceUnit?: string | null;
  currency: string;
  staleHours?: number;
}): { kind: "price" | "stale" | "quote"; label: string } {
  if (product.priceMode !== "FIXED" || !product.pricePublished || product.priceAmount == null) {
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
