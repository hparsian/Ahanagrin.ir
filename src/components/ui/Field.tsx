import type { ReactNode } from "react";

export function Badge({
  children,
  tone = "steel",
  className = "",
}: {
  children: ReactNode;
  tone?: "steel" | "ember" | "dark" | "white" | "green";
  className?: string;
}) {
  const tones = {
    steel: "bg-steel-100 text-steel-700 ring-steel-200",
    ember: "bg-ember-50 text-ember-800 ring-ember-300/60",
    dark: "bg-ink-900 text-white ring-ink-800",
    white: "bg-white/10 text-white ring-white/20",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-2xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

export function FieldLabel({
  htmlFor,
  children,
  optional,
}: {
  htmlFor: string;
  children: ReactNode;
  optional?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-1.5 text-[0.8rem] font-medium text-ink-800">
      {children}
      {optional ? <span className="text-2xs font-normal text-steel-400">(اختیاری)</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-xl border border-steel-300 bg-white px-3.5 py-2.5 text-sm text-ink-900 shadow-sm transition-colors placeholder:text-steel-400 hover:border-steel-400 focus:border-ember-500 focus:outline-none focus:ring-2 focus:ring-ember-200 disabled:bg-steel-50";

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-2xs text-red-600">
      {message}
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-2xs leading-5 text-steel-500">{children}</p>;
}
