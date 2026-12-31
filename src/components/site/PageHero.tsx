import Image from "next/image";
import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

/**
 * سرصفحهٔ یکپارچهٔ صفحات داخلی — نوار گرافیتی «فولاد و آتش»:
 * مسیر صفحه، برچسب نارنجی، عنوان درشت، توضیح کوتاه و (اختیاری) یک شاخص کناری.
 * `variant` برای سازگاری با فراخوانی‌های قبلی نگه داشته شده؛ همهٔ سرصفحه‌ها تیره‌اند.
 */
export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  aside,
  stat,
  imageSrc,
  imageAlt,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
  variant?: "light" | "dark";
  aside?: ReactNode;
  stat?: { label: string; value: ReactNode };
  imageSrc?: string | null;
  imageAlt?: string;
}) {
  const hasImage = Boolean(imageSrc);

  return (
    <section className="page-intro relative overflow-hidden border-b border-white/10 bg-[#15181C] text-white">
      {hasImage && imageSrc ? (
        <>
          <Image
            src={imageSrc}
            alt={imageAlt || title}
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-70"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#15181C] via-[#15181C]/85 to-[#15181C]/30"
            aria-hidden="true"
          />
        </>
      ) : (
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(242,107,29,0.14),transparent_60%)]"
          aria-hidden="true"
        />
      )}
      <div className="blueprint pointer-events-none absolute inset-0 opacity-60" aria-hidden="true" />

      <div className="container-page relative py-8 sm:py-11">
        {breadcrumbs ? (
          <>
            <Breadcrumbs items={breadcrumbs} tone="dark" />
            {/* اسکیمای مسیر از همان آرایهٔ مسیرهای نمایش‌داده‌شده ساخته می‌شود تا هیچ صفحه‌ای نتواند از قلم بیندازد. */}
            <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
          </>
        ) : null}
        <div className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0 max-w-3xl">
            {eyebrow ? <p className="eyebrow eyebrow-dark">{eyebrow}</p> : null}
            <h1 className="mt-3 text-[1.65rem] font-extrabold leading-[1.35] text-white sm:text-[2.35rem] [text-wrap:balance]">
              {title}
            </h1>
            {description ? (
              <p className="mt-3 max-w-[68ch] text-sm leading-7 text-[#C5CAD0] sm:text-[0.95rem] sm:leading-8">
                {description}
              </p>
            ) : null}
          </div>
          {stat ? (
            <div className="max-w-full rounded-md border border-white/10 border-s-2 border-s-[#F26B1D] bg-white/[0.04] px-4 py-3 backdrop-blur-sm">
              <p className="text-2xs text-[#B9BFC6]">{stat.label}</p>
              <div className="mt-1 text-base font-bold tabular-nums text-white [&_a:hover]:text-[#FF9F66]">
                {stat.value}
              </div>
            </div>
          ) : aside ? (
            <div className="min-w-0">{aside}</div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
