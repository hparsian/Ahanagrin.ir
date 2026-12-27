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
    steel: "bg-[#F4F4F2] text-[#353B43] ring-[#CDD1D6]",
    ember: "bg-[#FFF4EC] text-[#1E2228] ring-[#FFC59E]",
    dark: "bg-[#15181C] text-[#F4F4F2] ring-[#353B43]",
    white: "bg-[#1E2228]/80 text-[#F4F4F2] ring-[#353B43]",
    green: "bg-[#FFF4EC] text-[#C2410C] ring-[#F26B1D]/50",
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
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-1.5 text-[0.8rem] font-semibold text-[#15181C]">
      {children}
      {optional ? <span className="text-2xs font-normal text-[#5B6470]">(اختیاری)</span> : null}
    </label>
  );
}

export const inputClass =
  "field";

export function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-1.5 text-2xs text-red-700">
      {message}
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="mt-1.5 text-2xs leading-5 text-[#5B6470]">{children}</p>;
}
