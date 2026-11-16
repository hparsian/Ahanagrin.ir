import Link from "next/link";
import type { PublicSettings } from "@/lib/settings";
import type { HomeContent } from "@/lib/home";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { telHref } from "@/lib/format";
import { ProfileVisual } from "./ProfileVisual";
import { ArrowIcon, CheckIcon } from "@/components/ui/Icons";

export function Hero({
  settings,
  content,
  whatsappHref,
}: {
  settings: PublicSettings;
  content: HomeContent["hero"];
  whatsappHref: string | null;
}) {
  const phone = settings.phone ?? settings.mobile;

  return (
    <section className="relative overflow-hidden bg-ink-950 text-white" aria-labelledby="hero-title">
      <div className="blueprint absolute inset-0 opacity-80" aria-hidden="true" />
      <div
        className="absolute -start-40 top-0 h-[30rem] w-[30rem] rounded-full bg-ember-600/10 blur-3xl"
        aria-hidden="true"
      />
      <div className="container-page relative grid gap-10 py-14 sm:py-20 lg:grid-cols-12 lg:gap-8 lg:py-24">
        <div className="lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-2xs text-steel-200">
            <span className="h-1.5 w-1.5 rounded-full bg-ember-500" aria-hidden="true" />
            {content.eyebrow}
          </p>

          <h1 id="hero-title" className="mt-6 text-[1.9rem] leading-[1.25] sm:text-[2.7rem] lg:text-[3.15rem] lg:leading-[1.2]">
            {content.title}
            <span className="mt-1 block text-ember-400">{content.highlight}</span>
          </h1>

          <p className="mt-5 max-w-xl text-[0.9rem] leading-8 text-steel-300">{content.subtitle}</p>

          <div className="mt-8 flex flex-col gap-2.5 sm:flex-row">
            <Link
              href={PUBLIC_ROUTES.quote}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-ember-600 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-ember-500"
            >
              {content.primaryCta}
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href={PUBLIC_ROUTES.contact}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/5 px-6 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              {content.secondaryCta}
            </Link>
          </div>

          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs text-steel-300">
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
              <a href={telHref(phone)} className="flex items-center gap-2 text-steel-200 hover:text-white">
                <span className="text-steel-500">تماس مستقیم:</span>
                <span dir="ltr" className="font-medium">
                  {phone}
                </span>
              </a>
            ) : (
              <span className="text-steel-400">
                شمارهٔ تماس در پنل مدیریت ثبت نشده است؛ از فرم استعلام استفاده کنید.
              </span>
            )}
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/20 px-3 py-1.5 text-steel-200 transition-colors hover:bg-white/10"
              >
                استعلام در واتس‌اپ
              </a>
            ) : null}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative mx-auto max-w-md">
            <div className="rounded-2xl border border-white/15 bg-gradient-to-br from-white/[0.09] to-white/[0.02] p-4 shadow-lift backdrop-blur-sm">
              <div className="flex items-center justify-between text-2xs text-steel-300">
                <span>پروفیل قوطی · مقطع توخالی</span>
                <span dir="ltr">SHS 40×40×2</span>
              </div>
              <ProfileVisual kind="hollow" tone="dark" className="mt-3 h-52 w-full sm:h-64" />
              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-white/10 pt-3 text-center">
                {[
                  { k: "مقطع", v: "۴۰×۴۰" },
                  { k: "ضخامت", v: "۲ mm" },
                  { k: "طول شاخه", v: "۶ متر" },
                ].map((spec) => (
                  <div key={spec.k}>
                    <p className="text-2xs text-steel-400">{spec.k}</p>
                    <p className="mt-1 text-xs font-medium text-white" dir="ltr">
                      {spec.v}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-2xs leading-6 text-steel-300">
              <span className="text-ember-400">توجه:</span> مشخصات نمایش‌داده‌شده نمونهٔ رایج بازار است؛ ابعاد و
              استانداردهای موجود را در استعلام تأیید می‌کنیم.
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-wrap items-center gap-x-8 gap-y-2 py-4 text-2xs text-steel-400">
          <span>پروفیل صنعتی و ساختمانی</span>
          <span className="text-steel-600">•</span>
          <span>ورق سیاه، روغنی، گالوانیزه و رنگی</span>
          <span className="text-steel-600">•</span>
          <span>تیرآهن، میلگرد، نبشی و ناودانی</span>
          <span className="text-steel-600">•</span>
          <span>لولهٔ فولادی</span>
        </div>
      </div>
    </section>
  );
}
