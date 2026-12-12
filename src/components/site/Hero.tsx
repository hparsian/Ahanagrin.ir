import Image from "next/image";
import Link from "next/link";
import type { PublicSettings } from "@/lib/settings";
import type { HomeContent } from "@/lib/home";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { PAGE_MEDIA } from "@/lib/category-media";
import { formatNumber, telHref } from "@/lib/format";
import { SocialLinks } from "./SocialLinks";
import { ArrowIcon, CheckIcon } from "@/components/ui/Icons";
import { PhoneIcon } from "@/components/ui/SocialIcons";

export function Hero({
  settings,
  content,
  whatsappHref,
  telegramHref,
  categoryCount = 0,
  productCount = 0,
  publishedPriceCount = 0,
}: {
  settings: PublicSettings;
  content: HomeContent["hero"];
  whatsappHref: string | null;
  telegramHref?: string | null;
  categoryCount?: number;
  productCount?: number;
  publishedPriceCount?: number;
}) {
  const phone = settings.phone ?? settings.mobile;

  return (
    <section className="relative overflow-hidden border-b border-[#343B36] bg-[#111412] text-[#F0F0E9]" aria-labelledby="hero-title">
      <div className="blueprint absolute inset-0 opacity-75" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -end-20 -top-24 h-96 w-96 rounded-full bg-[#24382F]/70 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-[#9BBE72]/50 to-transparent"
        aria-hidden="true"
      />

      <div className="container-page relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:py-20">
        {/* ستون راست (محتوای ادیتوریال و فراخوان خرید) */}
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 text-xs font-semibold tracking-wide text-[#9BBE72]">
            <span className="inline-block h-[2px] w-6 bg-[#9BBE72]" aria-hidden="true" />
            {content.eyebrow}
          </p>

          <h1
            id="hero-title"
            className="mt-5 text-[1.9rem] leading-[1.24] text-[#F0F0E9] sm:text-[2.65rem] lg:text-[3.1rem] lg:leading-[1.18]"
          >
            {content.title}
            <span className="mt-1.5 block text-[#9BBE72]">{content.highlight}</span>
          </h1>

          <p className="mt-5 max-w-xl text-[0.94rem] leading-8 text-[#CFD2C8]">{content.subtitle}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              href={PUBLIC_ROUTES.quote}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#9BBE72] px-6 py-3.5 text-sm font-bold text-[#111412] shadow-sm transition-colors hover:bg-[#8AB05F]"
            >
              {content.primaryCta}
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href={PUBLIC_ROUTES.prices}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#343B36] bg-[#24382F]/80 px-5 py-3.5 text-sm font-medium text-[#F0F0E9] transition-colors hover:border-[#9BBE72] hover:bg-[#24382F]"
            >
              مشاهدهٔ تابلوی قیمت روز
            </Link>
            <Link
              href={PUBLIC_ROUTES.products}
              className="inline-flex items-center gap-1.5 px-3 py-3 text-xs font-medium text-[#858B87] underline decoration-[#343B36] underline-offset-4 transition-colors hover:text-[#F0F0E9]"
            >
              مرور کاتالوگ محصولات
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#CFD2C8]">
            {[
              "قیمت‌گذاری شفاف بر اساس تاریخ و حجم سفارش",
              "تأمین خرد و عمده از انبار شادآباد",
              "ارسال به تهران و سراسر ایران",
            ].map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <CheckIcon className="h-3.5 w-3.5 text-[#9BBE72]" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#343B36] pt-6 text-xs">
            <div className="flex flex-wrap items-center gap-4">
              {phone ? (
                <a href={telHref(phone)} className="inline-flex items-center gap-2 text-[#F0F0E9] hover:text-[#9BBE72]">
                  <PhoneIcon className="h-3.5 w-3.5 text-[#9BBE72]" />
                  <span className="text-[#858B87]">دفتر مرکزی:</span>
                  <span dir="ltr" className="font-semibold tabular-nums">
                    {phone}
                  </span>
                </a>
              ) : (
                <span className="text-[#858B87]">ثبت آنلاین استعلام با صدور کد پیگیری فوری</span>
              )}
              {settings.mobile && settings.mobile !== phone ? (
                <a
                  href={telHref(settings.mobile)}
                  className="text-[#CFD2C8] tabular-nums transition-colors hover:text-[#9BBE72]"
                  dir="ltr"
                >
                  {settings.mobile}
                </a>
              ) : null}
              {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
                <a
                  href={telHref(SECONDARY_MOBILE)}
                  className="text-[#CFD2C8] tabular-nums transition-colors hover:text-[#9BBE72]"
                  dir="ltr"
                >
                  {SECONDARY_MOBILE}
                </a>
              ) : null}
            </div>
            <SocialLinks
              whatsappHref={whatsappHref}
              telegramHref={telegramHref ?? null}
              balePhone={settings.mobile ?? settings.whatsapp}
              baleDisplay={settings.whatsapp ?? settings.mobile}
              tone="dark"
              size="sm"
            />
          </div>
        </div>

        {/* ستون چپ (عکاسی استودیویی انبار فولاد + خلاصه فنی واقعی کاتالوگ) */}
        <div className="lg:col-span-5">
          <div className="overflow-hidden rounded-md border border-[#343B36] bg-[#181E1B] shadow-lift">
            <div className="relative aspect-[16/11] w-full overflow-hidden">
              <Image
                src={PAGE_MEDIA.home.src}
                alt={PAGE_MEDIA.home.alt}
                fill
                priority
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#111412] via-[#111412]/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-2">
                <div>
                  <p className="text-[0.68rem] font-medium tracking-wider text-[#9BBE72]">SHADABAD STEEL DEPOT</p>
                  <p className="mt-0.5 text-sm font-semibold text-[#F0F0E9]">
                    تأمین مستقیم پروفیل، ورق و مقاطع سازه‌ای
                  </p>
                </div>
                <span className="shrink-0 font-mono text-[0.68rem] text-[#F0F0E9]/90" dir="ltr">
                  ST37 · ST52
                </span>
              </div>
            </div>

            <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#343B36] border-t border-[#343B36] bg-[#181E1B] text-center">
              <div className="px-3 py-3.5">
                <p className="text-2xs text-[#858B87]">گروه‌های فعال</p>
                <p className="mt-1 text-sm font-bold text-[#F0F0E9] tabular-nums">
                  {categoryCount ? `${formatNumber(categoryCount)} گروه` : "فولاد ساختمانی"}
                </p>
              </div>
              <div className="px-3 py-3.5">
                <p className="text-2xs text-[#858B87]">اقلام کاتالوگ</p>
                <p className="mt-1 text-sm font-bold text-[#F0F0E9] tabular-nums">
                  {productCount ? `${formatNumber(productCount)} محصول` : "مشخصات کامل"}
                </p>
              </div>
              <div className="px-3 py-3.5">
                <p className="text-2xs text-[#858B87]">وضعیت قیمت</p>
                <p className="mt-1 text-xs font-semibold text-[#9BBE72] tabular-nums">
                  {publishedPriceCount > 0
                    ? `${formatNumber(publishedPriceCount)} نرخ روز`
                    : "استعلامی روزانه"}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#343B36] bg-[#24382F]/45 px-4 py-3 text-2xs">
              <Link href={PUBLIC_ROUTES.products} className="font-medium text-[#9BBE72] hover:underline">
                بررسی کامل کاتالوگ ←
              </Link>
              <Link href={PUBLIC_ROUTES.calculator} className="text-[#F0F0E9]/85 hover:text-[#9BBE72]">
                محاسبه‌گر وزن مقاطع
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-[#343B36] bg-[#171B18]">
        <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-2 py-3 text-2xs text-[#858B87]">
          <span className="text-[#F0F0E9]/85">پروفیل صنعتی و ساختمانی</span>
          <span className="text-[#9BBE72]" aria-hidden="true">·</span>
          <span className="text-[#F0F0E9]/85">ورق سیاه، روغنی، گالوانیزه و رنگی</span>
          <span className="text-[#9BBE72]" aria-hidden="true">·</span>
          <span className="text-[#F0F0E9]/85">تیرآهن، میلگرد، نبشی و ناودانی</span>
          <span className="text-[#9BBE72]" aria-hidden="true">·</span>
          <span className="text-[#F0F0E9]/85">لولهٔ فولادی</span>
        </div>
      </div>
    </section>
  );
}
