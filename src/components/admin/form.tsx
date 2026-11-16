import Link from "next/link";
import type { ReactNode } from "react";

const control =
  "w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs text-ink-900 placeholder:text-steel-400 focus:border-ember-500 focus:outline-none focus:ring-2 focus:ring-ember-100";

export function AdminPageHeader({
  title,
  description,
  action,
  breadcrumb,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  breadcrumb?: { label: string; href: string };
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        {breadcrumb ? (
          <Link href={breadcrumb.href} className="text-2xs text-steel-500 hover:text-ember-700">
            ← {breadcrumb.label}
          </Link>
        ) : null}
        <h1 className="mt-1 text-xl text-ink-950">{title}</h1>
        {description ? <p className="mt-1 max-w-2xl text-xs leading-6 text-steel-500">{description}</p> : null}
      </div>
      {action ? <div className="flex flex-wrap gap-2">{action}</div> : null}
    </div>
  );
}

export function Card({
  title,
  description,
  children,
  footer,
  className = "",
}: {
  title?: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-xl border border-steel-200 bg-white ${className}`}>
      {title ? (
        <header className="border-b border-steel-100 px-4 py-3">
          <h2 className="text-sm font-semibold text-ink-900">{title}</h2>
          {description ? <p className="mt-0.5 text-2xs leading-5 text-steel-500">{description}</p> : null}
        </header>
      ) : null}
      <div className="p-4">{children}</div>
      {footer ? <footer className="border-t border-steel-100 px-4 py-3">{footer}</footer> : null}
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
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-2xs font-medium text-steel-700">
        {label}
        {required ? <span className="text-ember-600"> *</span> : null}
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
        className={control}
      />
      {hint ? <p className="mt-1 text-[0.65rem] leading-5 text-steel-400">{hint}</p> : null}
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
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  rows?: number;
  hint?: string;
  required?: boolean;
  dir?: "ltr" | "rtl";
  maxLength?: number;
}) {
  return (
    <div>
      <label htmlFor={name} className="mb-1 block text-2xs font-medium text-steel-700">
        {label}
        {required ? <span className="text-ember-600"> *</span> : null}
      </label>
      <textarea
        id={name}
        name={name}
        rows={rows}
        defaultValue={defaultValue ?? undefined}
        required={required}
        dir={dir}
        maxLength={maxLength}
        className={`${control} leading-6`}
      />
      {hint ? <p className="mt-1 text-[0.65rem] leading-5 text-steel-400">{hint}</p> : null}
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
      <label htmlFor={name} className="mb-1 block text-2xs font-medium text-steel-700">
        {label}
      </label>
      <select id={name} name={name} defaultValue={defaultValue ?? undefined} className={control}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {hint ? <p className="mt-1 text-[0.65rem] leading-5 text-steel-400">{hint}</p> : null}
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
    <label className="flex items-start gap-2 text-2xs text-steel-700">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-0.5 h-3.5 w-3.5 accent-ember-600" />
      <span>
        {label}
        {hint ? <span className="block text-[0.65rem] leading-5 text-steel-400">{hint}</span> : null}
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
    <div className="overflow-x-auto rounded-xl border border-steel-200 bg-white">
      <table className="w-full min-w-[40rem] text-xs">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="bg-steel-50 text-steel-600">
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col" className="whitespace-nowrap px-3 py-2.5 text-start font-medium">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-steel-100">{children}</tbody>
      </table>
    </div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body?: string; action?: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-steel-300 bg-white p-8 text-center">
      <p className="text-sm text-steel-700">{title}</p>
      {body ? <p className="mt-1 text-xs text-steel-500">{body}</p> : null}
      {action ? <div className="mt-3 flex justify-center">{action}</div> : null}
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  tone?: "default" | "ember" | "green" | "amber";
}) {
  const tones = {
    default: "border-steel-200 bg-white",
    ember: "border-ember-200 bg-ember-50/60",
    green: "border-emerald-200 bg-emerald-50/60",
    amber: "border-amber-200 bg-amber-50/60",
  } as const;
  return (
    <div className={`rounded-xl border p-4 ${tones[tone]}`}>
      <p className="text-2xs text-steel-500">{label}</p>
      <p className="mt-1 text-xl font-semibold text-ink-950">{value}</p>
      {hint ? <p className="mt-1 text-[0.65rem] text-steel-400">{hint}</p> : null}
    </div>
  );
}
