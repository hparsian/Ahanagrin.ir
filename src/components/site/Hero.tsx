import Image from "next/image";
import Link from "next/link";
import type { PublicSettings } from "@/lib/settings";
import type { HomeContent } from "@/lib/home";
import { PUBLIC_ROUTES, SECONDARY_MOBILE } from "@/lib/constants";
import { PAGE_MEDIA } from "@/lib/category-media";
import { formatJalali, formatNumber, telHref } from "@/lib/format";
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
  const todayLabel = formatJalali(new Date());

  return (
    <section
      className="relative overflow-hidden border-b border-[#CFD2C8] bg-[#E7E8E1] text-[#111412]"
      aria-labelledby="hero-title"
    >
      <div className="blueprint-light pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#F0F0E9]/85 to-transparent"
        aria-hidden="true"
      />

      <div className="container-page relative grid items-stretch gap-8 py-10 sm:py-14 lg:grid-cols-12 lg:gap-10 lg:py-16">
        {/* ستون راست: جایگاه ادیتوریال و فراخوان اصلی استعلام */}
        <div className="flex min-w-0 flex-col justify-between gap-8 lg:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
              <span className="inline-flex items-center gap-2.5 font-bold tracking-wide text-[#2D4831]">
                <span className="inline-block h-[2px] w-7 bg-[#24382F]" aria-hidden="true" />
                {content.eyebrow}
              </span>
              <span className="h-3.5 w-px bg-[#B9BFB4]" aria-hidden="true" />
              <span className="text-2xs font-medium text-[#545A56] tabular-nums">{todayLabel}</span>
            </div>

            <h1
              id="hero-title"
              className="mt-5 text-[2rem] font-extrabold leading-[1.2] tracking-tight text-[#111412] sm:text-[2.7rem] lg:text-[3.15rem] lg:leading-[1.15]"
            >
              {content.title}
              <span className="mt-2 block text-[#24382F]">{content.highlight}</span>
            </h1>

            <p className="mt-5 max-w-[54ch] text-[0.95rem] leading-8 text-[#343B36]">{content.subtitle}</p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={PUBLIC_ROUTES.quote}
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 whitespace-nowrap rounded-md bg-[#24382F] px-6 py-3 text-sm font-bold text-[#F0F0E9] shadow-card transition-colors hover:bg-[#111412]"
              >
                {content.primaryCta}
                <ArrowIcon className="h-4 w-4 text-[#9BBE72]" />
              </Link>
              <Link
                href={PUBLIC_ROUTES.prices}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 whitespace-nowrap rounded-md border border-[#B5BCB0] bg-[#F0F0E9] px-5 py-3 text-sm font-semibold text-[#111412] transition-colors hover:border-[#24382F] hover:bg-white"
              >
                مشاهدهٔ تابلوی قیمت روز
              </Link>
            </div>
          </div>

          {/* میز فروش مستقیم و شبکه‌های ارتباطی */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#CFD2C8] pt-5 text-xs">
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
              balePhone={settings.mobile ?? settings.whatsapp}
              baleDisplay={settings.whatsapp ?? settings.mobile}
              tone="light"
              size="sm"
            />
          </div>
        </div>

        {/* ستون چپ: قاب معماری انبار فولاد + برش زندهٔ تابلوی نرخ */}
        <div className="min-w-0 lg:col-span-6">
          <div className="flex h-full flex-col overflow-hidden rounded-lg border border-[#343B36] bg-[#111412] text-[#F0F0E9] shadow-lift">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#181E1B]">
              <Image
                src={PAGE_MEDIA.home.src}
                alt={PAGE_MEDIA.home.alt}
                fill
                priority
                referrerPolicy="no-referrer"
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover object-center"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#111412] via-[#111412]/30 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
                <p className="text-xs font-semibold text-[#F0F0E9] sm:text-sm">
                  تأمین مستقیم پروفیل، ورق و مقاطع سازه‌ای
                </p>
                <span className="shrink-0 font-mono text-[0.68rem] tracking-wider text-[#9BBE72] tabular-nums" dir="ltr">
                  ST37 · ST52 · A3
                </span>
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between border-t border-[#262D29] bg-[#141917]">
              <div>
                <div className="flex items-center justify-between gap-3 border-b border-[#262D29] px-4 py-2.5 text-2xs">
                  <span className="font-semibold text-[#CFD2C8]">برش زندهٔ تابلوی قیمت و کاتالوگ</span>
                  <Link
                    href={PUBLIC_ROUTES.prices}
                    className="whitespace-nowrap font-semibold text-[#9BBE72] hover:underline tabular-nums"
                  >
                    {publishedPriceCount > 0
                      ? `${formatNumber(publishedPriceCount)} نرخ فعال امروز ←`
                      : productCount > 0
                        ? `${formatNumber(productCount)} قلم کاتالوگ ←`
                        : "مشاهدهٔ کامل تابلو ←"}
                  </Link>
                </div>

                {previewRows.length ? (
                  <ul className="divide-y divide-[#262D29]">
                    {previewRows.map((row) => {
                      const rowHref = row.variantSku
                        ? `/quote?product=${row.slug}&variant=${encodeURIComponent(row.variantSku)}`
                        : `/quote?product=${row.slug}`;

                      return (
                        <li key={row.id}>
                          <Link
                            href={rowHref}
                            className="group flex items-center justify-between gap-3 px-4 py-3 transition-colors hover:bg-[#1B221F]"
                          >
                            <div className="min-w-0">
                              <p className="truncate text-xs font-semibold text-[#F0F0E9] transition-colors group-hover:text-[#9BBE72]">
                                {row.name}
                              </p>
                              <p className="mt-0.5 truncate text-[0.7rem] text-[#A2A8A3]">
                                {row.categoryName} · واحد: {row.unit}
                              </p>
                            </div>
                            <span className="flex shrink-0 items-center gap-2 whitespace-nowrap tabular-nums">
                              <span
                                className={
                                  row.isPublishedPrice
                                    ? "text-xs font-bold text-[#9BBE72]"
                                    : "text-2xs font-medium text-[#CFD2C8]"
                                }
                              >
                                {row.priceText}
                              </span>
                              <ArrowIcon className="h-3.5 w-3.5 text-[#A2A8A3] transition-transform group-hover:-translate-x-0.5 group-hover:text-[#9BBE72]" />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="grid grid-cols-2 divide-x divide-x-reverse divide-[#262D29] text-xs">
                    <Link
                      href={PUBLIC_ROUTES.products}
                      className="px-4 py-3.5 text-[#F0F0E9] transition-colors hover:bg-[#1B221F] hover:text-[#9BBE72]"
                    >
                      پروفیل صنعتی و قوطی ←
                    </Link>
                    <Link
                      href={PUBLIC_ROUTES.products}
                      className="px-4 py-3.5 text-[#F0F0E9] transition-colors hover:bg-[#1B221F] hover:text-[#9BBE72]"
                    >
                      انواع ورق و مقاطع سازه‌ای ←
                    </Link>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-3 divide-x divide-x-reverse divide-[#262D29] border-t border-[#262D29] bg-[#0F1311]">
                <Link
                  href={PUBLIC_ROUTES.products}
                  className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-medium text-[#CFD2C8] transition-colors hover:bg-[#181E1B] hover:text-[#9BBE72] sm:px-3 sm:text-2xs"
                >
                  {categoryCount ? `کاتالوگ (${formatNumber(categoryCount)} گروه)` : "کاتالوگ محصولات"}
                </Link>
                <Link
                  href={PUBLIC_ROUTES.calculator}
                  className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-medium text-[#CFD2C8] transition-colors hover:bg-[#181E1B] hover:text-[#9BBE72] sm:px-3 sm:text-2xs"
                >
                  محاسبه‌گر وزن
                </Link>
                <Link
                  href={PUBLIC_ROUTES.orderInquiry}
                  className="min-w-0 truncate px-2 py-3 text-center text-[0.7rem] font-medium text-[#CFD2C8] transition-colors hover:bg-[#181E1B] hover:text-[#9BBE72] sm:px-3 sm:text-2xs"
                >
                  پیگیری استعلام
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

