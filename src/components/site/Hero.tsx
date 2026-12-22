import Link from "next/link";
import { ArrowDownLeft, ArrowLeft, Layers3, SquareDashed } from "lucide-react";
import type { PublicSettings } from "@/lib/settings";
import type { HomeContent } from "@/lib/home";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { formatNumber, telHref } from "@/lib/format";
import { HomeProductBanner } from "./HomeProductBanner";
import { SocialLinks } from "./SocialLinks";
import { ArrowIcon } from "@/components/ui/Icons";
import { PhoneIcon } from "@/components/ui/SocialIcons";

export type HeroBoardRow = {
  id: string;
  name: string;
  categoryName: string;
  slug: string;
  variantSku?: string;
  unit: string;
  priceText: string;
  isPublishedPrice: boolean;
};

export function Hero({
  settings,
  content,
  whatsappHref,
  telegramHref,
  categoryCount = 0,
  productCount = 0,
  publishedPriceCount = 0,
  boardRows = [],
}: {
  settings: PublicSettings;
  content: HomeContent["hero"];
  whatsappHref: string | null;
  telegramHref?: string | null;
  categoryCount?: number;
  productCount?: number;
  publishedPriceCount?: number;
  boardRows?: HeroBoardRow[];
}) {
  const phone = settings.phone ?? settings.mobile;
  const previewRows = boardRows.slice(0, 3);

  return (
    <section
      className="relative border-b border-[#d4ddd0] bg-[#f2f5ee] text-[#12251f]"
      aria-labelledby="hero-title"
    >
      <div className="container-page pb-4 pt-3 sm:pb-5 sm:pt-6 lg:pt-8">
        <div className="grid overflow-hidden rounded-2xl border border-[#23362d] bg-[#101f1a] shadow-[0_24px_60px_-38px_#0c1a15b3] lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)]">
          {/* ستون متنی و اقدام‌های اصلی هیرو */}
          <div className="relative flex min-w-0 flex-col justify-between bg-[radial-gradient(ellipse_at_top_right,#233a2f,transparent_72%)] p-5 text-white sm:p-8 lg:p-9 xl:p-11">
            <div>
              <div className="flex items-center gap-2.5 text-[0.72rem] font-bold text-[#eec888] sm:text-xs">
                <span className="h-px w-6 shrink-0 bg-[#eec888]" aria-hidden="true" />
                {content.eyebrow}
              </div>
              <h1
                id="hero-title"
                className="mt-3 text-[clamp(1.5rem,3.6vw,2.85rem)] font-extrabold leading-[1.35] text-white sm:mt-4 [text-wrap:balance]"
              >
                {content.title}
                <span className="mt-1.5 block text-[0.62em] font-bold leading-relaxed text-[#d7e3d6]">
                  {content.highlight}
                </span>
              </h1>
              <p className="mt-3 max-w-[48ch] text-xs leading-[1.95] text-[#c7d4cb] sm:mt-4 sm:text-sm sm:leading-7">
                {content.subtitle}
              </p>

              <nav
                aria-label="گروه‌های تخصصی آهن آگرین"
                className="mt-5 grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2 sm:mt-7 sm:gap-3"
              >
                <Link
                  href="/قیمت-پروفیل"
                  className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg bg-[#f0cb8b] px-3 py-2.5 text-xs font-extrabold text-[#1c261f] transition-colors hover:bg-[#ffdfa4] sm:px-4 sm:py-3 sm:text-sm"
                >
                  <SquareDashed aria-hidden="true" className="h-4 w-4 shrink-0" />
                  <span className="truncate">قیمت پروفیل و قوطی</span>
                  <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 xl:block" />
                </Link>
                <Link
                  href="/قیمت-ورق-فولادی"
                  className="flex min-h-11 min-w-0 items-center gap-2 rounded-lg border border-[#7c9183] bg-white/[0.04] px-3 py-2.5 text-xs font-bold text-white transition-colors hover:border-[#b9cbbd] hover:bg-white/10 sm:px-4 sm:py-3 sm:text-sm"
                >
                  <Layers3 aria-hidden="true" className="h-4 w-4 shrink-0 text-[#eec888]" />
                  <span className="truncate">قیمت ورق فولادی</span>
                  <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 xl:block" />
                </Link>
              </nav>

              <Link
                href={PUBLIC_ROUTES.quote}
                className="mt-2 inline-flex min-h-11 w-fit items-center gap-2 text-xs font-bold text-[#e5eee2] underline-offset-4 transition-colors hover:text-[#f0cb8b] hover:underline sm:mt-3 sm:text-sm"
              >
                {content.primaryCta}
                <ArrowDownLeft aria-hidden="true" className="h-4 w-4" />
              </Link>
            </div>

            {/* آمار واقعی کاتالوگ و انبارهای فعال */}
            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-white/15 pt-5 text-white sm:mt-8">
              <div className="min-w-0">
                <dt className="text-[0.68rem] text-[#b9c7be] sm:text-2xs">گروه فعال</dt>
                <dd className="mt-0.5 text-sm font-extrabold tabular-nums sm:text-lg">
                  {categoryCount > 0 ? formatNumber(categoryCount) : "۱۵"}
                </dd>
              </div>
              <div className="min-w-0 border-s border-white/15 ps-3">
                <dt className="text-[0.68rem] text-[#b9c7be] sm:text-2xs">اقلام کاتالوگ</dt>
                <dd className="mt-0.5 text-sm font-extrabold tabular-nums sm:text-lg">
                  {productCount > 0 ? formatNumber(productCount) : "۳۰+"}
                </dd>
              </div>
              <div className="min-w-0 border-s border-white/15 ps-3">
                <dt className="text-[0.68rem] text-[#b9c7be] sm:text-2xs">انبار تهران</dt>
                <dd className="mt-0.5 text-sm font-extrabold text-[#f0cb8b] tabular-nums sm:text-lg">۲ انبار</dd>
              </div>
            </dl>
          </div>

          {/* گالری ۵ تصویری انبار و مقاطع */}
          <HomeProductBanner />
        </div>

        {/* میز فروش مستقیم و شبکه‌های ارتباطی */}
        <div className="mt-3 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-xl border border-[#d4ddd0] bg-white px-3.5 py-2.5 text-xs sm:mt-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {phone ? (
              <a
                href={telHref(phone)}
                className="inline-flex min-h-[36px] items-center gap-2 text-[#111412] transition-colors hover:text-[#2D4831]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#cfd2c8] bg-[#f2f4ee] text-[#24382F]">
                  <PhoneIcon className="h-3.5 w-3.5" />
                </span>
                <span className="text-[#4c544f]">واحد فروش:</span>
                <span dir="ltr" className="font-bold tabular-nums">
                  {phone}
                </span>
              </a>
            ) : (
              <span className="text-[#4c544f]">ثبت آنلاین استعلام با کد رهگیری فوری</span>
            )}
            {settings.mobile && settings.mobile !== phone ? (
              <a
                href={telHref(settings.mobile)}
                className="font-medium text-[#2f3631] tabular-nums transition-colors hover:text-[#24382F]"
                dir="ltr"
              >
                {settings.mobile}
              </a>
            ) : null}
            {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
              <a
                href={telHref(SECONDARY_MOBILE)}
                className="font-medium text-[#2f3631] tabular-nums transition-colors hover:text-[#24382F]"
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

      {/* پیش‌نمایش افقی ۳ ستونه تابلوی قیمت و استعلام */}
      <div className="container-page pb-8" aria-labelledby="home-price-board-title">
        <div className="overflow-hidden rounded-xl border border-[#d4ddd0] bg-white text-[#172a21]">
          <div className="flex items-center justify-between gap-3 border-b border-[#e2e8de] px-4 py-3.5 text-sm sm:px-5">
            <h2 id="home-price-board-title" className="font-bold text-[#172a21]">
              تابلوی قیمت و استعلام
            </h2>
            <Link
              href={PUBLIC_ROUTES.prices}
              className="text-end text-xs font-bold text-[#2b5b3f] hover:underline tabular-nums"
            >
              {publishedPriceCount > 0
                ? `${formatNumber(publishedPriceCount)} نرخ فروش معتبر ←`
                : productCount > 0
                  ? `${formatNumber(productCount)} قلم کاتالوگ ←`
                  : "مشاهدهٔ کامل تابلو ←"}
            </Link>
          </div>

          {previewRows.length ? (
            <ul className="grid divide-y divide-[#e2e8de] lg:grid-cols-3 lg:divide-x lg:divide-x-reverse lg:divide-y-0">
              {previewRows.map((row) => {
                const rowHref = row.variantSku
                  ? `/quote?product=${row.slug}&variant=${encodeURIComponent(row.variantSku)}`
                  : `/quote?product=${row.slug}`;

                return (
                  <li key={row.id} className="min-w-0">
                    <Link
                      href={rowHref}
                      rel="nofollow"
                      className="group flex h-full items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-[#f2f6ef] sm:px-5"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[#172a21] transition-colors group-hover:text-[#2b5b3f]">
                          {row.name}
                        </p>
                        <p className="mt-0.5 truncate text-[0.7rem] text-[#526358]">
                          {row.categoryName} · {row.unit}
                        </p>
                      </div>
                      <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap tabular-nums">
                        <span
                          className={
                            row.isPublishedPrice
                              ? "text-xs font-bold text-[#2b5b3f]"
                              : "text-2xs font-semibold text-[#3f5346]"
                          }
                        >
                          {row.priceText}
                        </span>
                        <ArrowIcon className="h-3.5 w-3.5 text-[#526358] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#2b5b3f]" />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="grid grid-cols-2 divide-x divide-x-reverse divide-[#e2e8de] text-xs">
              <Link
                href={PUBLIC_ROUTES.products}
                className="px-4 py-3.5 text-[#172a21] transition-colors hover:bg-[#f2f6ef] hover:text-[#2b5b3f]"
              >
                پروفیل صنعتی و قوطی ←
              </Link>
              <Link
                href={PUBLIC_ROUTES.products}
                className="px-4 py-3.5 text-[#172a21] transition-colors hover:bg-[#f2f6ef] hover:text-[#2b5b3f]"
              >
                انواع ورق و مقاطع سازه‌ای ←
              </Link>
            </div>
          )}

          <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#e2e8de] border-t border-[#e2e8de] bg-[#f4f7f1]">
            <Link
              href={PUBLIC_ROUTES.products}
              className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-semibold text-[#3f5346] transition-colors hover:bg-[#e8f0e4] hover:text-[#2b5b3f] sm:px-3 sm:text-2xs"
            >
              {categoryCount ? `کاتالوگ (${formatNumber(categoryCount)} گروه)` : "کاتالوگ محصولات"}
            </Link>
            <Link
              href={PUBLIC_ROUTES.calculator}
              className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-semibold text-[#3f5346] transition-colors hover:bg-[#e8f0e4] hover:text-[#2b5b3f] sm:px-3 sm:text-2xs"
            >
              محاسبه‌گر وزن
            </Link>
            <Link
              href={PUBLIC_ROUTES.orderInquiry}
              className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-semibold text-[#3f5346] transition-colors hover:bg-[#e8f0e4] hover:text-[#2b5b3f] sm:px-3 sm:text-2xs"
            >
              پیگیری استعلام
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
