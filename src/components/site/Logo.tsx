import Image from "next/image";
import Link from "next/link";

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
      className="h-9 w-auto"
      priority
    />
  ) : (
    <span className="flex items-center gap-2.5">
      <span
        aria-hidden="true"
        className={`relative grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-md bg-[#F3F6FB] ring-1 ${
          tone === "dark" ? "ring-[#343B36]" : "ring-[#CFD2C8]"
        }`}
      >
        <Image
          src="/brand-icon.png"
          alt=""
          width={36}
          height={36}
          sizes="36px"
          className="h-9 w-9 object-cover"
          priority
        />
      </span>
      <span className="flex flex-col leading-none">
        <span className={`text-[1rem] font-bold tracking-tight ${tone === "dark" ? "text-[#F0F0E9]" : "text-[#111412]"}`}>
          {brandName}
        </span>
        {!compact ? (
          <span
            className={`mt-1 text-[0.58rem] font-semibold tracking-[0.2em] ${
              tone === "dark" ? "text-[#9BBE72]" : "text-[#3A5A3E]"
            }`}
          >
            AHAN AGRIN
          </span>
        ) : null}
      </span>
    </span>
  );

  return (
    <Link href={href} aria-label={`${brandName} — صفحهٔ اصلی`} className="inline-flex shrink-0 items-center">
      {content}
    </Link>
  );
}
