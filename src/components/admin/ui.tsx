"use client";

import { useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { motion } from "motion/react";
import { AlertCircle, Check, CheckCircle2, Copy, Loader2 } from "lucide-react";

export function SubmitButton({
  children,
  variant = "primary",
  size = "md",
  className = "",
  confirm,
}: {
  children: ReactNode;
  variant?: "primary" | "accent" | "danger" | "outline";
  size?: "sm" | "md";
  className?: string;
  confirm?: string;
}) {
  const { pending } = useFormStatus();
  const styles = {
    primary: "bg-[#24382F] text-[#F0F0E9] hover:bg-[#111412] border border-transparent",
    accent: "bg-[#3A5A3E] text-white hover:bg-[#2D4831] border border-transparent",
    danger: "bg-red-700 text-white hover:bg-red-800 border border-transparent",
    outline: "border border-[#CFD2C8] bg-white text-[#111412] hover:border-[#24382F] hover:bg-[#F0F0E9]/60",
  } as const;
  const sizes = {
    sm: "px-2.5 py-1 text-[0.7rem]",
    md: "px-4 py-2 text-xs",
  } as const;

  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(event) => {
        if (confirm && !window.confirm(confirm)) event.preventDefault();
      }}
      className={`inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size]} ${styles[variant]} ${className}`}
    >
      {pending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : null}
      <span>{pending ? "در حال ذخیره…" : children}</span>
    </button>
  );
}

export function Flash({ error, success }: { error?: string; success?: string }) {
  if (!error && !success) return null;
  const isError = Boolean(error);
  return (
    <motion.div
      initial={{ opacity: 0, y: -4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: "easeOut" }}
      role={isError ? "alert" : "status"}
      className={`mb-5 flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-6 ${
        isError
          ? "border-red-300 bg-red-50/90 text-red-900"
          : "border-emerald-300 bg-emerald-50/90 text-emerald-950"
      }`}
    >
      {isError ? (
        <AlertCircle className="mt-1 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
      )}
      <span className="min-w-0 flex-1">{error ?? success}</span>
    </motion.div>
  );
}

export function CopyTextButton({
  value,
  label = "کپی",
  className = "",
}: {
  value: string;
  label?: string;
  className?: string;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex items-center gap-1 rounded-md border border-[#CFD2C8] bg-white px-2 py-1 text-[0.68rem] font-medium text-[#343B36] transition-colors hover:border-[#24382F] hover:text-[#111412] ${className}`}
      title={value}
    >
      {copied ? (
        <>
          <Check className="h-3 w-3 text-emerald-600" aria-hidden="true" />
          <span className="text-emerald-700">کپی شد</span>
        </>
      ) : (
        <>
          <Copy className="h-3 w-3 text-[#545A56]" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
