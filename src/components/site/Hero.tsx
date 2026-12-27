import Link from "next/link";
import { ArrowDownLeft, ArrowLeft, Layers3, SquareDashed } from "lucide-react";
import type { PublicSettings } from "@/lib/settings";
import type { HomeContent } from "@/lib/home";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { formatNumber, telHref } from "@/lib/format";
import { HomeProductBanner } from "./HomeProductBanner";
import { SocialLinks } from "./SocialLinks";
import { PhoneIcon } from "@/components/ui/SocialIcons";

export function Hero({
  settings,
  content,
  whatsappHref,
  telegramHref,
  categoryCount = 0,
  productCount = 0,
}: {
  settings: PublicSettings;
  content: HomeContent["hero"];
  whatsappHref: string | null;
  telegramHref?: string | null;
  categoryCount?: number;
  productCount?: number;
}) {
  const phone = settings.phone ?? settings.mobile;

  return (
    <section
      className="relative border-b border-[#DADDE0] bg-[#F7F7F6] text-[#1E2228]"
      aria-labelledby="hero-title"
    >
      <div className="container-page pb-4 pt-3 sm:pb-5 sm:pt-6 lg:pt-8">
        <div className="grid overflow-hidden rounded-2xl border border-[#1E2228] bg-[#0F1114] shadow-[0_24px_60px_-38px_#0f1114b3] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          {/* ستون متنی و اقدام‌های اصلی هیرو */}
          <div className="relative flex min-w-0 flex-col justify-between bg-[radial-gradient(ellipse_at_top_right,rgba(242,107,29,0.16),transparent_62%)] p-5 text-white sm:p-8 lg:p-9 xl:p-11">
            <div>
              <div className="flex items-center gap-2.5 text-[0.72rem] font-bold text-[#FF9F66] sm:text-xs">
                <span className="h-px w-6 shrink-0 bg-[#FF9F66]" aria-hidden="true" />
                {content.eyebrow}
              </div>
              <h1
                id="hero-title"
                className="mt-3 text-[clamp(1.5rem,3.6vw,2.85rem)] font-extrabold leading-[1.35] text-white sm:mt-4 [text-wrap:balance]"
              >
                {content.title}
                <span className="mt-1.5 block text-[0.62em] font-bold leading-relaxed text-[#DADDE0]">
                  {content.highlight}
                </span>
              </h1>
              <p className="mt-3 max-w-[48ch] text-xs leading-[1.95] text-[#C5CAD0] sm:mt-4 sm:text-sm sm:leading-7">
                {content.subtitle}
              </p>

              <nav
                aria-label="گروه‌های تخصصی آهن آگرین"
                className="mt-5 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:mt-7 sm:gap-3"
              >
                <Link
                  href="/قیمت-پروفیل"
                  className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg bg-[#F26B1D] px-3 py-2.5 text-xs font-extrabold text-[#15181C] shadow-[0_8px_24px_-10px_rgba(242,107,29,0.8)] transition-colors hover:bg-[#FF8A3D] sm:px-4 sm:py-3 sm:text-sm"
                >
                  <SquareDashed aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="truncate">قیمت پروفیل و قوطی</span>
                  <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 xl:block" />
                </Link>
                <Link
                  href="/قیمت-ورق-فولادی"
                  className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-[#7C848F] bg-white/[0.04] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#B9BFC6] hover:bg-white/10 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Layers3 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#FF9F66]" />
                  <span className="truncate">قیمت ورق فولادی</span>
                  <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 xl:block" />
                </Link>
              </nav>

              <Link
                href={PUBLIC_ROUTES.quote}
                className="mt-2 inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold text-[#E4E6E8] underline-offset-4 transition-colors hover:text-[#FF9F66] hover:underline sm:mt-3 sm:text-sm"
              >
                {content.primaryCta}
                <ArrowDownLeft aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            {/* آمار واقعی کاتالوگ و انبارهای فعال */}
            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 text-white sm:mt-8">
              <div className="min-w-0">
                <dt className="text-[0.68rem] text-[#B9BFC6] sm:text-2xs">گروه فعال</dt>
                <dd className="mt-0.5 text-sm font-extrabold tabular-nums sm:text-lg">
                  {categoryCount > 0 ? formatNumber(categoryCount) : "۱۵"}
                </dd>
              </div>
              <div className="min-w-0 border-s border-white/15 ps-3">
                <dt className="text-[0.68rem] text-[#B9BFC6] sm:text-2xs">اقلام کاتالوگ</dt>
                <dd className="mt-0.5 text-sm font-extrabold tabular-nums sm:text-lg">
                  {productCount > 0 ? formatNumber(productCount) : "۳۰+"}
                </dd>
              </div>
              <div className="min-w-0 border-s border-white/15 ps-3">
                <dt className="text-[0.68rem] text-[#B9BFC6] sm:text-2xs">انبار تهران</dt>
                <dd className="mt-0.5 text-sm font-extrabold text-[#FF9F66] tabular-nums sm:text-lg">۲ انبار</dd>
              </div>
            </dl>
          </div>

          {/* گالری ۵ تصویری انبار و مقاطع */}
          <HomeProductBanner />
        </div>

        {/* میز فروش مستقیم و شبکه‌های ارتباطی */}
        <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-[#DADDE0] bg-white px-3.5 py-2.5 text-xs sm:mt-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {phone ? (
              <a
                href={telHref(phone)}
                className="inline-flex min-h-[36px] items-center gap-2 text-[#15181C] transition-colors hover:text-[#C2410C]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#CDD1D6] bg-[#F7F7F6] text-[#1E2228]">
                  <PhoneIcon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[#525A65]">واحد فروش:</span>
                <span dir="ltr" className="font-bold tabular-nums">
                  {phone}
                </span>
              </a>
            ) : (
              <span className="text-[#525A65]">ثبت آنلاین استعلام با کد رهگیری فوری</span>
            )}
            {settings.mobile && settings.mobile !== phone ? (
              <a
                href={telHref(settings.mobile)}
                className="font-medium text-[#2E333A] tabular-nums transition-colors hover:text-[#1E2228]"
                dir="ltr"
              >
                {settings.mobile}
              </a>
            ) : null}
            {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
              <a
                href={telHref(SECONDARY_MOBILE)}
                className="font-medium text-[#2E333A] tabular-nums transition-colors hover:text-[#1E2228]"
                dir="ltr"
              >
                {SECONDARY_MOBILE}
              </a>
            ) : null}
          </div>

          <SocialLinks
            whatsappHref={whatsappHref}
            telegramHref={telegramHref ?? null}
            tone="light"
            size="sm"
          />
        </div>
      </div>

      {/* میان‌برهای سریع — تابلوی قیمت فقط یک‌بار در بخش «تابلوی قیمت روز» صفحهٔ اصلی نمایش داده می‌شود */}
      <nav className="container-page pb-8" aria-label="میان‌برهای سریع">
        <div className="overflow-hidden rounded-xl border border-[#DADDE0] bg-white text-[#1E2228]">
          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#E4E6E8] bg-[#F7F7F6]">
            <Link
              href={PUBLIC_ROUTES.products}
              className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-semibold text-[#353B43] transition-colors hover:bg-[#EDEEEF] hover:text-[#C2410C] sm:px-3 sm:text-2xs"
            >
              {categoryCount ? `کاتالوگ (${formatNumber(categoryCount)} گروه)` : "کاتالوگ محصولات"}
            </Link>
            <Link
              href={PUBLIC_ROUTES.calculator}
              className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-semibold text-[#353B43] transition-colors hover:bg-[#EDEEEF] hover:text-[#C2410C] sm:px-3 sm:text-2xs"
            >
              محاسبه‌گر وزن
            </Link>
            <Link
              href={PUBLIC_ROUTES.orderInquiry}
              className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-semibold text-[#353B43] transition-colors hover:bg-[#EDEEEF] hover:text-[#C2410C] sm:px-3 sm:text-2xs"
            >
              پیگیری استعلام
            </Link>
          </div>
        </div>
      </nav>
    </section>
  );
}
