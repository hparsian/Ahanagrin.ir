import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  FileSpreadsheet,
  Headphones,
  Layers,
  Maximize2,
  Network,
  RotateCcw,
  Truck,
  Warehouse,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

export function Icon({ name, className = "h-5 w-5" }: { name: string; className?: string }) {
  switch (name) {
    case "network":
      return <Network className={className} strokeWidth={1.6} aria-hidden="true" />;
    case "warehouse":
      return <Warehouse className={className} strokeWidth={1.6} aria-hidden="true" />;
    case "truck":
      return <Truck className={className} strokeWidth={1.6} aria-hidden="true" />;
    case "quote":
      return <FileSpreadsheet className={className} strokeWidth={1.6} aria-hidden="true" />;
    case "support":
      return <Headphones className={className} strokeWidth={1.6} aria-hidden="true" />;
    case "layers":
    default:
      return <Layers className={className} strokeWidth={1.6} aria-hidden="true" />;
  }
}

export function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <ArrowLeft className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function ChevronIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <ChevronRight className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function CheckIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <Check className={className} strokeWidth={2} aria-hidden="true" />;
}

export function ZoomInIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <ZoomIn className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function ZoomOutIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <ZoomOut className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function ExpandIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <Maximize2 className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function CloseIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <X className={className} strokeWidth={1.8} aria-hidden="true" />;
}

export function ResetZoomIcon({ className = "h-4 w-4" }: { className?: string }) {
  return <RotateCcw className={className} strokeWidth={1.8} aria-hidden="true" />;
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
      <div className="max-w-2xl">
        {eyebrow ? (
          <p className={`eyebrow ${tone === "dark" ? "!text-[#9BBE72]" : "text-[#3A5A3E]"}`}>{eyebrow}</p>
        ) : null}
        <h2
          className={`mt-3 text-2xl leading-tight sm:text-[1.95rem] ${
            tone === "dark" ? "text-[#F0F0E9]" : "text-[#111412]"
          }`}
        >
          {title}
        </h2>
        {subtitle ? (
          <p className={`mt-3 text-sm leading-7 ${tone === "dark" ? "text-[#858B87]" : "text-[#424744]"}`}>{subtitle}</p>
        ) : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className={`group inline-flex items-center gap-2 rounded-md border px-3.5 py-2 text-xs font-medium transition-colors ${
            tone === "dark"
              ? "border-[#343B36] bg-[#24382F]/50 text-[#F0F0E9] hover:border-[#9BBE72] hover:text-[#9BBE72]"
              : "border-[#CFD2C8] bg-[#F0F0E9] text-[#111412] hover:border-[#24382F] hover:text-[#2D4831]"
          }`}
        >
          {action.label}
          <ArrowIcon className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
        </Link>
      ) : null}
    </div>
  );
}
