import { Breadcrumbs, type Crumb } from "@/components/ui/Breadcrumbs";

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
    <section className={`relative overflow-hidden border-b ${dark ? "border-white/10 bg-ink-950" : "border-steel-200 bg-steel-50/60"}`}>
      {dark ? <div className="blueprint absolute inset-0 opacity-70" aria-hidden="true" /> : null}
      <div className="container-page relative py-9 sm:py-12">
        {breadcrumbs ? (
          <div className={dark ? "[&_a]:text-steel-300 [&_a:hover]:text-white [&_span]:text-steel-500" : ""}>
            <Breadcrumbs items={breadcrumbs} />
          </div>
        ) : null}
        <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            {eyebrow ? <p className={`eyebrow ${dark ? "text-steel-400" : ""}`}>{eyebrow}</p> : null}
            <h1 className={`mt-3 text-2xl leading-tight sm:text-[2.15rem] ${dark ? "text-white" : "text-ink-950"}`}>
              {title}
            </h1>
            {description ? (
              <p className={`mt-3 text-sm leading-7 ${dark ? "text-steel-300" : "text-steel-600"}`}>{description}</p>
            ) : null}
          </div>
          {aside ? <div className="shrink-0">{aside}</div> : null}
        </div>
      </div>
    </section>
  );
}
