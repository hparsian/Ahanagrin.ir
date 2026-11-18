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
    steel: "bg-[#E7E8E1] text-[#343B36] ring-[#CFD2C8]",
    ember: "bg-[#F3F7EC] text-[#24382F] ring-[#C9DEB0]",
    dark: "bg-[#111412] text-[#F0F0E9] ring-[#343B36]",
    white: "bg-[#24382F]/80 text-[#F0F0E9] ring-[#343B36]",
    green: "bg-[#F3F7EC] text-[#2D4831] ring-[#9BBE72]/50",
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-2xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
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
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-1.5 text-[0.8rem] font-medium text-[#111412]">
      {children}
      {optional ? <span className="text-2xs font-normal text-[#545A56]">(اختیاری)</span> : null}
    </label>
  );
}

export const inputClass =
  "w-full rounded-md border border-[#CFD2C8] bg-white px-3.5 py-2.5 text-sm text-[#111412] shadow-sm transition-colors placeholder:text-[#858B87] hover:border-[#858B87] focus:border-[#24382F] focus:outline-none focus:ring-2 focus:ring-[#9BBE72]/40 disabled:bg-[#E7E8E1]";

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-2xs text-red-700">
      {message}
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-2xs leading-5 text-[#545A56]">{children}</p>;
}
