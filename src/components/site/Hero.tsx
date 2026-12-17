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
      className="relative border-b border-[#d6dfd0] bg-[#f3f6ef] text-[#12251f]"
      aria-labelledby="hero-title"
    >
      <div className="container-page relative grid items-center gap-6 py-7 sm:gap-9 sm:py-12 lg:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] lg:gap-12 lg:py-14">
        <div className="min-w-0">
          <div className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#d6dfd0] bg-white/70 px-3 py-1.5 text-xs font-bold text-[#264c3b]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#4b8d5c]" aria-hidden="true" />
            {content.eyebrow}
          </div>
          <h1 id="hero-title" className="mt-4 max-w-[15ch] text-[clamp(1.95rem,5vw,4.2rem)] font-extrabold leading-[1.19] tracking-tight text-[#12251f] sm:mt-6">
            {content.title}
            <span className="mt-1 block text-[#38634c]">{content.highlight}</span>
          </h1>
          <p className="mt-3 max-w-[50ch] text-sm leading-7 text-[#3d5147] sm:mt-5 sm:text-base sm:leading-8">{content.subtitle}</p>
          <nav aria-label="گروه‌های تخصصی آهن آگرین" className="mt-5 grid grid-cols-2 gap-2 sm:mt-7 sm:gap-3">
            <Link href="/قیمت-پروفیل" className="group flex min-h-14 min-w-0 items-center gap-2 rounded-xl bg-[#214739] px-2.5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-[#122d23] sm:px-4 sm:text-sm">
              <SquareDashed aria-hidden="true" className="h-5 w-5 shrink-0 text-[#cae9af]" />
              <span>قیمت پروفیل و قوطی</span>
              <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 sm:block" />
            </Link>
            <Link href="/قیمت-ورق-فولادی" className="group flex min-h-14 min-w-0 items-center gap-2 rounded-xl border border-[#c2d2c4] bg-white/80 px-2.5 py-2.5 text-xs font-bold text-[#214739] transition-colors hover:bg-white sm:px-4 sm:text-sm">
              <Layers3 aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span>قیمت ورق فولادی</span>
              <ArrowLeft aria-hidden="true" className="ms-auto hidden h-4 w-4 shrink-0 sm:block" />
            </Link>
          </nav>
          <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1">
            <Link href={PUBLIC_ROUTES.quote} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#214739] hover:underline">
              {content.primaryCta}<ArrowDownLeft aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          {/* میز فروش مستقیم و شبکه‌های ارتباطی */}
          <div className="flex flex-wrap items-center justify-between mt-3 gap-3 border-t border-[#d6dfd0] pt-2 text-xs sm:mt-5 sm:pt-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              {phone ? (
                <a
                  href={telHref(phone)}
                  className="inline-flex min-h-[36px] items-center gap-2 text-[#111412] transition-colors hover:text-[#2D4831]"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[#CFD2C8] bg-[#F0F0E9] text-[#24382F]">
                    <PhoneIcon className="h-3.5 w-3.5" />
                  </span>
                  <span className="text-[#545A56]">واحد فروش:</span>
                  <span dir="ltr" className="font-bold tabular-nums">
                    {phone}
                  </span>
                </a>
              ) : (
                <span className="text-[#545A56]">ثبت آنلاین استعلام با کد رهگیری فوری</span>
              )}
              {settings.mobile && settings.mobile !== phone ? (
                <a
                  href={telHref(settings.mobile)}
                  className="font-medium text-[#343B36] tabular-nums transition-colors hover:text-[#24382F]"
                  dir="ltr"
                >
                  {settings.mobile}
                </a>
              ) : null}
              {SECONDARY_MOBILE !== phone && SECONDARY_MOBILE !== settings.mobile ? (
                <a
                  href={telHref(SECONDARY_MOBILE)}
                  className="font-medium text-[#343B36] tabular-nums transition-colors hover:text-[#24382F]"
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

        <HomeProductBanner />
      </div>
      <div className="container-page pb-8" aria-labelledby="home-price-board-title">
        <div className="overflow-hidden rounded-xl border border-[#d6dfd0] bg-white text-[#172a21]">
            <div className="flex flex-col">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[#e2e8de] px-4 py-3.5 text-sm">
                  <h2 id="home-price-board-title" className="font-bold text-[#172a21]">تابلوی قیمت و استعلام</h2>
                  <Link
                    href={PUBLIC_ROUTES.prices}
                    className="text-end text-xs font-bold text-[#366b4b] hover:underline tabular-nums"
                  >
                    {publishedPriceCount > 0
                      ? `${formatNumber(publishedPriceCount)} نرخ فروش معتبر ←`
                      : productCount > 0
                        ? `${formatNumber(productCount)} قلم کاتالوگ ←`
                        : "مشاهدهٔ کامل تابلو ←"}
                  </Link>
                </div>

                {previewRows.length ? (
                  <ul className="divide-y divide-[#e2e8de]">
                    {previewRows.map((row) => {
                      const rowHref = row.variantSku
                        ? `/quote?product=${row.slug}&variant=${encodeURIComponent(row.variantSku)}`
                        : `/quote?product=${row.slug}`;

                      return (
                        <li key={row.id}>
                          <Link
                            href={rowHref}
                            className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#f1f6ee]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#172a21] transition-colors group-hover:text-[#366b4b]">
                                {row.name}
                              </p>
                              <p className="mt-0.5 truncate text-[0.7rem] text-[#55675a]">
                                {row.categoryName} · واحد: {row.unit}
                              </p>
                            </div>
                            <span className="flex shrink-0 items-center gap-2 whitespace-nowrap tabular-nums">
                              <span
                                className={
                                  row.isPublishedPrice
                                    ? "text-xs font-bold text-[#366b4b]"
                                    : "text-2xs font-medium text-[#43584b]"
                                }
                              >
                                {row.priceText}
                              </span>
                              <ArrowIcon className="h-3.5 w-3.5 text-[#55675a] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#366b4b]" />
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
                      className="px-4 py-3.5 text-[#172a21] transition-colors hover:bg-[#f1f6ee] hover:text-[#366b4b]"
                    >
                      پروفیل صنعتی و قوطی ←
                    </Link>
                    <Link
                      href={PUBLIC_ROUTES.products}
                      className="px-4 py-3.5 text-[#172a21] transition-colors hover:bg-[#f1f6ee] hover:text-[#366b4b]"
                    >
                      انواع ورق و مقاطع سازه‌ای ←
                    </Link>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#e2e8de] border-t border-[#e2e8de] bg-[#f3f6ef]">
                <Link
                  href={PUBLIC_ROUTES.products}
                  className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-medium text-[#43584b] transition-colors hover:bg-[#e6efe2] hover:text-[#366b4b] sm:px-3 sm:text-2xs"
                >
                  {categoryCount ? `کاتالوگ (${formatNumber(categoryCount)} گروه)` : "کاتالوگ محصولات"}
                </Link>
                <Link
                  href={PUBLIC_ROUTES.calculator}
                  className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-medium text-[#43584b] transition-colors hover:bg-[#e6efe2] hover:text-[#366b4b] sm:px-3 sm:text-2xs"
                >
                  محاسبه‌گر وزن
                </Link>
                <Link
                  href={PUBLIC_ROUTES.orderInquiry}
                  className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-medium text-[#43584b] transition-colors hover:bg-[#e6efe2] hover:text-[#366b4b] sm:px-3 sm:text-2xs"
                >
                  پیگیری استعلام
                </Link>
              </div>
            </div>
        </div>
      </div>
    </section>
  );
}

