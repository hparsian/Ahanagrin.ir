"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Box, Coins, Scale, ShieldCheck, Table as TableIcon } from "lucide-react";
import {
  CalcError,
  DEFAULT_STEEL_DENSITY,
  PROFILE_REFERENCE_ROWS,
  STAINLESS_PROFILE_PRESETS,
  hollowSectionWeight,
  profilePriceEstimate,
  roundPipeWeight,
  stainlessProfileWeight,
  type StainlessProfileGrade,
} from "@/lib/calc/steel";
import { formatNumber, toEnglishDigits } from "@/lib/format";
import { FieldLabel, Hint, inputClass } from "@/components/ui/Field";
import { PUBLIC_ROUTES } from "@/lib/constants";

export type ProfileToolTab = "weight" | "price" | "stainless" | "table";

const TABS: { key: ProfileToolTab; label: string; shortDesc: string }[] = [
  { key: "weight", label: "وزن پروفیل و قوطی", shortDesc: "مربع، مستطیل، سبک و لوله" },
  { key: "price", label: "محاسبه قیمت شاخه و کل", shortDesc: "هر کیلو، هر متر و هر شاخه" },
  { key: "stainless", label: "پروفیل استیل (۲۰۱/۳۰۴/۳۱۶)", shortDesc: "صنعتی، ضداسید و دکوراتیو" },
  { key: "table", label: "جدول وزن کارخانه‌ای", shortDesc: "سبک، قوطی، در و پنجره، استیل" },
];

function parseNum(raw: string): number {
  return Number(toEnglishDigits(raw ?? "").replace(/[,\s٬]/g, ""));
}

export function ProfileCalculatorSuite({
  initialTab = "weight",
  compact = false,
}: {
  initialTab?: ProfileToolTab;
  compact?: boolean;
}) {
  const [tab, setTab] = useState<ProfileToolTab>(initialTab);

  // تب ۱: وزن پروفیل و قوطی
  const [shape, setShape] = useState<"box" | "round">("box");
  const [pHeight, setPHeight] = useState("40");
  const [pWidth, setPWidth] = useState("40");
  const [pThickness, setPThickness] = useState("2");
  const [pDiameter, setPDiameter] = useState("60.3");
  const [pLength, setPLength] = useState("6000");
  const [pPieces, setPPieces] = useState("1");
  const [pDensity, setPDensity] = useState(String(DEFAULT_STEEL_DENSITY));

  // تب ۲: قیمت پروفیل
  const [prUnitWeight, setPrUnitWeight] = useState("14.32");
  const [prLength, setPrLength] = useState("6000");
  const [prPieces, setPrPieces] = useState("10");
  const [prPerKg, setPrPerKg] = useState("");
  const [prCuttingFee, setPrCuttingFee] = useState("0");

  // تب ۳: پروفیل استیل ۲۰۱ / ۳۰۴ / ۳۱۶
  const [stGrade, setStGrade] = useState<StainlessProfileGrade>("304");
  const [stHeight, setStHeight] = useState("40");
  const [stWidth, setStWidth] = useState("40");
  const [stThickness, setStThickness] = useState("1.5");
  const [stLength, setStLength] = useState("6000");
  const [stPieces, setStPieces] = useState("1");
  const [stPerKg, setStPerKg] = useState("");

  // تب ۴: فیلتر جدول وزن مرجع
  const [tableFilter, setTableFilter] = useState<string>("همه");

  const weightCalc = useMemo(() => {
    try {
      const lengthMm = parseNum(pLength);
      const thicknessMm = parseNum(pThickness);
      const pieces = parseNum(pPieces);
      const density = parseNum(pDensity);
      const res =
        shape === "box"
          ? hollowSectionWeight({
              heightMm: parseNum(pHeight),
              widthMm: parseNum(pWidth),
              thicknessMm,
              lengthMm,
              pieces,
              density,
            })
          : roundPipeWeight({
              outerDiameterMm: parseNum(pDiameter),
              thicknessMm,
              lengthMm,
              pieces,
              density,
            });
      return { data: res, error: null as string | null };
    } catch (err) {
      return {
        data: null,
        error: err instanceof CalcError ? err.message : "مقادیر واردشده را بررسی کنید.",
      };
    }
  }, [shape, pHeight, pWidth, pDiameter, pThickness, pLength, pPieces, pDensity]);

  const priceCalc = useMemo(() => {
    try {
      const unitWeightKg = parseNum(prUnitWeight);
      const lengthMm = parseNum(prLength);
      const pieces = parseNum(prPieces);
      const cuttingFeePerPiece = parseNum(prCuttingFee) || 0;
      const rateRaw = prPerKg.trim();
      if (!rateRaw) {
        return { data: null, error: null as string | null, waitingForRate: true };
      }
      const pricePerKg = parseNum(rateRaw);
      return {
        data: profilePriceEstimate({
          unitWeightKg,
          lengthMm,
          pieces,
          pricePerKg,
          cuttingFeePerPiece,
        }),
        error: null as string | null,
        waitingForRate: false,
      };
    } catch (err) {
      return {
        data: null,
        error: err instanceof CalcError ? err.message : "مقادیر قیمت یا وزن نامعتبر است.",
        waitingForRate: false,
      };
    }
  }, [prUnitWeight, prLength, prPieces, prPerKg, prCuttingFee]);

  const stainlessCalc = useMemo(() => {
    try {
      const weight = stainlessProfileWeight({
        grade: stGrade,
        heightMm: parseNum(stHeight),
        widthMm: parseNum(stWidth),
        thicknessMm: parseNum(stThickness),
        lengthMm: parseNum(stLength),
        pieces: parseNum(stPieces),
      });
      const rateVal = stPerKg.trim() ? parseNum(stPerKg) : null;
      const estimatedPrice =
        rateVal && Number.isFinite(rateVal) && rateVal > 0
          ? profilePriceEstimate({
              unitWeightKg: weight.unitWeightKg,
              lengthMm: parseNum(stLength),
              pieces: parseNum(stPieces),
              pricePerKg: rateVal,
            })
          : null;
      return { data: weight, price: estimatedPrice, error: null as string | null };
    } catch (err) {
      return {
        data: null,
        price: null,
        error: err instanceof CalcError ? err.message : "مشخصات پروفیل استیل را بررسی کنید.",
      };
    }
  }, [stGrade, stHeight, stWidth, stThickness, stLength, stPieces, stPerKg]);

  const filteredTableRows = useMemo(() => {
    if (tableFilter === "همه") return PROFILE_REFERENCE_ROWS;
    return PROFILE_REFERENCE_ROWS.filter((r) => r.family === tableFilter);
  }, [tableFilter]);

  const activePresetInfo = STAINLESS_PROFILE_PRESETS[stGrade];

  const quoteHref = useMemo(() => {
    const params = new URLSearchParams();
    if (tab === "weight") {
      const qty = Math.max(1, Math.round(parseNum(pPieces) || 1));
      const wText = weightCalc.data ? ` — وزن کل حدود ${weightCalc.data.weightKg.toFixed(1)} kg` : "";
      if (shape === "box") {
        params.set("productName", `قوطی پروفیل ${pHeight}×${pWidth} ضخامت ${pThickness}`);
        params.set("specs", `مقطع ${pHeight}×${pWidth} میلی‌متر، ضخامت ${pThickness} میل، طول ${pLength} میلی‌متر${wText}`);
      } else {
        params.set("productName", `لوله فولادی قطر ${pDiameter} ضخامت ${pThickness}`);
        params.set("specs", `قطر ${pDiameter} میلی‌متر، ضخامت ${pThickness} میل، طول ${pLength} میلی‌متر${wText}`);
      }
      params.set("qty", String(qty));
      params.set("unit", "شاخه");
    } else if (tab === "price") {
      const qty = Math.max(1, Math.round(parseNum(prPieces) || 1));
      params.set("productName", "پروفیل و قوطی فولادی");
      params.set("specs", `وزن هر شاخه ${prUnitWeight} kg، طول ${prLength} میلی‌متر، ${qty} شاخه`);
      params.set("qty", String(qty));
      params.set("unit", "شاخه");
    } else if (tab === "stainless") {
      const qty = Math.max(1, Math.round(parseNum(stPieces) || 1));
      const wText = stainlessCalc.data ? ` — وزن کل حدود ${stainlessCalc.data.weightKg.toFixed(1)} kg` : "";
      params.set("productName", `پروفیل استیل ${stGrade} سایز ${stHeight}×${stWidth}`);
      params.set("specs", `گرید ${stGrade}، مقطع ${stHeight}×${stWidth} میلی‌متر، ضخامت ${stThickness} میل، طول ${stLength} میلی‌متر${wText}`);
      params.set("qty", String(qty));
      params.set("unit", "شاخه");
    }
    return params.size ? `${PUBLIC_ROUTES.quote}?${params.toString()}` : PUBLIC_ROUTES.quote;
  }, [
    tab,
    shape,
    pHeight,
    pWidth,
    pDiameter,
    pThickness,
    pLength,
    pPieces,
    weightCalc.data,
    prUnitWeight,
    prLength,
    prPieces,
    stGrade,
    stHeight,
    stWidth,
    stThickness,
    stLength,
    stPieces,
    stainlessCalc.data,
  ]);

  return (
    <div className="rounded-xl border border-[#CFD2C8] bg-[#F0F0E9] p-4 sm:p-6">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="انتخاب ابزار محاسبه پروفیل">
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={`flex-1 min-w-[140px] rounded-lg border px-3 py-2.5 text-start transition-colors ${
                active
                  ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                  : "border-[#CFD2C8] bg-white text-[#111412] hover:border-[#24382F]"
              }`}
            >
              <span className="block text-xs font-bold">{item.label}</span>
              <span className={`mt-0.5 block text-[0.68rem] ${active ? "text-[#9BBE72]" : "text-[#545A56]"}`}>
                {item.shortDesc}
              </span>
            </button>
          );
        })}
      </div>

      {tab === "table" ? (
        <div className="mt-5 rounded-lg border border-[#CFD2C8] bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#111412]">
              <TableIcon className="h-4 w-4 text-[#24382F]" />
              <h2>جدول وزن مرجع پروفیل و قوطی (شاخه ۶ متری)</h2>
            </div>
            <div className="flex flex-wrap gap-1.5 text-2xs">
              {["همه", "پروفیل سبک", "قوطی ساختمانی و صنعتی", "درب و پنجره", "پروفیل استیل"].map((fam) => (
                <button
                  key={fam}
                  type="button"
                  onClick={() => setTableFilter(fam)}
                  className={`rounded border px-2.5 py-1 font-medium transition-colors ${
                    tableFilter === fam
                      ? "border-[#24382F] bg-[#24382F] text-white"
                      : "border-[#CFD2C8] bg-[#F0F0E9] text-[#343B36] hover:border-[#24382F]"
                  }`}
                >
                  {fam}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredTableRows.map((row) => (
              <div
                key={row.title}
                className="flex flex-col justify-between rounded-lg border border-[#CFD2C8] bg-[#FAFBF7] p-3.5"
              >
                <div>
                  <span className="text-[0.68rem] font-semibold text-[#2D4831]">{row.family}</span>
                  <h3 className="mt-1 text-xs font-bold text-[#111412]">{row.title}</h3>
                </div>
                <div className="mt-3 flex items-end justify-between border-t border-[#CFD2C8]/70 pt-2.5 text-xs tabular-nums">
                  <div>
                    <p className="font-bold text-[#111412]">هر شاخه: {formatNumber(row.barWeightKg, 2)} kg</p>
                    <p className="text-[0.68rem] text-[#545A56]">هر متر: {formatNumber(row.perMeterKg, 2)} kg/m</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      href={`${PUBLIC_ROUTES.quote}?productName=${encodeURIComponent(row.title)}&specs=${encodeURIComponent(`شاخه ۶ متری — وزن نظری حدود ${row.barWeightKg.toFixed(2)} کیلوگرم`)}&unit=${encodeURIComponent("شاخه")}`}
                      className="text-[0.7rem] font-bold text-[#111412] underline decoration-[#9BBE72] underline-offset-4 hover:text-[#2D4831]"
                    >
                      استعلام
                    </Link>
                    <Link
                      href={`/${row.slugHint}`}
                      className="text-[0.7rem] font-semibold text-[#2D4831] hover:underline"
                    >
                      مشخصات ←
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-[0.72rem] leading-6 text-[#545A56]">
            توجه: اعداد جدول فوق وزن نظری بر اساس ابعاد اسمی هستند و ممکن است با وزن باسکول کارخانه (به دلیل تلرانس
            ضخامت ورق و گردی گوشه) چند درصد اختلاف داشته باشند. برای وزن دقیق بار، هنگام استعلام نام کارخانه را مشخص کنید.
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-6 lg:grid-cols-12">
          <div className="min-w-0 rounded-lg border border-[#CFD2C8] bg-white p-4 sm:p-5 lg:col-span-7">
            {tab === "weight" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111412]">
                  <Scale className="h-4 w-4 text-[#24382F]" />
                  <h2>محاسبه‌گر وزن پروفیل، قوطی و لوله</h2>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setShape("box")}
                    className={`rounded border px-3 py-1.5 text-xs font-semibold ${
                      shape === "box"
                        ? "border-[#24382F] bg-[#24382F] text-white"
                        : "border-[#CFD2C8] bg-white text-[#343B36]"
                    }`}
                  >
                    قوطی مربع / مستطیل
                  </button>
                  <button
                    type="button"
                    onClick={() => setShape("round")}
                    className={`rounded border px-3 py-1.5 text-xs font-semibold ${
                      shape === "round"
                        ? "border-[#24382F] bg-[#24382F] text-white"
                        : "border-[#CFD2C8] bg-white text-[#343B36]"
                    }`}
                  >
                    پروفیل / لولهٔ گرد
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {shape === "box" ? (
                    <>
                      <div>
                        <FieldLabel htmlFor="p-height">ارتفاع مقطع (mm)</FieldLabel>
                        <input id="p-height" value={pHeight} onChange={(e) => setPHeight(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                      </div>
                      <div>
                        <FieldLabel htmlFor="p-width">عرض مقطع (mm)</FieldLabel>
                        <input id="p-width" value={pWidth} onChange={(e) => setPWidth(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                      </div>
                    </>
                  ) : (
                    <div className="sm:col-span-2">
                      <FieldLabel htmlFor="p-dia">قطر بیرونی (mm)</FieldLabel>
                      <input id="p-dia" value={pDiameter} onChange={(e) => setPDiameter(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                    </div>
                  )}
                  <div>
                    <FieldLabel htmlFor="p-thick">ضخامت ورق (mm)</FieldLabel>
                    <input id="p-thick" value={pThickness} onChange={(e) => setPThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="p-len">طول شاخه (mm)</FieldLabel>
                    <input id="p-len" value={pLength} onChange={(e) => setPLength(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="p-pieces">تعداد شاخه</FieldLabel>
                    <input id="p-pieces" value={pPieces} onChange={(e) => setPPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="p-density">جنس / چگالی (g/cm³)</FieldLabel>
                    <select id="p-density" value={pDensity} onChange={(e) => setPDensity(e.target.value)} className={inputClass}>
                      <option value="7.85">فولاد ساختمانی / سبک / استیل ۲۰۱ (۷٫۸۵)</option>
                      <option value="7.93">فولاد زنگ‌نزن استیل ۳۰۴ (۷٫۹۳)</option>
                      <option value="7.98">استیل ۳۱۶ ضداسید (۷٫۹۸)</option>
                    </select>
                  </div>
                </div>

                {shape === "box" && (
                  <div className="flex flex-wrap gap-1.5 text-[0.7rem]">
                    {[
                      { label: "قوطی ۲×۲ سبک (۲۰×۲۰×۰٫۹)", h: "20", w: "20", t: "0.9" },
                      { label: "قوطی ۴۰×۴۰×۲", h: "40", w: "40", t: "2" },
                      { label: "درب و پنجره ۳۰×۵۰×۱٫۵", h: "50", w: "30", t: "1.5" },
                      { label: "پروفیل ۸۰×۴۰×۳", h: "80", w: "40", t: "3" },
                    ].map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => {
                          setPHeight(preset.h);
                          setPWidth(preset.w);
                          setPThickness(preset.t);
                          setPLength("6000");
                        }}
                        className="rounded border border-[#CFD2C8] bg-[#F0F0E9] px-2.5 py-1 font-medium text-[#24382F] hover:border-[#24382F]"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === "price" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111412]">
                  <Coins className="h-4 w-4 text-[#24382F]" />
                  <h2>محاسبه‌گر قیمت هر شاخه، هر متر و کل سفارش پروفیل</h2>
                </div>
                <p className="text-xs leading-6 text-[#424744]">
                  پس از استعلام نرخ روز هر کیلوگرم، مبلغ را وارد کنید تا قیمت دقیق شاخه‌ای و هر متر محاسبه شود.
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="pr-weight">وزن یک شاخه (کیلوگرم)</FieldLabel>
                    <input id="pr-weight" value={prUnitWeight} onChange={(e) => setPrUnitWeight(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="pr-len">طول شاخه (mm)</FieldLabel>
                    <input id="pr-len" value={prLength} onChange={(e) => setPrLength(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="pr-pieces">تعداد شاخه</FieldLabel>
                    <input id="pr-pieces" value={prPieces} onChange={(e) => setPrPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="pr-kg">قیمت هر کیلوگرم (تومان)</FieldLabel>
                    <input id="pr-kg" value={prPerKg} onChange={(e) => setPrPerKg(e.target.value)} inputMode="numeric" dir="ltr" placeholder="نرخ روز از استعلام" className={inputClass} />
                  </div>
                  <div className="sm:col-span-2">
                    <FieldLabel htmlFor="pr-cut">هزینه برش یا خدمات هر شاخه (اختیاری - تومان)</FieldLabel>
                    <input id="pr-cut" value={prCuttingFee} onChange={(e) => setPrCuttingFee(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                    <Hint>در صورت خرید شاخهٔ استاندارد ۶ متری بدون برش، عدد ۰ بگذارید.</Hint>
                  </div>
                </div>
                {weightCalc.data && (
                  <button
                    type="button"
                    onClick={() => {
                      setPrUnitWeight(weightCalc.data!.unitWeightKg.toFixed(2));
                      setPrLength(pLength);
                    }}
                    className="rounded border border-[#24382F] bg-[#F0F0E9] px-3 py-1.5 text-[0.72rem] font-semibold text-[#24382F] hover:bg-[#24382F] hover:text-white"
                  >
                    انتقال وزن شاخه از تب وزن ({formatNumber(weightCalc.data.unitWeightKg, 2)} kg)
                  </button>
                )}
              </div>
            )}

            {tab === "stainless" && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-[#111412]">
                  <ShieldCheck className="h-4 w-4 text-[#24382F]" />
                  <h2>محاسبه‌گر وزن و قیمت پروفیل استیل (۲۰۱، ۳۰۴ و ۳۱۶)</h2>
                </div>
                <div>
                  <FieldLabel htmlFor="st-grade">گرید استیل</FieldLabel>
                  <select
                    id="st-grade"
                    value={stGrade}
                    onChange={(e) => setStGrade(e.target.value as StainlessProfileGrade)}
                    className={inputClass}
                  >
                    <option value="201">استیل ۲۰۱ (دکوراتیو / داخلی — چگالی ۷٫۸۵)</option>
                    <option value="304">استیل ۳۰۴ نگیر (ضدزنگ استاندارد — چگالی ۷٫۹۳)</option>
                    <option value="316">استیل ۳۱۶ نگیر (ضداسید و کلر — چگالی ۷٫۹۸)</option>
                  </select>
                  <p className="mt-1.5 text-[0.7rem] text-[#545A56]">{activePresetInfo.alloySummary}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <FieldLabel htmlFor="st-h">ارتفاع مقطع (mm)</FieldLabel>
                    <input id="st-h" value={stHeight} onChange={(e) => setStHeight(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="st-w">عرض مقطع (mm)</FieldLabel>
                    <input id="st-w" value={stWidth} onChange={(e) => setStWidth(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="st-t">ضخامت دیواره (mm)</FieldLabel>
                    <input id="st-t" value={stThickness} onChange={(e) => setStThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="st-l">طول شاخه (mm)</FieldLabel>
                    <input id="st-l" value={stLength} onChange={(e) => setStLength(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="st-p">تعداد شاخه</FieldLabel>
                    <input id="st-p" value={stPieces} onChange={(e) => setStPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                  </div>
                  <div>
                    <FieldLabel htmlFor="st-rate">نرخ هر کیلو (اختیاری - تومان)</FieldLabel>
                    <input id="st-rate" value={stPerKg} onChange={(e) => setStPerKg(e.target.value)} inputMode="numeric" dir="ltr" placeholder="جهت برآورد قیمت کل" className={inputClass} />
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 text-[0.7rem]">
                  {[
                    { label: "پروفیل استیل ۲۰×۲۰ (۱ میل)", h: "20", w: "20", t: "1" },
                    { label: "قوطی استیل ۴۰×۴۰ (۱٫۵ میل)", h: "40", w: "40", t: "1.5" },
                    { label: "پروفیل استیل ۳۰×۶۰ (۱٫۵ میل)", h: "60", w: "30", t: "1.5" },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        setStHeight(preset.h);
                        setStWidth(preset.w);
                        setStThickness(preset.t);
                      }}
                      className="rounded border border-[#CFD2C8] bg-[#F0F0E9] px-2.5 py-1 font-medium text-[#24382F] hover:border-[#24382F]"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* ستون نتایج */}
          <div className="flex min-w-0 flex-col justify-between rounded-lg bg-[#111412] p-5 text-[#F0F0E9] lg:col-span-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xs font-semibold text-[#9BBE72]">خروجی محاسبهٔ نظری</span>
                <Box className="h-4 w-4 text-[#9BBE72]" />
              </div>

              {tab === "weight" && (
                <div className="mt-4 space-y-3">
                  {weightCalc.error ? (
                    <p role="alert" className="text-xs text-red-300">{weightCalc.error}</p>
                  ) : weightCalc.data ? (
                    <>
                      <p className="text-3xl font-bold text-[#9BBE72] tabular-nums" dir="ltr">
                        {formatNumber(weightCalc.data.weightKg, 2)} <span className="text-sm font-normal text-[#F0F0E9]">kg</span>
                      </p>
                      <dl className="space-y-2 border-t border-[#343B36] pt-3 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">وزن یک شاخه</dt>
                          <dd>{formatNumber(weightCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">وزن هر متر</dt>
                          <dd>{formatNumber(weightCalc.data.perMeterKg, 2)} کیلوگرم</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">سطح مقطع فلز</dt>
                          <dd>{formatNumber(weightCalc.data.areaMm2, 1)} mm²</dd>
                        </div>
                      </dl>
                    </>
                  ) : null}
                </div>
              )}

              {tab === "price" && (
                <div className="mt-4 space-y-3">
                  {priceCalc.waitingForRate ? (
                    <p className="rounded border border-[#343B36] bg-[#181E1B] p-3 text-xs leading-6 text-[#CFD2C8]">
                      نرخ هر کیلوگرم را وارد کنید تا قیمت شاخه‌ای، متری و مبلغ کل سفارش برآورد شود.
                    </p>
                  ) : priceCalc.error ? (
                    <p role="alert" className="text-xs text-red-300">{priceCalc.error}</p>
                  ) : priceCalc.data ? (
                    <>
                      <p className="text-2xl font-bold text-[#9BBE72] tabular-nums">
                        {formatNumber(priceCalc.data.grandTotal)} <span className="text-xs font-normal text-[#F0F0E9]">تومان</span>
                      </p>
                      <dl className="space-y-2 border-t border-[#343B36] pt-3 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">قیمت هر شاخه</dt>
                          <dd>{formatNumber(priceCalc.data.pricePerBar)} تومان</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">قیمت هر متر</dt>
                          <dd>{formatNumber(priceCalc.data.pricePerMeter)} تومان</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">وزن کل سفارش</dt>
                          <dd>{formatNumber(priceCalc.data.totalWeightKg, 2)} کیلوگرم</dd>
                        </div>
                      </dl>
                    </>
                  ) : null}
                </div>
              )}

              {tab === "stainless" && (
                <div className="mt-4 space-y-3">
                  {stainlessCalc.error ? (
                    <p role="alert" className="text-xs text-red-300">{stainlessCalc.error}</p>
                  ) : stainlessCalc.data ? (
                    <>
                      <p className="text-3xl font-bold text-[#9BBE72] tabular-nums" dir="ltr">
                        {formatNumber(stainlessCalc.data.weightKg, 2)} <span className="text-sm font-normal text-[#F0F0E9]">kg</span>
                      </p>
                      <dl className="space-y-2 border-t border-[#343B36] pt-3 text-xs">
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">وزن هر شاخه</dt>
                          <dd>{formatNumber(stainlessCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">وزن هر متر</dt>
                          <dd>{formatNumber(stainlessCalc.data.perMeterKg, 2)} کیلوگرم</dd>
                        </div>
                        <div className="flex justify-between">
                          <dt className="text-[#858B87]">گرید و چگالی</dt>
                          <dd>استیل {stainlessCalc.data.grade} ({formatNumber(stainlessCalc.data.density, 2)})</dd>
                        </div>
                        {stainlessCalc.price ? (
                          <div className="flex justify-between border-t border-[#343B36] pt-2 text-[#9BBE72]">
                            <dt>برآورد قیمت کل</dt>
                            <dd>{formatNumber(stainlessCalc.price.grandTotal)} تومان</dd>
                          </div>
                        ) : null}
                      </dl>
                      <p className="text-[0.7rem] leading-5 text-[#CFD2C8]">{stainlessCalc.data.corrosionNote}</p>
                    </>
                  ) : null}
                </div>
              )}
            </div>

            <div className="mt-5 border-t border-[#343B36] pt-4">
              <p className="text-[0.68rem] leading-5 text-[#858B87]">
                مبنای محاسبه وزن نظری با فرمول استاندارد سطح مقطع است و وزن باسکول کارخانه به دلیل تلرانس و گردی گوشه
                ممکن است متفاوت باشد.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Link
                  href={quoteHref}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-[#9BBE72] px-3 py-2 text-xs font-bold text-[#111412] hover:bg-[#8AB05F]"
                >
                  استعلام قیمت روز پروفیل
                  <ArrowLeft className="h-3.5 w-3.5" />
                </Link>
                {!compact ? (
                  <Link
                    href={PUBLIC_ROUTES.sheetCalculator}
                    className="inline-flex items-center justify-center rounded-md border border-[#343B36] px-3 py-2 text-xs text-[#CFD2C8] hover:border-[#9BBE72]"
                  >
                    محاسبه‌گر ورق
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
