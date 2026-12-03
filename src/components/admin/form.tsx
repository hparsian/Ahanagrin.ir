import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, Inbox } from "lucide-react";
import { AdminIcon } from "@/components/admin/Icon";

const control =
  "w-full rounded-lg border border-[#CFD2C8] bg-white px-3 py-2 text-xs text-[#111412] placeholder:text-[#858B87] transition-colors focus:border-[#24382F] focus:outline-none focus:ring-2 focus:ring-[#9BBE72]/30 disabled:bg-[#F0F0E9] disabled:text-[#858B87]";

export function AdminPageHeader({
  title,
  description,
  action,
  breadcrumb,
  meta,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  breadcrumb?: { label: string; href: string };
  meta?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-[#CFD2C8] pb-4">
      <div className="min-w-0">
        {breadcrumb ? (
          <Link
            href={breadcrumb.href}
            className="mb-1.5 inline-flex items-center gap-1.5 text-2xs font-medium text-[#545A56] transition-colors hover:text-[#24382F]"
          >
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{breadcrumb.label}</span>
          </Link>
        ) : null}
        <h1 className="text-xl font-bold tracking-tight text-[#111412] sm:text-2xl">{title}</h1>
        {description ? (
          <p className="mt-1 max-w-2xl text-xs leading-6 text-[#545A56]">{description}</p>
        ) : null}
        {meta ? <p className="mt-1 text-[0.7rem] text-[#545A56] tabular-nums">{meta}</p> : null}
      </div>
      {action ? <div className="flex shrink-0 flex-wrap items-center gap-2 whitespace-nowrap">{action}</div> : null}
    </div>
  );
}

export function Card({
  title,
  description,
  headerAction,
  children,
  footer,
  className = "",
}: {
  title?: string;
  description?: string;
  headerAction?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-[#CFD2C8] bg-white ${className}`}>
      {title ? (
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E8E1] px-4 py-3.5">
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#111412]">{title}</h2>
            {description ? <p className="mt-0.5 text-2xs leading-5 text-[#545A56]">{description}</p> : null}
          </div>
          {headerAction ? <div className="shrink-0">{headerAction}</div> : null}
        </header>
      ) : null}
      <div className="p-4">{children}</div>
      {footer ? <footer className="border-t border-[#E7E8E1] bg-[#F0F0E9]/40 px-4 py-3">{footer}</footer> : null}
    </section>
  );
}

export function Field({
  label,
  name,
  defaultValue,
  placeholder,
  type = "text",
  required,
  hint,
  dir,
  min,
  max,
  step,
  maxLength,
  disabled,
  list,
}: {
  label: string;
  name: string;
  defaultValue?: string | number | null;
  placeholder?: string;
  type?: string;
  required?: boolean;
  hint?: string;
  dir?: "ltr" | "rtl";
  min?: number;
  max?: number;
  step?: string;
  maxLength?: number;
  disabled?: boolean;
  list?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-2xs font-medium text-[#343B36]">
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        defaultValue={defaultValue ?? undefined}
        placeholder={placeholder}
        required={required}
        dir={dir}
        min={min}
        max={max}
        step={step}
        maxLength={maxLength}
        disabled={disabled}
        list={list}
        className={`${control} ${type === "number" ? "tabular-nums" : ""}`}
      />
      {hint ? <p className="mt-1 text-[0.68rem] leading-5 text-[#545A56]">{hint}</p> : null}
    </div>
  );
}

export function Textarea({
  label,
  name,
  defaultValue,
  rows = 5,
  hint,
  required,
  dir,
  maxLength,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
  hint?: string;
  required?: boolean;
  dir?: "ltr" | "rtl";
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-2xs font-medium text-[#343B36]">
        {label}
        {required ? <span className="text-red-600"> *</span> : null}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? undefined}
        required={required}
        dir={dir}
        maxLength={maxLength}
        placeholder={placeholder}
        className={`${control} leading-6`}
      />
      {hint ? <p className="mt-1 text-[0.68rem] leading-5 text-[#545A56]">{hint}</p> : null}
    </div>
  );
}

export function Select({
  label,
  name,
  options,
  defaultValue,
  hint,
}: {
  label: string;
  name: string;
  options: { value: string; label: string }[];
  defaultValue?: string | null;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-2xs font-medium text-[#343B36]">
        {label}
      </label>
      <select id={name} name={name} defaultValue={defaultValue ?? undefined} className={control}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <p className="mt-1 text-[0.68rem] leading-5 text-[#545A56]">{hint}</p> : null}
    </div>
  );
}

export function Checkbox({
  label,
  name,
  defaultChecked,
  hint,
}: {
  label: string;
  name: string;
  defaultChecked?: boolean;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-2.5 text-2xs font-medium text-[#343B36]">
      <input
        type="checkbox"
        name={name}
        defaultChecked={defaultChecked}
        className="mt-0.5 h-4 w-4 rounded border-[#858B87] accent-[#24382F]"
      />
      <span>
        {label}
        {hint ? <span className="mt-0.5 block font-normal text-[0.68rem] leading-5 text-[#545A56]">{hint}</span> : null}
      </span>
    </label>
  );
}

export function AdminTable({
  head,
  children,
  caption,
}: {
  head: string[];
  children: ReactNode;
  caption?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-[#CFD2C8] bg-white">
      <table className="w-full min-w-[42rem] text-xs">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="border-b border-[#CFD2C8] bg-[#F0F0E9]/85 text-[#343B36]">
          <tr>
            {head.map((cell, index) => (
              <th
                key={`${cell}-${index}`}
                scope="col"
                className="whitespace-nowrap px-3.5 py-2.5 text-start text-[0.7rem] font-semibold"
              >
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E7E8E1]">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyState({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-dashed border-[#CFD2C8] bg-white px-6 py-10 text-center">
      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E8E1] bg-[#F0F0E9] text-[#545A56]">
        <Inbox className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="mt-3 text-sm font-semibold text-[#111412]">{title}</p>
      {body ? <p className="mx-auto mt-1 max-w-md text-xs leading-6 text-[#545A56]">{body}</p> : null}
      {action ? <div className="mt-4 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
  href,
  icon,
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "ember" | "green" | "amber";
  href?: string;
  icon?: string;
}) {
  const tones = {
    default: "border-[#CFD2C8] bg-white",
    ember: "border-[#3A5A3E]/35 bg-[#F3F7EC]/70",
    green: "border-emerald-300/80 bg-emerald-50/50",
    amber: "border-amber-300/80 bg-amber-50/55",
  } as const;
  const iconTones = {
    default: "bg-[#F0F0E9] text-[#343B36]",
    ember: "bg-[#24382F] text-[#9BBE72]",
    green: "bg-emerald-100 text-emerald-800",
    amber: "bg-amber-100 text-amber-800",
  } as const;

  const content = (
    <div
      className={`group flex h-full flex-col justify-between rounded-xl border p-4 transition-colors ${tones[tone]} ${
        href ? "hover:border-[#24382F]" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-2xs font-medium text-[#545A56]">{label}</p>
        {icon ? (
          <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconTones[tone]}`}>
            <AdminIcon name={icon} className="h-3.5 w-3.5" />
          </span>
        ) : null}
      </div>
      <div className="mt-2.5">
        <p className="text-xl font-bold tracking-tight text-[#111412] tabular-nums">{value}</p>
        {hint ? <p className="mt-1 text-[0.68rem] leading-5 text-[#545A56]">{hint}</p> : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {content}
      </Link>
    );
  }
  return content;
}
