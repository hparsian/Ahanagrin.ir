import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getCategories } from "@/lib/catalog";
import { PAGE_MEDIA } from "@/lib/category-media";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { buildMetadata, contactPageJsonLd } from "@/lib/seo";
import {
  PUBLIC_ROUTES,
  CONTACT_METHOD_LABEL,
  INSTAGRAM_HANDLE,
  INSTAGRAM_URL,
  SECONDARY_MOBILE,
  WAREHOUSE_1_ADDRESS,
  WAREHOUSE_1_LABEL,
  WAREHOUSE_2_ADDRESS,
  WAREHOUSE_2_LABEL,
} from "@/lib/constants";
import { telHref } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";
import { SocialLinks } from "@/components/site/SocialLinks";
import { BaleIcon, InstagramIcon, TelegramIcon, WhatsAppIcon } from "@/components/ui/SocialIcons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "تماس با واحد فروش | دفتر مرکزی تهران صادقیه",
  description:
    "راه‌های تماس با واحد فروش آهن آگرین: تلفن، واتس‌اپ و فرم پیام. دفتر مرکزی در تهران صادقیه و انبارهای شادآباد (اخوان یارلو) و شمس‌آباد.",
  path: "/contact",
  image: PAGE_MEDIA.contact.src,
  imageAlt: PAGE_MEDIA.contact.alt,
  keywords: [
    "استعلام قیمت پروفیل و ورق",
    "شماره تماس فروش آهن آگرین",
    "خرید پروفیل شادآباد تهران",
    "فروش ورق فولادی شمس آباد",
  ],
});

export default async function ContactPage() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile;
  const messengerPhone = settings.mobile ?? settings.whatsapp;
  const categoryOptions = categories.map((category) => ({ id: category.id, name: category.name }));
  const breadcrumbs = [
    { name: "صفحهٔ اصلی", href: "/" },
    { name: "تماس با ما", href: "/contact" },
  ];

  return (
    <>
      <PageHero
        eyebrow="ارتباط با ما"
        title="تماس با واحد فروش آهن آگرین"
        description="برای استعلام قیمت، شرایط تحویل یا مشاورهٔ انتخاب مقطع، از راه‌های زیر با ما در ارتباط باشید. پاسخ‌گویی در ساعات کاری دفتر مرکزی انجام می‌شود."
        breadcrumbs={breadcrumbs}
      />

      <div className="container-page grid gap-8 py-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="space-y-3">
            {phone ? (
              <a
                href={telHref(phone)}
                className="surface flex items-center justify-between gap-3 p-5 transition-colors hover:border-ember-300"
              >
                <div>
                  <p className="text-2xs text-steel-400">تلفن دفتر مرکزی</p>
                  <p className="mt-1 font-semibold text-ink-950 tabular-nums" dir="ltr">
                    {phone}
                  </p>
                </div>
                <span className="rounded-lg bg-ember-50 px-2.5 py-1 text-2xs text-ember-700">تماس</span>
              </a>
            ) : (
              <div className="surface p-5 text-xs leading-6 text-steel-500">
                شمارهٔ تماس هنوز در پنل مدیریت ثبت نشده است. از فرم همین صفحه پیام بگذارید.
              </div>
            )}

            {settings.mobile && settings.mobile !== phone ? (
              <a
                href={telHref(settings.mobile)}
                className="surface flex items-center justify-between gap-3 p-5 transition-colors hover:border-ember-300"
              >
                <div>
                  <p className="text-2xs text-steel-400">تلفن همراه فروش</p>
                  <p className="mt-1 font-semibold text-ink-950 tabular-nums" dir="ltr">
                    {settings.mobile}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-steel-50 px-2.5 py-1.5" aria-hidden="true">
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
                  <TelegramIcon className="h-4 w-4 text-[#229ED9]" />
                  <BaleIcon className="h-4 w-4 text-[#00BFA5]" />
                </span>
              </a>
            ) : null}

            {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
              <a
                href={telHref(SECONDARY_MOBILE)}
                className="surface flex items-center justify-between gap-3 p-5 transition-colors hover:border-ember-300"
              >
                <div>
                  <p className="text-2xs text-steel-400">خط مستقیم فروش و مشاوره</p>
                  <p className="mt-1 font-semibold text-ink-950 tabular-nums" dir="ltr">
                    {SECONDARY_MOBILE}
                  </p>
                </div>
                <span className="rounded-lg bg-ember-50 px-2.5 py-1 text-2xs text-ember-700">تماس</span>
              </a>
            ) : null}

            {wa || tg || messengerPhone ? (
              <div className="surface flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <p className="text-2xs text-steel-400">پیام‌رسان‌ها و شبکه‌های اجتماعی</p>
                  <p className="mt-1 font-semibold text-ink-950">گفت‌وگوی مستقیم با واحد فروش</p>
                  {messengerPhone ? (
                    <a
                      href={telHref(messengerPhone)}
                      className="mt-0.5 inline-block text-2xs text-steel-500 tabular-nums hover:text-ink-900"
                      dir="ltr"
                    >
                      {settings.whatsapp ?? messengerPhone}
                    </a>
                  ) : null}
                </div>
                <SocialLinks
                  whatsappHref={wa}
                  telegramHref={tg}
                  balePhone={messengerPhone}
                  baleDisplay={settings.whatsapp ?? messengerPhone}
                  tone="light"
                  size="lg"
                />
              </div>
            ) : null}

            {settings.landline && settings.landline !== phone ? (
              <div className="surface p-5">
                <p className="text-2xs text-steel-400">تلفن ثابت دفتر</p>
                <p className="mt-1 text-sm font-medium text-ink-950" dir="ltr">
                  {settings.landline}
                </p>
              </div>
            ) : null}

            {settings.email ? (
              <a href={`mailto:${settings.email}`} className="surface block p-5 transition-colors hover:border-ember-300">
                <p className="text-2xs text-steel-400">ایمیل</p>
                <p className="mt-1 text-sm font-medium text-ink-950" dir="ltr">
                  {settings.email}
                </p>
              </a>
            ) : null}

            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="surface flex items-center justify-between gap-3 p-5 transition-colors hover:border-[#E4405F]/50"
            >
              <div>
                <p className="text-2xs text-steel-400">اینستاگرام رسمی</p>
                <p className="mt-1 text-sm font-medium text-ink-950" dir="ltr">
                  {INSTAGRAM_HANDLE}
                </p>
              </div>
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-[#E4405F]/10 text-[#E4405F]">
                <InstagramIcon className="h-4 w-4" />
              </span>
            </a>

            <div className="surface p-5">
              <p className="text-2xs text-steel-400">دفتر مرکزی</p>
              <p className="mt-2 text-sm leading-7 text-ink-900">
                {settings.officeAddress ?? "نشانی دفتر هنوز ثبت نشده است."}
              </p>
              {settings.officePostalCode ? (
                <p className="mt-1 text-xs text-steel-500">کد پستی: {settings.officePostalCode}</p>
              ) : null}
              {settings.officeHours ? (
                <p className="mt-2 text-xs text-steel-500">ساعات کاری: {settings.officeHours}</p>
              ) : null}
              {settings.officeMapUrl ? (
                <a
                  href={settings.officeMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs font-medium text-ember-700 hover:underline"
                >
                  مسیریابی روی نقشه
                </a>
              ) : null}
            </div>

            <div className="surface p-5">
              <p className="text-2xs text-steel-400">انبارها</p>
              <div className="mt-2 space-y-2.5 text-sm leading-7 text-ink-900">
                <div>
                  <span className="block text-2xs text-steel-500">{WAREHOUSE_1_LABEL}</span>
                  <p>{settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}</p>
                </div>
                <div className="border-t border-steel-100 pt-2">
                  <span className="block text-2xs text-steel-500">{WAREHOUSE_2_LABEL}</span>
                  <p>{settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}</p>
                </div>
              </div>
              <Link href={PUBLIC_ROUTES.warehouse} className="mt-3 inline-block text-xs font-medium text-ember-700 hover:underline">
                اطلاعات انبارها و بارگیری
              </Link>
            </div>

            {settings.managerName ? (
              <div className="surface p-5">
                <p className="text-2xs text-steel-400">مدیریت فروش</p>
                <p className="mt-1 text-sm font-medium text-ink-900">{settings.managerName}</p>
              </div>
            ) : null}
          </div>

          <div className="mt-4 rounded-2xl border border-steel-200 bg-white p-5">
            <h2 className="text-sm font-semibold text-ink-900">روش‌های ارتباطی</h2>
            <ul className="mt-3 space-y-1.5 text-xs text-steel-600">
              {(Object.keys(CONTACT_METHOD_LABEL) as (keyof typeof CONTACT_METHOD_LABEL)[]).map((key) =>
                key === "WHATSAPP" ? (
                  <li key={key} className="flex items-center gap-2">
                    <span>•</span>
                    <span>پیام‌رسان‌ها (واتس‌اپ، تلگرام، بله)</span>
                    <span className="inline-flex items-center gap-1.5" aria-hidden="true">
                      <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                      <TelegramIcon className="h-3.5 w-3.5 text-[#229ED9]" />
                      <BaleIcon className="h-3.5 w-3.5 text-[#00BFA5]" />
                    </span>
                  </li>
                ) : (
                  <li key={key}>• {CONTACT_METHOD_LABEL[key]}</li>
                ),
              )}
            </ul>
            <p className="mt-3 text-2xs leading-6 text-steel-500">
              برای پیگیری سفارش، کد استعلام خود را آماده داشته باشید.{" "}
              <Link href={PUBLIC_ROUTES.orderInquiry} className="link-underline">
                صفحهٔ پیگیری سفارش
              </Link>
            </p>
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm
            type="CONTACT"
            categories={categoryOptions}
            sourcePath="/contact"
            title="ارسال پیام به واحد فروش"
            description="اگر سؤال فنی، درخواست قیمت یا پیشنهاد همکاری دارید، فرم زیر را پر کنید. برای استعلام دقیق‌تر، مشخصات مقطع و مقدار را ذکر کنید."
          />
        </div>
      </div>
      <JsonLd
        data={contactPageJsonLd(
          "راه‌های تماس با واحد فروش آهن آگرین، دفتر مرکزی تهران صادقیه و دو انبار شادآباد (اخوان یارلو) و شمس‌آباد (بلوار نخلستان، گلشید سه).",
          PAGE_MEDIA.contact.src,
          PAGE_MEDIA.contact.alt,
        )}
      />
    </>
  );
}
