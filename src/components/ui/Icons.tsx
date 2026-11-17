import Link from "next/link";
import type { ReactNode } from "react";

const icons: Record<string, ReactNode> = {
  network: (
    <path d="M4 12h4m8 0h4M12 4v4m0 8v4M7.5 7.5l3 3m3 3 3 3m0-9-3 3m-3 3-3 3" strokeWidth="1.6" />
  ),
  warehouse: <path d="M3 20V9l9-4 9 4v11M7 20v-6h10v6M7 9h10" strokeWidth="1.6" />,
  truck: <path d="M3 16V6h10v10M13 10h4l4 4v2h-2M3 16h2m4 0h4m4 0h2M7 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zm9 0a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" strokeWidth="1.6" />,
  quote: <path d="M8 7H5a2 2 0 0 0-2 2v4h4v4H4m12-10h-3a2 2 0 0 0-2 2v4h4v4h-3" strokeWidth="1.6" />,
  layers: <path d="m12 3 9 5-9 5-9-5 9-5zm9 9-9 5-9-5m18 4-9 5-9-5" strokeWidth="1.6" />,
  support: <path d="M4 13a8 8 0 0 1 16 0v4a2 2 0 0 1-2 2h-2v-6h4M4 13v4a2 2 0 0 0 2 2h2v-6H4" strokeWidth="1.6" />,
};

export function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      {icons[name] ?? icons.layers}
    </svg>
  );
}

export function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path d="M19 12H5m0 0 6-6m-6 6 6 6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path d="m9 6 6 6-6 6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path d="m5 12 5 5L20 7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ZoomInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" strokeWidth="1.8" />
      <path d="m20 20-3.5-3.5M11 8v6M8 11h6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ZoomOutIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <circle cx="11" cy="11" r="7" strokeWidth="1.8" />
      <path d="m20 20-3.5-3.5M8 11h6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExpandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ResetZoomIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className} aria-hidden="true">
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M3 3v5h5" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  action,
  align = "start",
  tone = "light",
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  action?: { label: string; href: string };
  align?: "start" | "center";
  tone?: "light" | "dark";
}) {
  return (
    <div
      className={`flex flex-wrap items-end justify-between gap-4 ${
        align === "center" ? "flex-col items-center text-center" : ""
      }`}
    >
      <div className={align === "center" ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow ? <p className={`eyebrow ${tone === "dark" ? "text-steel-400" : ""}`}>{eyebrow}</p> : null}
        <h2
          className={`mt-3 text-2xl leading-tight sm:text-[1.9rem] ${
            tone === "dark" ? "text-white" : "text-ink-950"
          }`}
        >
          {title}
        </h2>
        {subtitle ? (
          <p className={`mt-3 text-sm leading-7 ${tone === "dark" ? "text-steel-300" : "text-steel-600"}`}>{subtitle}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className={`group inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
            tone === "dark"
              ? "border-white/20 text-white hover:bg-white/10"
              : "border-steel-300 text-ink-800 hover:border-ink-700"
          }`}
        >
          {action.label}
          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
