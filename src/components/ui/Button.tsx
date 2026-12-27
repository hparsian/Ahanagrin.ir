import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "dark";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  // اقدام اصلی: نارنجی با متن گرافیتی و درخشش ملایم
  primary:
    "bg-[#F26B1D] text-[#15181C] font-semibold border border-[#D95A14]/60 shadow-[0_6px_18px_-8px_rgba(242,107,29,0.65)] hover:bg-[#FF8A3D] active:bg-[#D95A14]",
  // تیره‌توپر برای اقدام ثانویهٔ پررنگ
  secondary:
    "bg-[#15181C] text-white font-semibold border border-[#15181C] hover:bg-[#1E2228]",
  // دکمهٔ خطی گرافیتی
  outline:
    "bg-transparent text-[#15181C] font-semibold border border-[#15181C] hover:bg-[#15181C] hover:text-white",
  ghost: "bg-transparent text-[#15181C] hover:bg-[#E6E7E8] border border-transparent",
  // دکمهٔ خطی روی زمینهٔ تیره
  dark: "bg-white/[0.04] text-white font-semibold border border-white/25 hover:border-[#FF9F66] hover:bg-white/10",
};

const sizes: Record<Size, string> = {
  sm: "px-3.5 py-2 text-[0.8rem] gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3.5 text-[0.95rem] gap-2.5",
};

const base =
  "inline-flex items-center justify-center whitespace-nowrap rounded-md font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  children,
  ...rest
}: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...rest}>
      {children}
    </button>
  );
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className = "",
  children,
  target,
  rel,
  prefetch,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: ReactNode;
  target?: string;
  rel?: string;
  prefetch?: boolean;
}) {
  const external = /^https?:\/\//.test(href) || href.startsWith("tel:") || href.startsWith("mailto:");
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;
  if (external) {
    return (
      <a href={href} className={classes} target={target ?? "_blank"} rel={rel ?? "noopener noreferrer"}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} prefetch={prefetch} rel={rel}>
      {children}
    </Link>
  );
}
