import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "dark";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-ember-500 text-ink-950 font-semibold shadow-sm hover:bg-ember-400 active:bg-ember-600 border border-ember-600/40",
  secondary:
    "bg-ink-900 text-white hover:bg-ink-800 border border-ink-900",
  outline:
    "bg-white text-ink-900 border border-steel-300 hover:border-ink-700 hover:bg-steel-50",
  ghost: "bg-transparent text-ink-800 hover:bg-steel-100 border border-transparent",
  dark: "bg-white/10 text-white border border-white/25 backdrop-blur-sm hover:bg-white/20",
};

const sizes: Record<Size, string> = {
  sm: "px-3.5 py-2 text-[0.8rem] gap-1.5",
  md: "px-5 py-2.5 text-sm gap-2",
  lg: "px-6 py-3.5 text-[0.95rem] gap-2.5",
};

const base =
  "inline-flex items-center justify-center rounded-xl font-medium transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-60";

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
    <Link href={href} className={classes} prefetch={prefetch}>
      {children}
    </Link>
  );
}
