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
        dark ? "border-[#2A2F36] bg-[#121418]" : "border-[#CDD1D6] bg-[#FFFFFF]"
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
            className="pointer-events-none absolute inset-0 bg-gradient-to-l from-[#0F1114]/92 via-[#0F1114]/82 to-[#0F1114]/55"
            aria-hidden="true"
          />
        </>
      ) : dark ? (
        <div className="blueprint absolute inset-0 opacity-70" aria-hidden="true" />
      ) : null}

      <div className="container-page relative py-9 sm:py-12">
        {breadcrumbs ? (
          <>
            <div className={dark ? "[&_a]:text-[#DADDE0] [&_a:hover]:text-[#FF9F66] [&_span]:text-[#B9BFC6]" : ""}>
              <Breadcrumbs items={breadcrumbs} />
            </div>
            {/* اسکیمای مسیر از همان آرایهٔ مسیرهای نمایش‌داده‌شده ساخته می‌شود تا هیچ صفحه‌ای نتواند از قلم بیندازد. */}
            <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
          </>
        ) : null}
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? (
              <p className={`eyebrow ${dark ? "!text-[#FF9F66]" : "text-[#C2410C]"}`}>{eyebrow}</p>
            ) : null}
            <h1
              className={`mt-3 text-2xl leading-tight sm:text-[2.15rem] [text-wrap:balance] ${
                dark ? "text-[#F7F7F6]" : "text-[#15181C]"
              }`}
            >
              {title}
            </h1>
            {description ? (
              <p className={`mt-3 text-sm leading-7 ${dark ? "text-[#DADDE0]" : "text-[#474E58]"}`}>{description}</p>
            ) : null}
          </div>
          {aside ? <div className="shrink-0">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}
