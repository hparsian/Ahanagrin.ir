import type { Metadata } from "next";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";
import { OrderTrackingLookup } from "@/components/site/OrderTrackingLookup";
import { getCategories } from "@/lib/catalog";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { buildMetadata, breadcrumbJsonLd } from "@/lib/seo";
import { telHref } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { SocialLinks } from "@/components/site/SocialLinks";
import { JsonLd } from "@/components/ui/JsonLd";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "پیگیری سفارش و استعلام",
  description:
    "وضعیت استعلام یا سفارش خود را با کد پیگیری و شمارهٔ تماس ثبت کنید؛ واحد فروش آهن آگرین در ساعات کاری پاسخ می‌دهد.",
  path: "/order-inquiry",
  noindex: true,
});

export default async function OrderInquiryPage() {
  const [categories, settings] = await Promise.all([getCategories(), getSettings()]);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile;

  return (
    <>
      <PageHero
        eyebrow="پیگیری"
        title="پیگیری سفارش و استعلام"
        description="با وارد کردن کد پیگیری و شمارهٔ تماس ثبت‌شده وضعیت درخواست خود را آنلاین ببینید. اگر کد پیگیری را در دسترس ندارید، فرم بررسی مجدد همین صفحه را ثبت کنید."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "پیگیری سفارش", href: "/order-inquiry" },
        ]}
      />

      <div className="container-page grid gap-8 py-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <OrderTrackingLookup />
          <InquiryForm
            type="ORDER_INQUIRY"
            categories={categories.map((item) => ({ id: item.id, name: item.name }))}
            sourcePath="/order-inquiry"
            title="درخواست پیگیری و بررسی مجدد"
            description="اگر کد پیگیری را ندارید یا نیاز به پیگیری توسط کارشناس فروش دارید، فرم زیر را ثبت کنید."
          />
        </div>

        <aside className="lg:col-span-5">
          <div className="space-y-4">
            <div className="surface p-5">
              <h2 className="text-sm font-semibold text-ink-900">کد پیگیری کجاست؟</h2>
              <p className="mt-2 text-xs leading-7 text-steel-600">
                پس از ثبت استعلام یا پیش‌فاکتور، یک کد یکتا با قالب <span dir="ltr" className="font-mono">AG-XXXXXX</span>{" "}
                نمایش داده می‌شود. این کد را نگه دارید؛ برای هر پیگیری به آن نیاز دارید.
              </p>
            </div>

            <div className="rounded-2xl bg-ink-950 p-5 text-white">
              <p className="text-sm font-semibold">پیگیری تلفنی</p>
              {phone ? (
                <a href={telHref(phone)} dir="ltr" className="mt-2 block text-sm text-steel-200 tabular-nums hover:text-white">
                  {phone}
                </a>
              ) : (
                <p className="mt-2 text-xs text-steel-400">شمارهٔ تماس هنوز ثبت نشده است.</p>
              )}
              {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
                <a href={telHref(SECONDARY_MOBILE)} dir="ltr" className="mt-1 block text-xs text-steel-200 tabular-nums hover:text-white">
                  {SECONDARY_MOBILE}
                </a>
              ) : null}
              <div className="mt-3">
                <SocialLinks
                  whatsappHref={wa}
                  telegramHref={tg}
                  balePhone={settings.mobile ?? settings.whatsapp}
                  baleDisplay={settings.whatsapp ?? settings.mobile}
                  tone="dark"
                  size="md"
                />
              </div>
            </div>

            <div className="surface p-5 text-xs leading-7 text-steel-600">
              <p className="font-semibold text-ink-900">وضعیت‌های ممکن</p>
              <ul className="mt-2 space-y-1.5">
                <li>• جدید: درخواست ثبت شده و در صف بررسی است.</li>
                <li>• در حال بررسی: کارشناس در حال تأمین قیمت و موجودی است.</li>
                <li>• قیمت اعلام شده: پاسخ برای شما ارسال شده است.</li>
                <li>• بسته شده: درخواست نهایی یا منقضی شده است.</li>
              </ul>
              <ButtonLink href={PUBLIC_ROUTES.quote} variant="outline" size="sm" className="mt-3">
                ثبت استعلام جدید
              </ButtonLink>
            </div>
          </div>
        </aside>
      </div>

      <JsonLd
        data={breadcrumbJsonLd([
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "پیگیری سفارش", href: "/order-inquiry" },
        ])}
      />
    </>
  );
}
