import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "dark";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-[#9BBE72] text-[#111412] font-semibold shadow-sm hover:bg-[#8AB05F] active:bg-[#7DA354] border border-[#7DA354]/60",
  secondary:
    "bg-[#24382F] text-[#F0F0E9] hover:bg-[#192821] border border-[#24382F]",
  outline:
    "bg-[#F0F0E9] text-[#111412] border border-[#CFD2C8] hover:border-[#24382F] hover:bg-white",
  ghost: "bg-transparent text-[#111412] hover:bg-[#CFD2C8]/40 border border-transparent",
  dark: "bg-[#24382F]/80 text-[#F0F0E9] border border-[#343B36] hover:border-[#9BBE72] hover:bg-[#24382F]",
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
