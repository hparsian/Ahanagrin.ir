import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "dark";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-[#F26B1D] text-[#15181C] font-semibold shadow-sm hover:bg-[#FF8A3D] active:bg-[#D95A14] border border-[#D95A14]/60",
  secondary:
    "bg-[#1E2228] text-[#F4F4F2] hover:bg-[#101215] border border-[#1E2228]",
  outline:
    "bg-[#FFFFFF] text-[#15181C] border border-[#CDD1D6] hover:border-[#1E2228] hover:bg-white",
  ghost: "bg-transparent text-[#15181C] hover:bg-[#CDD1D6]/40 border border-transparent",
  dark: "bg-[#1E2228]/80 text-[#F4F4F2] border border-[#353B43] hover:border-[#F26B1D] hover:bg-[#1E2228]",
};

const sizes: Record<Size, string> = {
  sm: "px-3.5 py-2 text-[0.8rem] gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3.5 text-[0.95rem] gap-2.5",
};

const base =
  "inline-flex items-center justify-center rounded-md font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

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
