"use client";

import { useFormStatus } from "react-dom";
import type { ReactNode } from "react";

export function SubmitButton({
  children,
  variant = "primary",
  className = "",
  confirm,
}: {
  children: ReactNode;
  variant?: "primary" | "danger" | "outline";
  className?: string;
  confirm?: string;
}) {
  const { pending } = useFormStatus();
  const styles = {
    primary: "bg-ember-600 text-white hover:bg-ember-700",
    danger: "bg-red-600 text-white hover:bg-red-700",
    outline: "border border-steel-300 text-ink-800 hover:border-ink-700",
  } as const;
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
      className={`inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-medium transition-colors disabled:opacity-60 ${styles[variant]} ${className}`}
    >
      {pending ? "در حال ذخیره…" : children}
    </button>
  );
}

export function Flash({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  return (
    <div
      role="status"
      className={`mb-4 rounded-xl border px-4 py-3 text-xs leading-6 ${
        error ? "border-red-200 bg-red-50 text-red-700" : "border-emerald-200 bg-emerald-50 text-emerald-700"
      }`}
    >
      {error ?? success}
    </div>
  );
}
