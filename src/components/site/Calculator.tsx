"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Check, Copy } from "lucide-react";
import {
  CalcError,
  REBAR_TABLE,
  beamWeight,
  hollowSectionWeight,
  rebarWeight,
  roundPipeWeight,
  sheetWeight,
  type CalcResult,
} from "@/lib/calc/steel";
import { PUBLIC_ROUTES } from "@/lib/constants";
import { formatNumber, toEnglishDigits } from "@/lib/format";
import { inputClass, FieldLabel, Hint } from "@/components/ui/Field";

type Kind = "hollow" | "pipe" | "sheet" | "rebar" | "beam";

const KINDS: { key: Kind; label: string; hint: string }[] = [
  { key: "hollow", label: "قوطی و پروفیل", hint: "مقطع مربع یا مستطیل توخالی" },
  { key: "pipe", label: "لولهٔ گرد", hint: "مقطع حلقه‌ای" },
  { key: "sheet", label: "ورق", hint: "طول × عرض × ضخامت" },
  { key: "rebar", label: "میلگرد", hint: "مقطع دایرهٔ توپر" },
  { key: "beam", label: "تیرآهن", hint: "مقطع I شکل" },
];

type Fields = Record<string, string>;

const DEFAULTS: Record<Kind, Fields> = {
  hollow: { heightMm: "40", widthMm: "40", thicknessMm: "2", lengthMm: "6000", density: "7.85", pieces: "1" },
  pipe: { outerDiameterMm: "60.3", thicknessMm: "3.6", lengthMm: "6000", density: "7.85", pieces: "1" },
  sheet: { lengthMm: "2000", widthMm: "1000", thicknessMm: "2", density: "7.85", pieces: "1" },
  rebar: { diameterMm: "16", lengthMm: "12000", density: "7.85", pieces: "1" },
  beam: {
    heightMm: "200",
    flangeWidthMm: "100",
    webThicknessMm: "5.6",
    flangeThicknessMm: "8.5",
    lengthMm: "12000",
    density: "7.85",
    pieces: "1",
  },
};

const LABELS: Record<string, string> = {
  heightMm: "ارتفاع مقطع (mm)",
  widthMm: "عرض مقطع (mm)",
  thicknessMm: "ضخامت (mm)",
  lengthMm: "طول (mm)",
  density: "چگالی فولاد (g/cm³)",
  pieces: "تعداد",
  outerDiameterMm: "قطر بیرونی (mm)",
  diameterMm: "قطر میلگرد (mm)",
  flangeWidthMm: "عرض بال (mm)",
  webThicknessMm: "ضخامت جان (mm)",
  flangeThicknessMm: "ضخامت بال (mm)",
};

function calculate(kind: Kind, f: Fields): { result: CalcResult | null; error: string | null } {
  const num = (key: string) => Number(toEnglishDigits(f[key] ?? "").replace(/[,\s]/g, ""));
  const base = {
    lengthMm: num("lengthMm"),
    density: num("density") || 7.85,
    pieces: num("pieces") || 1,
  };
  try {
    switch (kind) {
      case "hollow":
        return {
          result: hollowSectionWeight({
            ...base,
            heightMm: num("heightMm"),
            widthMm: num("widthMm"),
            thicknessMm: num("thicknessMm"),
          }),
          error: null,
        };
      case "pipe":
        return {
          result: roundPipeWeight({
            ...base,
            outerDiameterMm: num("outerDiameterMm"),
            thicknessMm: num("thicknessMm"),
          }),
          error: null,
        };
      case "sheet":
        return {
          result: sheetWeight({ ...base, widthMm: num("widthMm"), thicknessMm: num("thicknessMm") }),
          error: null,
        };
      case "rebar":
        return { result: rebarWeight({ ...base, diameterMm: num("diameterMm") }), error: null };
      case "beam":
        return {
          result: beamWeight({
            ...base,
            heightMm: num("heightMm"),
            flangeWidthMm: num("flangeWidthMm"),
            webThicknessMm: num("webThicknessMm"),
            flangeThicknessMm: num("flangeThicknessMm"),
          }),
          error: null,
        };
      default:
        return { result: null, error: "نوع محاسبه را انتخاب کنید." };
    }
  } catch (error) {
    if (error instanceof CalcError) return { result: null, error: error.message };
    return { result: null, error: "محاسبه با این اعداد ممکن نیست؛ ورودی‌ها را بررسی کنید." };
  }
}

function buildCalculatorQuoteHref(kind: Kind, f: Fields, result: CalcResult | null): string {
  const params = new URLSearchParams();
  const num = (key: string) => Number(toEnglishDigits(f[key] ?? "").replace(/[,\s]/g, ""));
  const pieces = Math.max(1, Math.round(num("pieces") || 1));
  const weightText = result ? ` — وزن کل حدود ${result.weightKg.toFixed(1)} کیلوگرم` : "";

  switch (kind) {
    case "hollow":
      params.set("productName", `قوطی پروفیل ${f.heightMm}×${f.widthMm}`);
      params.set("specs", `مقطع ${f.heightMm}×${f.widthMm} میلی‌متر، ضخامت ${f.thicknessMm} میل، طول ${f.lengthMm} میلی‌متر${weightText}`);
      params.set("qty", String(pieces));
      params.set("unit", "شاخه");
      break;
    case "pipe":
      params.set("productName", `لوله فولادی قطر ${f.outerDiameterMm}`);
      params.set("specs", `قطر ${f.outerDiameterMm} میلی‌متر، ضخامت ${f.thicknessMm} میل، طول ${f.lengthMm} میلی‌متر${weightText}`);
      params.set("qty", String(pieces));
      params.set("unit", "شاخه");
      break;
    case "sheet":
      params.set("productName", `ورق فولادی ضخامت ${f.thicknessMm} میل`);
      params.set("specs", `ابعاد ${f.widthMm}×${f.lengthMm} میلی‌متر، ضخامت ${f.thicknessMm} میل${weightText}`);
      params.set("qty", String(pieces));
      params.set("unit", "برگ");
      break;
    case "rebar":
      params.set("productName", `میلگرد سایز ${f.diameterMm}`);
      params.set("specs", `قطر ${f.diameterMm} میلی‌متر، طول ${f.lengthMm} میلی‌متر${weightText}`);
      params.set("qty", String(pieces));
      params.set("unit", "شاخه");
      break;
    case "beam":
      params.set("productName", `تیرآهن نمره ${f.heightMm}`);
      params.set("specs", `ارتفاع ${f.heightMm} میلی‌متر، عرض بال ${f.flangeWidthMm}، طول ${f.lengthMm} میلی‌متر${weightText}`);
      params.set("qty", String(pieces));
      params.set("unit", "شاخه");
      break;
  }
  return `${PUBLIC_ROUTES.quote}?${params.toString()}`;
}

export function Calculator({ compact = false }: { compact?: boolean }) {
  const [kind, setKind] = useState<Kind>("hollow");
  const [fields, setFields] = useState<Fields>(DEFAULTS.hollow);
  const [copiedCalc, setCopiedCalc] = useState(false);
  const { result, error } = useMemo(() => calculate(kind, fields), [kind, fields]);
  const quoteHref = useMemo(() => buildCalculatorQuoteHref(kind, fields, result), [kind, fields, result]);

  function selectKind(next: Kind) {
    setKind(next);
    setFields(DEFAULTS[next]);
  }

  if (compact) {
    const { result: preview } = calculate("hollow", fields);
    return (
      <div className="rounded-md border border-[#CFD2C8] bg-[#F0F0E9] p-5 shadow-card">
        <p className="text-xs font-semibold text-[#343B36]">پیش‌محاسبهٔ وزن قوطی</p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {(["heightMm", "widthMm", "thicknessMm"] as const).map((key) => (
            <div key={key}>
              <label htmlFor={`preview-${key}`} className="mb-1 block text-2xs text-[#424744]">
                {LABELS[key]}
              </label>
              <input
                id={`preview-${key}`}
                value={fields[key]}
                onChange={(event) => setFields({ ...fields, [key]: event.target.value })}
                inputMode="decimal"
                className="w-full rounded-md border border-[#CFD2C8] bg-white px-2.5 py-2 text-center text-sm font-medium text-[#111412] focus:border-[#24382F] focus:outline-none"
              />
            </div>
          ))}
        </div>
        <div className="mt-4 flex items-end justify-between rounded-md border border-[#343B36] bg-[#111412] px-4 py-3 text-[#F0F0E9]">
          <span className="text-2xs text-[#858B87]">وزن نظری هر شاخه ۶ متری</span>
          <span className="text-lg font-bold text-[#9BBE72] tabular-nums" dir="ltr">
            {preview ? `${formatNumber(preview.unitWeightKg, 2)} kg` : "—"}
          </span>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Link href="/tools/weight-calculator" className="text-xs font-semibold text-[#2D4831] hover:underline">
            محاسبه‌گر کامل وزن آهن آلات ←
          </Link>
          <Link
            href={buildCalculatorQuoteHref("hollow", fields, preview)}
            className="text-xs font-bold text-[#111412] underline decoration-[#9BBE72] underline-offset-4 hover:text-[#2D4831]"
          >
            استعلام همین سایز
          </Link>
        </div>
      </div>
    );
  }

  const keysByKind: Record<Kind, string[]> = {
    hollow: ["heightMm", "widthMm", "thicknessMm", "lengthMm", "pieces", "density"],
    pipe: ["outerDiameterMm", "thicknessMm", "lengthMm", "pieces", "density"],
    sheet: ["lengthMm", "widthMm", "thicknessMm", "pieces", "density"],
    rebar: ["diameterMm", "lengthMm", "pieces", "density"],
    beam: ["heightMm", "flangeWidthMm", "webThicknessMm", "flangeThicknessMm", "lengthMm", "pieces", "density"],
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="نوع مقطع">
          {KINDS.map((item) => (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={kind === item.key}
              onClick={() => selectKind(item.key)}
              className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                kind === item.key
                  ? "border-ink-900 bg-ink-950 text-white"
                  : "border-steel-300 bg-white text-steel-600 hover:border-steel-400"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {keysByKind[kind].map((key) => (
            <div key={key}>
              <FieldLabel htmlFor={`calc-${key}`}>{LABELS[key]}</FieldLabel>
              <input
                id={`calc-${key}`}
                value={fields[key] ?? ""}
                onChange={(event) => setFields({ ...fields, [key]: event.target.value })}
                inputMode="decimal"
                dir="ltr"
                className={`${inputClass} text-start`}
              />
            </div>
          ))}
        </div>
        <Hint>
          طول و ابعاد به میلی‌متر وارد شود. چگالی پیش‌فرض فولاد کربنی ۷٫۸۵ و برای استنلس ۷٫۹۳ گرم بر سانتی‌متر
          مکعب است.
        </Hint>

        <div className="mt-4 rounded-xl bg-steel-50 px-4 py-3 text-xs leading-6 text-steel-600">
          <strong className="font-semibold text-ink-900">روش محاسبه:</strong> وزن نظری = سطح مقطع (mm²) × طول (mm) ×
          چگالی (g/cm³) ÷ ۱٬۰۰۰٬۰۰۰
        </div>

        <div className="mt-6 overflow-hidden rounded-xl border border-steel-200">
          <table className="w-full text-xs">
            <caption className="sr-only">جدول وزن نظری میلگردهای استاندارد</caption>
            <thead className="bg-steel-50 text-steel-600">
              <tr>
                <th className="px-3 py-2 text-start font-medium">قطر میلگرد (mm)</th>
                <th className="px-3 py-2 text-start font-medium">وزن نظری (kg/m)</th>
                <th className="px-3 py-2 text-start font-medium">شاخه ۱۲ متری (kg)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-steel-100">
              {REBAR_TABLE.map((row) => (
                <tr key={row.diameter}>
                  <td className="px-3 py-2 text-steel-700">{formatNumber(row.diameter)}</td>
                  <td className="px-3 py-2 font-medium text-ink-900">{formatNumber(row.perMeterKg, 3)}</td>
                  <td className="px-3 py-2 text-steel-600">{formatNumber(row.perMeterKg * 12, 2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="sticky top-24 rounded-2xl border border-ink-800 bg-ink-950 p-5 text-white">
          <p className="text-2xs uppercase tracking-wider text-steel-400">نتیجهٔ محاسبه</p>
          {error ? (
            <p role="alert" className="mt-3 rounded-lg bg-red-500/15 px-3 py-2 text-xs leading-6 text-red-200">
              {error}
            </p>
          ) : result ? (
            <>
              <p className="mt-3 text-3xl font-bold tabular-nums" dir="ltr">
                {formatNumber(result.weightKg, 2)}
                <span className="ms-1 text-sm font-normal text-steel-300">kg</span>
              </p>
              <dl className="mt-4 space-y-2 border-t border-white/10 pt-4 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-steel-400">وزن هر واحد</dt>
                  <dd>{formatNumber(result.unitWeightKg, 2)} kg</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-steel-400">وزن هر متر</dt>
                  <dd>{formatNumber(result.perMeterKg, 2)} kg/m</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-steel-400">سطح مقطع</dt>
                  <dd>{formatNumber(result.areaMm2, 1)} mm²</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-steel-400">روش</dt>
                  <dd className="text-end">{result.method}</dd>
                </div>
              </dl>
              <details className="mt-4 border-t border-white/10 pt-3 text-2xs text-steel-400">
                <summary className="cursor-pointer text-steel-300">مراحل محاسبه</summary>
                <ul className="mt-2 space-y-1.5">
                  {result.steps.map((step) => (
                    <li key={step.label} className="flex flex-wrap justify-between gap-1">
                      <span>{step.label}</span>
                      <span dir="ltr">{step.result}</span>
                    </li>
                  ))}
                </ul>
              </details>
              {result.warnings.length ? (
                <ul className="mt-3 space-y-1.5 text-2xs leading-5 text-amber-200/90">
                  {result.warnings.map((warning) => (
                    <li key={warning}>• {warning}</li>
                  ))}
                </ul>
              ) : null}
            </>
          ) : null}
          <div className="mt-4 space-y-2 border-t border-white/10 pt-3">
            <Link
              href={quoteHref}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#9BBE72] px-4 py-2.5 text-xs font-bold text-[#111412] transition-colors hover:bg-[#8AB05F]"
            >
              <span>استعلام قیمت با این مشخصات</span>
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {result ? (
              <button
                type="button"
                onClick={async () => {
                  const summary = [
                    `محاسبه وزن نظری آهن آگرین (${KINDS.find((k) => k.key === kind)?.label ?? kind}):`,
                    `وزن کل: ${formatNumber(result.weightKg, 2)} kg`,
                    `وزن هر واحد: ${formatNumber(result.unitWeightKg, 2)} kg`,
                    `وزن هر متر: ${formatNumber(result.perMeterKg, 2)} kg/m`,
                    `سطح مقطع: ${formatNumber(result.areaMm2, 1)} mm²`,
                  ].join("\n");
                  try {
                    await navigator.clipboard.writeText(summary);
                    setCopiedCalc(true);
                    window.setTimeout(() => setCopiedCalc(false), 1800);
                  } catch {
                    // دسترسی کلیپ‌بورد محدود است
                  }
                }}
                className="flex w-full items-center justify-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-4 py-2 text-2xs font-medium text-steel-200 transition-colors hover:border-white/40 hover:text-white"
              >
                {copiedCalc ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#9BBE72]" aria-hidden="true" />
                    <span>نتیجه محاسبه کپی شد</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>کپی نتیجه محاسبه</span>
                  </>
                )}
              </button>
            ) : null}
          </div>
          <p className="mt-3 text-2xs leading-5 text-steel-400">
            این عدد «وزن نظری» است. وزن واقعی باسکول به دلیل تلرانس ضخامت، گردی گوشه‌ها و استاندارد کارخانه
            می‌تواند متفاوت باشد.
          </p>
        </div>
      </div>
    </div>
  );
}
