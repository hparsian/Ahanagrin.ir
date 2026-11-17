import Image from "next/image";
import Link from "next/link";
import type { PublicSettings } from "@/lib/settings";
import type { HomeContent } from "@/lib/home";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { ProfileVisual } from "./ProfileVisual";
import { SocialLinks } from "./SocialLinks";
import { ArrowIcon, CheckIcon } from "@/components/ui/Icons";
import { PhoneIcon } from "@/components/ui/SocialIcons";

export function Hero({
  settings,
  content,
  whatsappHref,
  telegramHref,
}: {
  settings: PublicSettings;
  content: HomeContent["hero"];
  whatsappHref: string | null;
  telegramHref?: string | null;
}) {
  const phone = settings.phone ?? settings.mobile;

  return (
    <section className="relative overflow-hidden bg-ink-950 text-white" aria-labelledby="hero-title">
      <div className="blueprint absolute inset-0 opacity-85" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -end-24 -top-24 h-96 w-96 rounded-full bg-[#033C98]/35 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-l from-transparent via-ember-500/60 to-transparent"
        aria-hidden="true"
      />
      <div className="container-page relative grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2.5 text-xs font-medium tracking-wide text-ember-400">
            <span className="inline-block h-[2px] w-6 bg-ember-500" aria-hidden="true" />
            {content.eyebrow}
          </p>

          <h1 id="hero-title" className="mt-5 text-[1.9rem] leading-[1.25] text-white sm:text-[2.7rem] lg:text-[3.15rem] lg:leading-[1.2]">
            {content.title}
            <span className="mt-1.5 block text-ember-400">{content.highlight}</span>
          </h1>

          <p className="mt-5 max-w-xl text-[0.92rem] leading-8 text-steel-200">{content.subtitle}</p>

          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href={PUBLIC_ROUTES.quote}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#D95300] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-ember-500"
            >
              {content.primaryCta}
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href={PUBLIC_ROUTES.products}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              مشاهدهٔ کاتالوگ محصولات
            </Link>
            <Link
              href={PUBLIC_ROUTES.contact}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-transparent px-4 py-3.5 text-sm font-medium text-steel-200 transition-colors hover:text-white"
            >
              {content.secondaryCta}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-steel-200">
            {["قیمت‌گذاری بر اساس استعلام همان سفارش", "ارسال بار به تهران و سراسر ایران", "امکان خرید خرد و عمده"].map(
              (item) => (
                <li key={item} className="flex items-center gap-1.5">
                  <CheckIcon className="h-3.5 w-3.5 text-ember-400" />
                  {item}
                </li>
              ),
            )}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-4 border-t border-white/10 pt-6 text-xs">
            {phone ? (
              <a href={telHref(phone)} className="inline-flex items-center gap-2 text-steel-100 hover:text-white">
                <PhoneIcon className="h-3.5 w-3.5 text-ember-400" />
                <span className="text-steel-400">دفتر فروش:</span>
                <span dir="ltr" className="font-medium tabular-nums">
                  {phone}
                </span>
              </a>
            ) : (
              <span className="text-steel-300">
                ثبت آنلاین استعلام با صدور کد پیگیری فوری
              </span>
            )}
            <div className="flex flex-wrap items-center gap-2.5">
              <SocialLinks
                whatsappHref={whatsappHref}
                telegramHref={telegramHref ?? null}
                balePhone={settings.mobile ?? settings.whatsapp}
                baleDisplay={settings.whatsapp ?? settings.mobile}
                tone="dark"
                size="sm"
              />
              {settings.mobile && settings.mobile !== phone ? (
                <a
                  href={telHref(settings.mobile)}
                  className="text-steel-200 tabular-nums transition-colors hover:text-white"
                  dir="ltr"
                >
                  {settings.mobile}
                </a>
              ) : null}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md">
            <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-[#072759]/80 to-white/[0.03] p-4 shadow-lift">
              <div className="flex items-center justify-between text-2xs text-steel-200">
                <span className="inline-flex items-center gap-2">
                  <Image
                    src="/brand-icon.png"
                    alt="نشان آهن آگرین"
                    width={24}
                    height={24}
                    className="h-6 w-6 rounded-md object-cover ring-1 ring-white/20"
                  />
                  <span>نقشهٔ مقطع نمونه · پروفیل قوطی</span>
                </span>
                <span dir="ltr" className="font-mono text-ember-300">SHS 40×40×2</span>
              </div>
              <ProfileVisual kind="hollow" tone="dark" className="mt-3 h-52 w-full sm:h-64" />
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                {[
                  { k: "مقطع", v: "40×40 mm" },
                  { k: "ضخامت", v: "2.0 mm" },
                  { k: "طول شاخه", v: "6000 mm" },
                ].map((spec) => (
                  <div key={spec.k}>
                    <p className="text-2xs text-steel-400">{spec.k}</p>
                    <p className="mt-1 text-xs font-medium text-white tabular-nums" dir="ltr">
                      {spec.v}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-2xs">
                <Link href="/products" className="text-ember-300 hover:text-ember-200">
                  بررسی ۲۲ محصول کاتالوگ ←
                </Link>
                <Link href={PUBLIC_ROUTES.calculator} className="text-steel-300 hover:text-white">
                  محاسبه‌گر وزن
                </Link>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-2xs leading-6 text-steel-300">
              <span className="font-semibold text-ember-400">توجه:</span> مشخصات نمایش‌داده‌شده نمونهٔ فنی است؛ ابعاد،
              کارخانه و موجودی در لحظهٔ استعلام تأیید می‌شود.
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10 bg-ink-900/50">
        <div className="container-page flex flex-wrap items-center gap-x-6 gap-y-2 py-3.5 text-2xs text-steel-300">
          <span>پروفیل صنعتی و ساختمانی</span>
          <span className="text-ember-500/60" aria-hidden="true">•</span>
          <span>ورق سیاه، روغنی، گالوانیزه و رنگی</span>
          <span className="text-ember-500/60" aria-hidden="true">•</span>
          <span>تیرآهن، میلگرد، نبشی و ناودانی</span>
          <span className="text-ember-500/60" aria-hidden="true">•</span>
          <span>لولهٔ فولادی</span>
        </div>
      </div>
    </section>
  );
}
