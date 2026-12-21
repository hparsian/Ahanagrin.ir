import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { WarehouseDispatchVisual } from "@/components/site/TechnicalVisualCard";
import { PAGE_MEDIA } from "@/lib/category-media";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { buildMetadata, webPageJsonLd } from "@/lib/seo";
import {
  PUBLIC_ROUTES,
  SECONDARY_MOBILE,
  WAREHOUSE_1_ADDRESS,
  WAREHOUSE_1_LABEL,
  WAREHOUSE_2_ADDRESS,
  WAREHOUSE_2_LABEL,
} from "@/lib/constants";
import { telHref } from "@/lib/format";
import { ButtonLink } from "@/components/ui/Button";
import { JsonLd } from "@/components/ui/JsonLd";
import { SocialLinks } from "@/components/site/SocialLinks";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "انبار شادآباد و شمس‌آباد | ارسال بار",
  description:
    "نشانی و شرایط بارگیری دو انبار آهن آگرین در بازار آهن شادآباد (اخوان یارلو) و شمس‌آباد (بلوار نخلستان، گلشید سه) همراه با ارسال به سراسر ایران.",
  path: "/warehouse",
  image: PAGE_MEDIA.warehouse.src,
  imageAlt: PAGE_MEDIA.warehouse.alt,
  keywords: [
    "انبار پروفیل شادآباد",
    "انبار ورق فولادی شمس آباد",
    "بارگیری قوطی پروفیل تهران",
    "ارسال ورق سیاه و گالوانیزه",
  ],
});

export default async function WarehousePage() {
  const settings = await getSettings();
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile ?? settings.landline;

  return (
    <>
      <PageHero
        eyebrow="لجستیک"
        title="انبارها، بارگیری و ارسال بار"
        description="بارگیری و تحویل سفارش‌های آهن آگرین از دو انبار فعال در بازار آهن شادآباد (اخوان یارلو) و شمس‌آباد (بلوار نخلستان، گلشید سه) برای تهران و سراسر ایران هماهنگ می‌شود."
        variant="dark"
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "انبار و حمل‌ونقل", href: "/warehouse" },
        ]}
        aside={
          <div className="rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs text-steel-200">
            <p className="text-2xs text-steel-400">پوشش ارسال</p>
            <p className="mt-1 font-medium text-white">{settings.salesCoverage ?? "تهران و سراسر ایران"}</p>
          </div>
        }
      />

      <div className="container-page grid gap-10 py-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <section aria-labelledby="warehouse-address">
            <h2 id="warehouse-address" className="text-xl">
              موقعیت انبارها
            </h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="surface p-5">
                <p className="text-2xs font-semibold text-steel-500">{WAREHOUSE_1_LABEL}</p>
                <p className="mt-2 text-sm font-medium leading-7 text-ink-950">
                  {settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}
                </p>
                {settings.warehouseMapUrl ? (
                  <a
                    href={settings.warehouseMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex rounded-lg border border-steel-300 px-3 py-1.5 text-xs font-medium text-ink-800 hover:border-ink-700"
                  >
                    مشاهدهٔ مسیر انبار روی نقشه
                  </a>
                ) : null}
              </div>
              <div className="surface p-5">
                <p className="text-2xs font-semibold text-steel-500">{WAREHOUSE_2_LABEL}</p>
                <p className="mt-2 text-sm font-medium leading-7 text-ink-950">
                  {settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}
                </p>
              </div>
            </div>
            {settings.warehouseNote ? (
              <p className="mt-3 rounded-xl border border-steel-200 bg-steel-50/60 p-4 text-xs leading-6 text-steel-600">
                {settings.warehouseNote}
              </p>
            ) : null}
          </section>

          <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="logistics-process">
            <h2 id="logistics-process" className="text-xl">
              فرآیند بارگیری و ارسال
            </h2>
            <div className="mt-5 space-y-4">
              {[
                {
                  title: "۱. تأیید مشخصات و مقدار",
                  body: "پیش از بارگیری، ابعاد، ضخامت، طول شاخه‌ها، مقدار و واحد سفارش تأیید می‌شود تا بار متناسب با نیاز پروژه آماده شود.",
                },
                {
                  title: "۲. هماهنگی روش حمل",
                  body: "انتخاب خودرو و روش بارگیری به وزن بار، طول مقاطع و مقصد بستگی دارد. برای شهرستان‌ها معمولاً حمل جاده‌ای با باربری هماهنگ می‌شود.",
                },
                {
                  title: "۳. صدور اسناد و بارنامه",
                  body: "پس از نهایی‌شدن سفارش، اسناد مربوط به بار و مشخصات آن صادر و برای مشتری ارسال می‌شود.",
                },
                {
                  title: "۴. تحویل در مقصد",
                  body: "زمان تحویل به مسافت و شرایط جاده وابسته است؛ زمان تقریبی پیش از بارگیری اعلام می‌شود.",
                },
              ].map((step) => (
                <div key={step.title} className="rounded-xl border border-steel-200 p-4">
                  <h3 className="text-sm font-semibold text-ink-950">{step.title}</h3>
                  <p className="mt-1.5 text-xs leading-7 text-steel-600">{step.body}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 rounded-xl bg-amber-50 p-4 text-xs leading-6 text-amber-800">
              زمان و هزینهٔ حمل، پیش از ارسال به‌صورت شفاف اعلام می‌شود. هیچ زمان تحویلی بدون هماهنگی قطعی تلقی
              نمی‌شود.
            </p>
          </section>

          <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="pickup">
            <h2 id="pickup" className="text-xl">
              تحویل حضوری و بازدید
            </h2>
            <p className="mt-3 text-sm leading-8 text-steel-700">
              مشتریان تهران می‌توانند پس از هماهنگی، برای بازدید یا تحویل حضوری به انبار مراجعه کنند. پیش از مراجعه،
              موجودی و مشخصات سفارش را تلفنی یا از طریق استعلام تأیید کنید تا زمان مراجعه بدون معطلی سپری شود.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <ButtonLink href={PUBLIC_ROUTES.quote}>هماهنگی استعلام و تحویل</ButtonLink>
              <SocialLinks
                whatsappHref={wa}
                telegramHref={tg}
                tone="light"
                size="md"
              />
            </div>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="sticky top-24 space-y-4">
            <div className="overflow-hidden rounded-2xl border border-[#343B36] bg-[#111412] text-[#F0F0E9]">
              <figure>
                <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#141917]">
                  {PAGE_MEDIA.warehouse.src ? (
                    <Image
                      src={PAGE_MEDIA.warehouse.src}
                      alt={PAGE_MEDIA.warehouse.alt}
                      fill
                      priority
                      sizes="(min-width: 1024px) 40vw, 100vw"
                      referrerPolicy="no-referrer"
                      className="object-cover object-center"
                    />
                  ) : (
                    <WarehouseDispatchVisual />
                  )}
                </div>
                <figcaption className="border-b border-white/10 bg-[#181E1B] px-5 py-2.5 text-2xs leading-5 text-[#CFD2C8]">
                  {PAGE_MEDIA.warehouse.caption}
                </figcaption>
              </figure>
              <div className="p-5">
                <p className="text-2xs font-semibold text-[#eec888]">انبارهای فعال</p>
                <div className="mt-2 space-y-1.5 text-sm font-semibold">
                  <p>۱. {settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}</p>
                  <p className="text-xs font-medium text-steel-200">
                    ۲. {settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}
                  </p>
                </div>
                <ul className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs text-steel-300">
                  <li>• بارگیری مقاطع طولی و ورق با جرثقیل سقفی</li>
                  <li>• هماهنگی حمل جاده‌ای به تهران و شهرستان</li>
                  <li>• امکان بازدید و تحویل حضوری با هماهنگی قبلی</li>
                </ul>
              </div>
            </div>

            <div className="surface p-5">
              <h2 className="text-sm font-semibold text-ink-900">دفتر مرکزی و هماهنگی بارگیری</h2>
              <p className="mt-2 text-xs leading-7 text-steel-600">
                {settings.officeAddress ?? "نشانی دفتر در پنل مدیریت ثبت نشده است."}
              </p>
              {settings.officeHours ? (
                <p className="mt-2 text-xs text-steel-500">ساعات کاری: {settings.officeHours}</p>
              ) : null}
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-medium text-ink-900 tabular-nums" dir="ltr">
                {phone ? (
                  <a href={telHref(phone)} className="hover:text-ember-700">
                    {phone}
                  </a>
                ) : null}
                {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
                  <a href={telHref(SECONDARY_MOBILE)} className="hover:text-ember-700">
                    {SECONDARY_MOBILE}
                  </a>
                ) : null}
              </div>
              <Link href={PUBLIC_ROUTES.contact} className="mt-3 inline-block text-xs font-medium text-ember-700 hover:underline">
                اطلاعات تماس کامل
              </Link>
            </div>
          </div>
        </aside>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/warehouse")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        id="warehouse-webpage-schema"
        data={webPageJsonLd({
          name: "انبارهای شادآباد و شمس‌آباد و ارسال بار آهن آگرین",
          description:
            "نشانی و شرایط بارگیری دو انبار آهن آگرین در بازار آهن شادآباد (اخوان یارلو) و شمس‌آباد (بلوار نخلستان، گلشید سه) همراه با ارسال به سراسر ایران.",
          path: "/warehouse",
          image: PAGE_MEDIA.warehouse.src,
          imageAlt: PAGE_MEDIA.warehouse.alt,
        })}
      />
    </>
  );
}
