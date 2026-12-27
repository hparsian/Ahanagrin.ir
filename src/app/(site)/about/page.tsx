import { EditorialGuide } from "@/components/site/EditorialGuide";
import { getStaticEditorial } from "@/lib/editorial-static";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/site/PageHero";
import { AboutSupplyVisual } from "@/components/site/TechnicalVisualCard";
import { getCategories } from "@/lib/catalog";
import { PAGE_MEDIA } from "@/lib/category-media";
import { getSettings, telegramLink, whatsappLink } from "@/lib/settings";
import { aboutPageJsonLd, buildMetadata } from "@/lib/seo";
import {
  PUBLIC_ROUTES,
  SECONDARY_MOBILE,
  WAREHOUSE_1_ADDRESS,
  WAREHOUSE_1_LABEL,
  WAREHOUSE_2_ADDRESS,
  WAREHOUSE_2_LABEL,
} from "@/lib/constants";
import { ButtonLink } from "@/components/ui/Button";
import { telHref } from "@/lib/format";
import { Icon } from "@/components/ui/Icons";
import { SocialLinks } from "@/components/site/SocialLinks";
import { JsonLd } from "@/components/ui/JsonLd";

export const dynamic = "force-dynamic";

export const metadata: Metadata = buildMetadata({
  title: "دربارهٔ ما | تأمین‌کنندهٔ پروفیل و ورق فولادی",
  description:
    "آشنایی با آهن آگرین: تأمین پروفیل، قوطی و ورق فولادی با دفتر مرکزی در تهران صادقیه و انبارهای شادآباد (اخوان یارلو) و شمس‌آباد (گلشید سه).",
  path: "/about",
  image: PAGE_MEDIA.about.src,
  imageAlt: PAGE_MEDIA.about.alt,
  keywords: [
    "تامین کننده پروفیل و قوطی",
    "فروش ورق فولادی تهران",
    "انبار آهن شادآباد",
    "انبار آهن شمس آباد",
    "تامین ورق سیاه روغنی گالوانیزه",
  ],
});

export default async function AboutPage() {
  const [settings, categories] = await Promise.all([getSettings(), getCategories()]);
  const wa = whatsappLink(settings);
  const tg = telegramLink(settings);
  const phone = settings.phone ?? settings.mobile ?? settings.landline;

  return (
    <>
      <PageHero
        eyebrow="دربارهٔ ما"
        title="آهن آگرین؛ تأمین فولاد با اطلاعات دقیق، نه وعده‌های بزرگ"
        description="ما فروشندهٔ پروفیل، قوطی، ورق و سایر مقاطع فولادی هستیم و کارمان را بر پایهٔ مشخصات فنی روشن، قیمت‌گذاری بر اساس استعلام و پاسخ‌گویی قابل پیگیری بنا کرده‌ایم."
        breadcrumbs={[
          { name: "صفحهٔ اصلی", href: "/" },
          { name: "دربارهٔ ما", href: "/about" },
        ]}
      />

      <div className="container-page grid gap-12 py-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <figure className="mb-8 overflow-hidden rounded-2xl border border-[#CDD1D6] bg-[#1A1D22] shadow-card">
            <div className="relative aspect-[16/9] w-full overflow-hidden">
              {PAGE_MEDIA.about.src ? (
                <Image
                  src={PAGE_MEDIA.about.src}
                  alt={PAGE_MEDIA.about.alt}
                  fill
                  priority
                  sizes="(min-width: 1024px) 58vw, 100vw"
                  referrerPolicy="no-referrer"
                  className="object-cover object-center"
                />
              ) : (
                <AboutSupplyVisual />
              )}
            </div>
            <figcaption className="border-t border-[#CDD1D6] bg-white px-4 py-2.5 text-2xs leading-6 text-[#474E58]">
              {PAGE_MEDIA.about.caption}
            </figcaption>
          </figure>

          <section aria-labelledby="who-we-are">
            <h2 id="who-we-are" className="text-xl sm:text-2xl">
              چه کاری انجام می‌دهیم
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-8 text-steel-700">
              <p>
                آهن آگرین در حوزهٔ تأمین مقاطع فولادی فعالیت می‌کند؛ با تمرکز بر پروفیل صنعتی و ساختمانی، قوطی
                پروفیل و ورق‌های فولادی (سیاه، روغنی، گالوانیزه و رنگی). در کنار این گروه‌ها، تیرآهن، میلگرد، نبشی،
                ناودانی و لولهٔ فولادی نیز برای مشتریان تأمین می‌شود.
              </p>
              <p>
                مشتریان ما پیمانکاران ساختمانی، تولیدکنندگان صنعتی، بنکداران و توزیع‌کنندگان و همچنین خریداران
                فردی هستند. تفاوت نیاز این گروه‌ها در مقدار، مشخصات مقطع و شرایط تحویل است؛ به همین دلیل هر
                درخواست به‌صورت جداگانه بررسی می‌شود و قیمت بر مبنای همان سفارش اعلام می‌گردد.
              </p>
              <p>
                دفتر مرکزی ما در تهران، صادقیه، بلوار فردوس شرق است و دو انبار ما در بازار آهن شادآباد (اخوان یارلو)
                و شمس‌آباد (بلوار نخلستان، گلشید سه) قرار دارند. این ساختار، مسیر هماهنگی بازدید، تحویل حضوری و
                بارگیری را برای مشتریان تهران و شهرستان کوتاه می‌کند.
              </p>
            </div>
          </section>

          <section className="mt-10 border-t border-steel-200 pt-8" aria-labelledby="how-we-work">
            <h2 id="how-we-work" className="text-xl">
              شیوهٔ کار ما
            </h2>
            <ol className="mt-5 space-y-5">
              {[
                {
                  title: "دریافت مشخصات",
                  body: "نوع مقطع، ابعاد، ضخامت، طول، مقدار و مقصد تحویل را از شما می‌گیریم. اگر مشخصات فنی را نمی‌دانید، گزینه‌های رایج را با هم مرور می‌کنیم.",
                },
                {
                  title: "استعلام و تأیید قیمت",
                  body: "قیمت آهن آلات روزانه تغییر می‌کند؛ به همین دلیل قیمت را برای همان درخواست و همان تاریخ استعلام می‌کنیم و جزئیات آن (واحد، منبع و زمان) را ثبت می‌کنیم.",
                },
                {
                  title: "هماهنگی تأمین و حمل",
                  body: "پس از تأیید سفارش، تأمین کالا و روش ارسال بر اساس مقصد، وزن بار و زمان مورد نیاز هماهنگ می‌شود.",
                },
                {
                  title: "تحویل و پیگیری",
                  body: "هر درخواست با یک کد پیگیری یکتا ثبت می‌شود تا وضعیت بررسی و پاسخ قابل ارجاع باشد.",
                },
              ].map((step, index) => (
                <li key={step.title} className="flex gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink-950 text-xs font-semibold text-white">
                    {new Intl.NumberFormat("fa-IR").format(index + 1)}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-ink-950">{step.title}</h3>
                    <p className="mt-1 text-xs leading-7 text-steel-600">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-10 rounded-2xl border border-steel-200 bg-white p-5" aria-labelledby="honesty">
            <h2 id="honesty" className="text-base">
              چه چیزهایی را ادعا نمی‌کنیم
            </h2>
            <ul className="mt-3 space-y-2 text-xs leading-6 text-steel-600">
              <li>• عدد قیمت یا موجودی قطعی را بدون استعلام اعلام نمی‌کنیم.</li>
              <li>• گواهی، مجوز یا رتبهٔ صنعتی‌ای که در اختیار نداریم نمایش نمی‌دهیم.</li>
              <li>• نظر مشتری یا آمار ساختگی منتشر نمی‌کنیم.</li>
              <li>• نام تأمین‌کننده یا نمایندگی برندی را بدون توافق رسمی اعلام نمی‌کنیم.</li>
            </ul>
          </section>
        </div>

        <aside className="lg:col-span-5">
          <div className="surface p-5">
            <h2 className="text-base">گروه‌های محصول</h2>
            <ul className="mt-3 space-y-2">
              {categories.map((category) => (
                <li key={category.id} className="flex items-center justify-between border-b border-steel-100 pb-2 text-xs last:border-0">
                  <Link href={`/products/category/${category.slug}`} className="text-steel-700 hover:text-ember-700">
                    {category.name}
                  </Link>
                  <span className="text-2xs text-steel-500 tabular-nums">{new Intl.NumberFormat("fa-IR").format(category.productCount)} محصول</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-4 rounded-md border border-white/10 border-t-2 border-t-[#F26B1D] bg-[#15181C] p-5 text-white">
            <div className="flex items-center gap-2 text-ember-400">
              <Icon name="warehouse" className="h-4 w-4" />
              <span className="text-2xs">دفتر و انبار</span>
            </div>
            {settings.officeAddress ? (
              <p className="mt-3 text-xs leading-7 text-steel-300">
                <span className="block text-2xs text-steel-500">دفتر مرکزی</span>
                {settings.officeAddress}
              </p>
            ) : null}
            <p className="mt-3 text-xs leading-7 text-steel-300">
              <span className="block text-2xs text-steel-500">{WAREHOUSE_1_LABEL}</span>
              {settings.warehouseAddress ?? WAREHOUSE_1_ADDRESS}
            </p>
            <p className="mt-2.5 text-xs leading-7 text-steel-300">
              <span className="block text-2xs text-steel-500">{WAREHOUSE_2_LABEL}</span>
              {settings.warehouse2Address ?? WAREHOUSE_2_ADDRESS}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {phone ? (
                <a href={telHref(phone)} dir="ltr" className="inline-block rounded-lg border border-white/20 px-3 py-2 text-xs tabular-nums">
                  {phone}
                </a>
              ) : null}
              {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
                <a href={telHref(SECONDARY_MOBILE)} dir="ltr" className="inline-block rounded-lg border border-white/20 px-3 py-2 text-xs tabular-nums">
                  {SECONDARY_MOBILE}
                </a>
              ) : null}
            </div>
            {settings.email ? (
              <a href={`mailto:${settings.email}`} dir="ltr" className="mt-2 block text-xs text-steel-300 hover:text-white">
                {settings.email}
              </a>
            ) : null}
            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <ButtonLink href={PUBLIC_ROUTES.quote} size="sm">
                استعلام قیمت
              </ButtonLink>
              <SocialLinks
                whatsappHref={wa}
                telegramHref={tg}
                tone="dark"
                size="sm"
              />
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-steel-200 bg-white p-5 text-xs leading-7 text-steel-600">
            <p className="font-semibold text-ink-900">اطلاعات تماس رسمی</p>
            <p className="mt-2">
              مکاتبات، پیش‌فاکتورها و هماهنگی بارگیری تنها از طریق شماره‌ها و نشانی‌های درج‌شده در همین وب‌سایت،{" "}
              <Link href={PUBLIC_ROUTES.contact} className="font-medium text-[#C2410C] hover:underline">
                صفحهٔ تماس با ما
              </Link>{" "}
              و{" "}
              <Link href={PUBLIC_ROUTES.warehouse} className="font-medium text-[#C2410C] hover:underline">
                صفحهٔ انبارها
              </Link>{" "}
              معتبر است.
            </p>
          </div>
        </aside>
      </div>

      <div className="container-page">
        <EditorialGuide guide={getStaticEditorial("/about")} headingId="page-editorial-guide" />
      </div>

      <JsonLd
        data={aboutPageJsonLd(
          "آهن آگرین تأمین‌کنندهٔ پروفیل صنعتی و ساختمانی، قوطی پروفیل و ورق‌های فولادی با دفتر مرکزی در تهران صادقیه و دو انبار در بازار آهن شادآباد (اخوان یارلو) و شمس‌آباد (بلوار نخلستان، گلشید سه).",
          PAGE_MEDIA.about.src,
          PAGE_MEDIA.about.alt,
        )}
      />
    </>
  );
}
