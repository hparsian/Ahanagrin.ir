import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getCategories, getProductBySlug } from "@/lib/catalog";
import { PAGE_MEDIA } from "@/lib/category-media";
import { getSettings } from "@/lib/settings";
import { buildMetadata, hasInquiryPrefill, webPageJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { formatJalali, telHref } from "@/lib/format";
import { telegramLink, whatsappLink } from "@/lib/settings";
import { JsonLd } from "@/components/ui/JsonLd";
import { SocialLinks } from "@/components/site/SocialLinks";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const base = buildMetadata({
    title: "استعلام قیمت آهن | مشخصات و مقدار هر قلم",
    description:
      "برای استعلام قیمت ورق و پروفیل، ابعاد، تعداد، واحد خرید و مقصد را ردیفی ثبت کنید و نیاز به بسته‌بندی تفکیکی را توضیح دهید.",
    path: "/quote",
    image: PAGE_MEDIA.quote.src,
    imageAlt: PAGE_MEDIA.quote.alt,
  });
  // نسخهٔ پیش‌پر‌شده با پارامتر (؟product=، ؟variant= و …) محتوای یکتایی ندارد؛
  // canonical به /quote اشاره می‌کند و noindex صریح از ثبت شدنش به‌عنوان صفحهٔ تکراری
  // و مصرف بودجهٔ خزش جلوگیری می‌کند. لینک‌های داخل صفحه همچنان دنبال می‌شوند.
  return hasInquiryPrefill(params) ? { ...base, robots: { index: false, follow: true } } : base;
}

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{
    product?: string;
    category?: string;
    variant?: string;
    productName?: string;
    specs?: string;
    qty?: string;
    unit?: string;
    fromCart?: string;
  }>;
}) {
  const params = await searchParams;
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const product = params.product ? await getProductBySlug(params.product) : null;
  const variant =
    product && params.variant
      ? product.variants.find((v) => v.sku === params.variant || v.id === params.variant) ?? null
      : product?.variants.find((v) => v.isDefault) ?? null;
  const category = params.category ? categories.find((item) => item.slug === params.category) : null;
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile;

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
        eyebrow="استعلام"
        title="درخواست استعلام قیمت"
        description="قیمت آهن آلات به تاریخ استعلام، مقدار، کارخانه و مقصد تحویل وابسته است. فرم زیر را تکمیل کنید تا واحد فروش قیمت و شرایط تأمین را برای همان سفارش اعلام کند."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "استعلام قیمت", href: "/quote" },
        ]}
      />

      <div className="container-page grid gap-8 py-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <InquiryForm
            type="QUOTE"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            defaultCategoryId={category?.id ?? product?.category.id}
            defaultProductId={product?.id}
            defaultProductName={product?.name ?? customProductName}
            defaultVariantId={variant?.id}
            defaultVariantTitle={variant?.displayTitle}
            defaultSpecsText={defaultSpecsText}
            defaultQuantity={customQty}
            defaultUnit={customUnit ?? variant?.unitOfSale ?? product?.unitOfSale}
            autoImportCart={params.fromCart === "1"}
            sourcePath={`/quote${params.product ? `?product=${params.product}` : ""}`}
          />
          {product ? (
            <p className="mt-3 rounded-xl border border-steel-200 bg-white p-4 text-xs text-steel-600">
              محصول انتخاب‌شده: <strong className="font-medium text-ink-900">{product.name}</strong>
              {variant ? ` (${variant.displayTitle})` : ""} —{" "}
              <Link href={`/products/${product.slug}`} className="link-underline">
                مشاهدهٔ مشخصات
              </Link>
            </p>
          ) : null}
        </div>

        <aside className="lg:col-span-5">
          <div className="space-y-4">
            <div className="surface p-5">
              <h2 className="text-sm font-semibold text-ink-900">چه اطلاعاتی کمک می‌کند؟</h2>
              <ul className="mt-3 space-y-2 text-xs leading-6 text-steel-600">
                <li>• نوع مقطع (قوطی، ورق، تیرآهن، میلگرد و …)</li>
                <li>• ابعاد، ضخامت و طول شاخه</li>
                <li>• مقدار و واحد سفارش (شاخه، کیلوگرم، تن، برگ)</li>
                <li>• استاندارد یا کارخانهٔ مورد نظر</li>
                <li>• شهر و مقصد تحویل</li>
                <li>• زمان مورد نیاز تحویل</li>
              </ul>
            </div>

            <div className="rounded-md border border-white/10 border-t-2 border-t-[#F26B1D] bg-[#15181C] p-5 text-white">
              <p className="text-sm font-semibold">ارتباط مستقیم</p>
              {phone ? (
                <a href={telHref(phone)} dir="ltr" className="mt-2 block text-sm text-steel-200 tabular-nums hover:text-white">
                  {phone}
                </a>
              ) : (
                <p className="mt-2 text-xs leading-6 text-steel-400">
                  شمارهٔ تماس در پنل مدیریت ثبت نشده است؛ از فرم استعلام استفاده کنید.
                </p>
              )}
              {SECONDARY_MOBILE !== phone ? (
                <a
                  href={telHref(SECONDARY_MOBILE)}
                  dir="ltr"
                  className="mt-1 block text-xs text-steel-200 tabular-nums hover:text-white"
                >
                  {SECONDARY_MOBILE}
                </a>
              ) : null}
              {(() => {
                const messengerDisplay = settings.whatsapp ?? settings.mobile;
                if (!messengerDisplay || messengerDisplay === phone || messengerDisplay === SECONDARY_MOBILE) {
                  return null;
                }
                return (
                  <a
                    href={telHref(messengerDisplay)}
                    dir="ltr"
                    className="mt-1 inline-block text-xs text-steel-200 tabular-nums hover:text-white"
                  >
                    {messengerDisplay}
                  </a>
                );
              })()}
              <div className="mt-3">
                <SocialLinks
                  whatsappHref={wa}
                  telegramHref={tg}
                  tone="dark"
                  size="md"
                />
              </div>
              <p className="mt-4 border-t border-white/10 pt-3 text-2xs leading-6 text-steel-400">
                پاسخ‌گویی در ساعات کاری دفتر مرکزی انجام می‌شود. هر درخواست با کد پیگیری یکتا ثبت می‌شود.
              </p>
            </div>

            <div className="note p-4 text-2xs leading-6">
              این فرم، درخواست قیمت است؛ نه سفارش تأییدشده. تا زمانی که واحد فروش قیمت و موجودی را تأیید نکند،
              هیچ تعهدی برای تأمین کالا ایجاد نمی‌شود. تاریخ امروز: {formatJalali(new Date())}
            </div>

            <div className="surface p-5 text-xs leading-6 text-steel-600">
              <p className="font-semibold text-ink-900">درخواست پیش‌فاکتور دارید؟</p>
              <p className="mt-2">
                اگر برای واحد حسابداری یا مناقصه به پیش‌فاکتور نیاز دارید، از{" "}
                <Link href={PUBLIC_ROUTES.preInvoice} className="link-underline">
                  فرم درخواست پیش‌فاکتور
                </Link>{" "}
                استفاده کنید.
              </p>
            </div>
          </div>
        </aside>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/quote")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        id="quote-webpage-schema"
        data={webPageJsonLd({
          name: "درخواست استعلام قیمت آهن آلات",
          description:
            "فرم استعلام قیمت آهن آگرین: مشخصات مقطع، ضخامت، مقدار و مقصد تحویل را ثبت کنید تا قیمت و شرایط تأمین برای همان سفارش اعلام شود.",
          path: "/quote",
          image: PAGE_MEDIA.quote.src,
          imageAlt: PAGE_MEDIA.quote.alt,
        })}
      />
    </>
  );
}
