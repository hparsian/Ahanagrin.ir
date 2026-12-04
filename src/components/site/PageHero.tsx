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
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  breadcrumbs?: Crumb[];
  variant?: "light" | "dark";
  aside?: React.ReactNode;
}) {
  const dark = variant === "dark";
  return (
    <section
      className={`relative overflow-hidden border-b ${
        dark ? "border-[#343B36] bg-[#111412]" : "border-[#CFD2C8] bg-[#F0F0E9]"
      }`}
    >
      {dark ? <div className="blueprint absolute inset-0 opacity-70" aria-hidden="true" /> : null}
      <div className="container-page relative py-9 sm:py-12">
        {breadcrumbs ? (
          <>
            <div className={dark ? "[&_a]:text-[#CFD2C8] [&_a:hover]:text-[#9BBE72] [&_span]:text-[#858B87]" : ""}>
              <Breadcrumbs items={breadcrumbs} />
            </div>
            {/* اسکیمای مسیر از همان آرایهٔ مسیرهای نمایش‌داده‌شده ساخته می‌شود تا هیچ صفحه‌ای نتواند از قلم بیندازد. */}
            <JsonLd data={breadcrumbJsonLd(breadcrumbs)} />
          </>
        ) : null}
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? (
              <p className={`eyebrow ${dark ? "!text-[#9BBE72]" : "text-[#3A5A3E]"}`}>{eyebrow}</p>
            ) : null}
            <h1 className={`mt-3 text-2xl leading-tight sm:text-[2.15rem] ${dark ? "text-[#F0F0E9]" : "text-[#111412]"}`}>
              {title}
            </h1>
            {description ? (
              <p className={`mt-3 text-sm leading-7 ${dark ? "text-[#CFD2C8]" : "text-[#424744]"}`}>{description}</p>
            ) : null}
          </div>
          {aside ? <div className="shrink-0">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}
