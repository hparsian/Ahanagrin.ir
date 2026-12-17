import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getCategories, getProductBySlug } from "@/lib/catalog";
import { PAGE_MEDIA } from "@/lib/category-media";
import { buildMetadata, hasInquiryPrefill, webPageJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const base = buildMetadata({
    title: "درخواست پیش‌فاکتور آهن آلات",
    description:
      "برای دریافت پیش‌فاکتور رسمی محصولات فولادی، مشخصات کامل سفارش و اطلاعات خریدار را ثبت کنید. پیش‌فاکتور پس از بررسی موجودی و قیمت صادر می‌شود.",
    path: "/pre-invoice",
    image: PAGE_MEDIA.preInvoice.src,
    imageAlt: PAGE_MEDIA.preInvoice.alt,
  });
  // نسخهٔ پیش‌پر‌شده با پارامتر (؟product=، ؟variant= و …) محتوای یکتایی ندارد؛
  // canonical به /pre-invoice اشاره می‌کند و noindex صریح از ثبت شدنش به‌عنوان صفحهٔ
  // تکراری و مصرف بودجهٔ خزش جلوگیری می‌کند. لینک‌های داخل صفحه همچنان دنبال می‌شوند.
  return hasInquiryPrefill(params) ? { ...base, robots: { index: false, follow: true } } : base;
}

export default async function PreInvoicePage({
  searchParams,
}: {
  searchParams: Promise<{
    product?: string;
    variant?: string;
    productName?: string;
    specs?: string;
    qty?: string;
    unit?: string;
  }>;
}) {
  const params = await searchParams;
  const [categories, product] = await Promise.all([
    getCategories(),
    params.product ? getProductBySlug(params.product) : Promise.resolve(null),
  ]);
  const variant =
    product && params.variant
      ? product.variants.find((v) => v.sku === params.variant || v.id === params.variant) ?? null
      : product?.variants.find((v) => v.isDefault) ?? null;

  const customProductName = params.productName?.trim().slice(0, 180) || undefined;
  const customSpecs = params.specs?.trim().slice(0, 500) || undefined;
  const parsedQty = params.qty ? Number(params.qty) : NaN;
  const customQty = Number.isInteger(parsedQty) && parsedQty > 0 && parsedQty <= 1_000_000 ? parsedQty : undefined;
  const customUnit = params.unit?.trim().slice(0, 30) || undefined;

  const defaultSpecsText =
    customSpecs ??
    (variant
      ? [variant.displayTitle, variant.dimensions, variant.standard ? `استاندارد ${variant.standard}` : null]
          .filter(Boolean)
          .join(" — ")
      : product
        ? [product.dimensions, product.standard ? `استاندارد ${product.standard}` : null].filter(Boolean).join(" — ")
        : undefined);

  return (
    <>
      <PageHero
        eyebrow="پیش‌فاکتور"
        title="درخواست پیش‌فاکتور"
        description="پیش‌فاکتور پس از بررسی موجودی، تأیید قیمت و مشخصات سفارش صادر می‌شود. ثبت این فرم به معنی صدور پیش‌فاکتور یا تعهد فروش نیست."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "پیش‌فاکتور", href: "/pre-invoice" },
        ]}
      />

      <div className="container-page grid gap-8 py-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <InquiryForm
            type="PRE_INVOICE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={product?.category.id}
            defaultProductId={product?.id}
            defaultProductName={product?.name ?? customProductName}
            defaultVariantId={variant?.id}
            defaultVariantTitle={variant?.displayTitle}
            defaultSpecsText={defaultSpecsText}
            defaultQuantity={customQty}
            defaultUnit={customUnit ?? variant?.unitOfSale ?? product?.unitOfSale}
            sourcePath={`/pre-invoice${params.product ? `?product=${params.product}` : ""}`}
            title="اطلاعات پیش‌فاکتور"
            description="برای صدور پیش‌فاکتور، نام حقوقی خریدار، کد اقتصادی یا شناسهٔ ملی (در صورت نیاز) و مشخصات کامل کالا را در بخش توضیحات ثبت کنید."
          />
        </div>

        <aside className="lg:col-span-5">
          <div className="space-y-4">
            <div className="surface p-5">
              <h2 className="text-sm font-semibold text-ink-900">فرآیند صدور پیش‌فاکتور</h2>
              <ol className="mt-3 space-y-3 text-xs leading-6 text-steel-600">
                <li>۱. ثبت درخواست با مشخصات کامل کالا و خریدار.</li>
                <li>۲. بررسی موجودی و تأیید قیمت توسط واحد فروش.</li>
                <li>۳. اعلام شرایط پرداخت و زمان تحویل.</li>
                <li>۴. صدور پیش‌فاکتور پس از تأیید نهایی.</li>
              </ol>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-2xs leading-7 text-amber-900">
              <p className="font-semibold">نکتهٔ مهم</p>
              <p className="mt-1">
                پیش‌فاکتور سند قطعی فروش نیست و تا زمان تأیید و پرداخت، قیمت و موجودی می‌تواند تغییر کند. اعتبار
                پیش‌فاکتور در متن همان سند اعلام می‌شود.
              </p>
            </div>

            <div className="surface p-5 text-xs leading-6 text-steel-600">
              <p className="font-semibold text-ink-900">پیوست لیست سفارش</p>
              <p className="mt-2">
                اگر لیست اقلام را در فایل اکسل یا PDF دارید، می‌توانید فایل را در فرم پیوست کنید (فقط PDF یا تصویر،
                حداکثر ۵ مگابایت).
              </p>
              <Link href={PUBLIC_ROUTES.calculator} className="mt-3 inline-block text-ember-700 hover:underline">
                برآورد وزن اقلام با محاسبه‌گر
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/pre-invoice")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        id="preinvoice-webpage-schema"
        data={webPageJsonLd({
          name: "درخواست پیش‌فاکتور آهن آلات",
          description:
            "برای دریافت پیش‌فاکتور رسمی محصولات فولادی، مشخصات کامل سفارش و اطلاعات خریدار را ثبت کنید. پیش‌فاکتور پس از بررسی موجودی و قیمت صادر می‌شود.",
          path: "/pre-invoice",
          image: PAGE_MEDIA.preInvoice.src,
          imageAlt: PAGE_MEDIA.preInvoice.alt,
        })}
      />
    </>
  );
}
