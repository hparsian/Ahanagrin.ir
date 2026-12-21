import Image from "next/image";
import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";
import { JsonLd } from "@/components/ui/JsonLd";
import { breadcrumbJsonLd } from "@/lib/seo";

export function PageHero({
  eyebrow,
  title,
  description,
  breadcrumbs,
  variant = "light",
  aside,
  imageSrc,
  imageAlt,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
  variant?: "light" | "dark";
  aside?: React.ReactNode;
  imageSrc?: string | null;
  imageAlt?: string;
}) {
  const hasImage = Boolean(imageSrc);
  const dark = variant === "dark" || hasImage;

  return (
    <section
      className={`relative overflow-hidden border-b ${
        dark ? "border-[#2a3831] bg-[#101815]" : "border-[#CFD2C8] bg-[#F0F0E9]"
      }`}
    >
      {hasImage && imageSrc ? (
        <>
          <Image
            src={imageSrc}
            alt={imageAlt || title}
            fill
            priority
            sizes="100vw"
            referrerPolicy="no-referrer"
            className="object-cover object-center opacity-50"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#0e1714]/92 via-[#0e1714]/82 to-[#0e1714]/55"
            aria-hidden="true"
          />
        </>
      ) : dark ? (
        <div className="blueprint absolute inset-0 opacity-70" aria-hidden="true" />
      ) : null}

      <div className="container-page relative py-9 sm:py-12">
        {breadcrumbs ? (
          <>
            <div className={dark ? "[&_a]:text-[#d8e0d8] [&_a:hover]:text-[#eec888] [&_span]:text-[#b8c4bc]" : ""}>
              <Breadcrumbs items={breadcrumbs} />
            </div>
            {/* اسکیمای مسیر از همان آرایهٔ مسیرهای نمایش‌داده‌شده ساخته می‌شود تا هیچ صفحه‌ای نتواند از قلم بیندازد. */}
            <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
          </>
        ) : null}
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? (
              <p className={`eyebrow ${dark ? "!text-[#eec888]" : "text-[#2d583d]"}`}>{eyebrow}</p>
            ) : null}
            <h1
              className={`mt-3 text-2xl leading-tight sm:text-[2.15rem] [text-wrap:balance] ${
                dark ? "text-[#f5f7f3]" : "text-[#111412]"
              }`}
            >
              {title}
            </h1>
            {description ? (
              <p className={`mt-3 text-sm leading-7 ${dark ? "text-[#d5ded6]" : "text-[#424744]"}`}>{description}</p>
            ) : null}
          </div>
          {aside ? <div className="shrink-0">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}
