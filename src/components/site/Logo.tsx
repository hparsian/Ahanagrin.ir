import Image from "next/image";
import Link from "next/link";

/**
 * لوگوی برند به‌صورت دارایی قابل جایگزینی.
 * اگر آدرس لوگو در تنظیمات ثبت شده باشد همان نمایش داده می‌شود؛
 * در غیر این‌صورت نشانهٔ تایپوگرافیک موقت (بدون ادعای لوگوی رسمی) استفاده می‌شود.
 */
export function Logo({
  brandName,
  logoUrl,
  tone = "light",
  href = "/",
  compact = false,
}: {
  brandName: string;
  logoUrl?: string | null;
  tone?: "light" | "dark";
  href?: string;
  compact?: boolean;
}) {
  const content = logoUrl ? (
    <Image
      src={logoUrl}
      alt={`لوگوی ${brandName}`}
      width={180}
      height={48}
      className="h-10 w-auto"
      priority
    />
  ) : (
    <span className="flex items-center gap-2.5">
      <span aria-hidden="true" className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-lg bg-ink-900 ring-1 ring-ember-500/40">
        <span className="absolute inset-x-0 top-0 h-1/2 bg-white/5" />
        <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" aria-hidden="true">
          <path d="M4 20V8l8-4 8 4v12" stroke="#b69a70" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M8 20v-7h8v7" stroke="#f4f3f0" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-[1.05rem] font-bold ${tone === "dark" ? "text-white" : "text-ink-950"}`}>
          {brandName}
        </span>
        {!compact ? (
          <span className={`mt-1 text-[0.6rem] tracking-[0.18em] ${tone === "dark" ? "text-steel-400" : "text-steel-500"}`}>
            AHAN AGRIN STEEL
          </span>
        ) : null}
      </span>
    </span>
  );

  return (
    <Link href={href} aria-label={`${brandName} — صفحهٔ اصلی`} className="inline-flex items-center">
      {content}
    </Link>
  );
}
