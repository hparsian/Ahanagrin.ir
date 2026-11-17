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
      <span
        aria-hidden="true"
        className={`relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ${
          tone === "dark" ? "ring-white/25" : "ring-steel-200"
        }`}
      >
        <Image
          src="/brand-icon.png"
          alt=""
          width={40}
          height={40}
          className="h-10 w-10 object-cover"
          priority
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-[1.05rem] font-bold ${tone === "dark" ? "text-white" : "text-ink-950"}`}>
          {brandName}
        </span>
        {!compact ? (
          <span
            className={`mt-1 text-[0.6rem] font-semibold tracking-[0.18em] ${
              tone === "dark" ? "text-ember-400" : "text-ink-700"
            }`}
          >
            AHAN AGRIN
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
