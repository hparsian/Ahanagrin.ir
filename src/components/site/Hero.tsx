import Link from "next/link";
import { Calculator, BookOpen, ClipboardList, ArrowDownLeft, ArrowLeft, Layers3, SquareDashed } from "lucide-react";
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
      className="relative border-b border-[#DADDE0] bg-white text-[#1E2228]"
      aria-labelledby="hero-title"
    >
      <div className="foundry">
        <div className="container-page foundry-grid">
          <div className="foundry-copy min-w-0 text-white">
            <div>
              <div className="flex items-center gap-2.5 text-[0.72rem] font-bold text-[#FF9F66] sm:text-xs">
                <span className="h-px w-6 shrink-0 bg-[#FF9F66]" aria-hidden="true" />
                {content.eyebrow}
              </div>
              <h1
                id="hero-title"
                className="mt-3 text-[clamp(1.75rem,4vw,3.5rem)] font-extrabold leading-[1.35] text-white sm:mt-4 [text-wrap:balance]"
              >
                {content.title}
                <span className="mt-1.5 block text-[0.58em] font-bold leading-relaxed text-[#FF984F]">
                  {content.highlight}
                </span>
              </h1>
              <p className="mt-3 max-w-[55ch] text-sm leading-[1.95] text-[#C5CAD0] sm:mt-4 sm:text-base sm:leading-8">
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
                  <span className="text-start">قیمت پروفیل و قوطی</span>
                  <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 xl:block" />
                </Link>
                <Link
                  href="/قیمت-ورق-فولادی"
                  className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-[#7C848F] bg-white/[0.04] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#B9BFC6] hover:bg-white/10 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Layers3 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#FF9F66]" />
                  <span className="text-start">قیمت ورق فولادی</span>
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
            <dl className="catalog-totals">
              <div className="min-w-0">
                <dt className="text-[0.68rem] text-[#B9BFC6] sm:text-2xs">گروه فعال</dt>
                <dd className="mt-0.5 text-sm font-extrabold tabular-nums sm:text-lg">
                  {formatNumber(categoryCount)}
                </dd>
              </div>
              <div className="min-w-0 border-s border-white/15 ps-3">
                <dt className="text-[0.68rem] text-[#B9BFC6] sm:text-2xs">اقلام کاتالوگ</dt>
                <dd className="mt-0.5 text-sm font-extrabold tabular-nums sm:text-lg">
                  {formatNumber(productCount)}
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
      </div>
      <div className="container-page">
        <div className="grid lg:grid-cols-2">

          {/* میز فروش مستقیم و شبکه‌های ارتباطی */}
          <div className="sales-line">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {phone ? (
                <a
                  href={telHref(phone)}
                  className="inline-flex min-h-[36px] items-center gap-2 text-[#15181C] transition-colors hover:text-[#C2410C]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#CDD1D6] bg-white text-[#1E2228]">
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

          {/* میان‌برهای سریع — تابلوی قیمت فقط یک‌بار در بخش «تابلوی قیمت روز» صفحهٔ اصلی نمایش داده می‌شود */}
          <nav className="quick-links lg:order-first" aria-label="میان‌برهای سریع">
            <div className="h-full">
              <div className="grid h-full grid-cols-3">
                <Link
                  href={PUBLIC_ROUTES.products}
                  className="quick-action">
                  <BookOpen size={20} aria-hidden="true" />
                  {categoryCount ? `کاتالوگ (${formatNumber(categoryCount)} گروه)` : "کاتالوگ محصولات"}
                </Link>
                <Link
                  href={PUBLIC_ROUTES.calculator}
                  className="quick-action">
                  <Calculator size={20} aria-hidden="true" />
                  محاسبه‌گر وزن
                </Link>
                <Link
                  href={PUBLIC_ROUTES.orderInquiry}
                  className="quick-action">
                  <ClipboardList size={20} aria-hidden="true" />
                  پیگیری استعلام
                </Link>
              </div>
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}
