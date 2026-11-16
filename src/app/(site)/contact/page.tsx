import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { InquiryForm } from "@/components/site/InquiryForm";
import { getCategories } from "@/lib/catalog";
import { getSettings, whatsappLink } from "@/lib/settings";
import { breadcrumbJsonLd, buildMetadata, contactPageJsonLd } from "@/lib/seo";
import { PUBLIC_ROUTES, CONTACT_METHOD_LABEL } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "تماس با آهن آگرین | دفتر فروش تهران، صادقیه",
  description:
    "راه‌های تماس با واحد فروش آهن آگرین: تلفن، واتس‌اپ و فرم پیام. نشانی دفتر فروش: تهران، صادقیه، بلوار فردوس شرق، ساختمان شماره ۶۸، طبقه ۵، واحد ۲۱.",
  path: "/contact",
});

export default async function ContactPage() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const wa = whatsappLink(settings);
  const phone = settings.phone ?? settings.mobile;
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
        description="برای استعلام قیمت، شرایط تحویل یا مشاورهٔ انتخاب مقطع، از راه‌های زیر با ما در ارتباط باشید. پاسخ‌گویی در ساعات کاری دفتر فروش انجام می‌شود."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "تماس با ما", href: "/contact" },
        ]}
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
                  <p className="text-2xs text-steel-400">تلفن فروش</p>
                  <p className="mt-1 font-semibold text-ink-950" dir="ltr">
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

            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="surface flex items-center justify-between gap-3 p-5 transition-colors hover:border-ember-300"
              >
                <div>
                  <p className="text-2xs text-steel-400">واتس‌اپ</p>
                  <p className="mt-1 font-semibold text-ink-950">گفت‌وگوی مستقیم با واحد فروش</p>
                </div>
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-2xs text-emerald-700">واتس‌اپ</span>
              </a>
            ) : null}

            {settings.landline ? (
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

            <div className="surface p-5">
              <p className="text-2xs text-steel-400">دفتر فروش</p>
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
              {(Object.keys(CONTACT_METHOD_LABEL) as (keyof typeof CONTACT_METHOD_LABEL)[]).map((key) => (
                <li key={key}>• {CONTACT_METHOD_LABEL[key]}</li>
              ))}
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
      <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
      <JsonLd
        data={contactPageJsonLd(
          "راه‌های تماس با واحد فروش آهن آگرین: تلفن، واتس‌اپ و فرم پیام. نشانی دفتر فروش در تهران صادقیه.",
        )}
      />
    </>
  );
}
