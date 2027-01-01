"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Calculator as CalcIcon, ArrowLeft, Layers, ShieldCheck, Ruler, Coins, Home } from "lucide-react";
import {
  CalcError,
  METAL_PRESETS,
  flashingEstimate,
  galvanizedSheetWeight,
  roofingSheetEstimate,
  sheetPriceEstimate,
  sheetWeight,
  stainlessSheetWeight,
  type MetalPresetKey,
  type StainlessGrade,
} from "@/lib/calc/steel";
import { formatNumber, toEnglishDigits } from "@/lib/format";
import { FieldLabel, Hint, inputClass } from "@/components/ui/Field";
import { PUBLIC_ROUTES } from "@/lib/constants";

export type SheetToolTab = "weight" | "price" | "galvanized" | "stainless" | "roofing" | "flashing";

const TABS: { key: SheetToolTab; label: string; shortDesc: string }[] = [
  { key: "weight", label: "وزن ورق فولادی", shortDesc: "سیاه، روغنی، اسیدشویی" },
  { key: "price", label: "محاسبه قیمت ورق", shortDesc: "بر اساس وزن و نرخ روز" },
  { key: "galvanized", label: "ورق گالوانیزه", shortDesc: "وزن پایه + پوشش روی" },
  { key: "stainless", label: "ورق استیل", shortDesc: "۳۰۴ نگیر، ۳۱۶ و ۴۳۰ بگیر" },
  { key: "roofing", label: "ورق شیروانی و سقفی", shortDesc: "تعداد ورق ۶ متری و وزن" },
  { key: "flashing", label: "ورق فلاشینگ", shortDesc: "عرض بازشده، مساحت و وزن" },
];

function parseNum(raw: string): number {
  return Number(toEnglishDigits(raw ?? "").replace(/[,\s٬]/g, ""));
}

export function SheetCalculatorSuite({
  initialTab = "weight",
  compact = false,
}: {
  initialTab?: SheetToolTab;
  compact?: boolean;
}) {
  const [tab, setTab] = useState<SheetToolTab>(initialTab);

  // ۱) وزن ورق عمومی
  const [metalKey, setMetalKey] = useState<MetalPresetKey>("carbon_steel");
  const [wWidth, setWWidth] = useState("1250");
  const [wLength, setWLength] = useState("2500");
  const [wThickness, setWThickness] = useState("2");
  const [wPieces, setWPieces] = useState("1");

  // ۲) قیمت ورق
  const [pWeight, setPWeight] = useState("49.06");
  const [pRatePerKg, setPRatePerKg] = useState("");
  const [pPieces, setPPieces] = useState("1");
  const [pCutFee, setPCutFee] = useState("0");

  // ۳) گالوانیزه
  const [gWidth, setGWidth] = useState("1000");
  const [gLength, setGLength] = useState("6000");
  const [gThickness, setGThickness] = useState("0.5");
  const [gZinc, setGZinc] = useState("120");
  const [gPieces, setGPieces] = useState("1");

  // ۴) استیل
  const [sGrade, setSGrade] = useState<StainlessGrade>("304");
  const [sWidth, setSWidth] = useState("1000");
  const [sLength, setSLength] = useState("2000");
  const [sThickness, setSThickness] = useState("1");
  const [sPieces, setSPieces] = useState("1");

  // ۵) شیروانی سقفی
  const [rRoofW, setRRoofW] = useState("10");
  const [rSlopeL, setRSlopeL] = useState("6");
  const [rRawW, setRRawW] = useState("1250");
  const [rEffW, setREffW] = useState("1000");
  const [rSheetL, setRSheetL] = useState("6000");
  const [rThickness, setRThickness] = useState("0.5");

  // ۶) فلاشینگ
  const [fLegA, setFLegA] = useState("50");
  const [fLegB, setFLegB] = useState("250");
  const [fLegC, setFLegC] = useState("80");
  const [fLegD, setFLegD] = useState("20");
  const [fLength, setFLength] = useState("2000");
  const [fThickness, setFThickness] = useState("1");
  const [fPieces, setFPieces] = useState("10");

  const weightCalc = useMemo(() => {
    try {
      const preset = METAL_PRESETS[metalKey];
      return {
        data: sheetWeight({
          widthMm: parseNum(wWidth),
          lengthMm: parseNum(wLength),
          thicknessMm: parseNum(wThickness),
          pieces: parseNum(wPieces) || 1,
          density: preset.density,
        }),
        preset,
        error: null as string | null,
      };
    } catch (e) {
      return {
        data: null,
        preset: METAL_PRESETS[metalKey],
        error: e instanceof CalcError ? e.message : "ورودی‌ها را بررسی کنید.",
      };
    }
  }, [metalKey, wWidth, wLength, wThickness, wPieces]);

  const priceCalc = useMemo(() => {
    const rate = parseNum(pRatePerKg);
    if (!pRatePerKg.trim() || !Number.isFinite(rate) || rate <= 0) {
      return { data: null, error: null as string | null, waitingForRate: true };
    }
    try {
      return {
        data: sheetPriceEstimate({
          weightKg: parseNum(pWeight),
          pricePerKg: rate,
          pieces: parseNum(pPieces) || 1,
          cuttingFeePerPiece: parseNum(pCutFee) || 0,
        }),
        error: null as string | null,
        waitingForRate: false,
      };
    } catch (e) {
      return {
        data: null,
        error: e instanceof CalcError ? e.message : "ورودی‌ها را بررسی کنید.",
        waitingForRate: false,
      };
    }
  }, [pWeight, pRatePerKg, pPieces, pCutFee]);

  const galvanizedCalc = useMemo(() => {
    try {
      return {
        data: galvanizedSheetWeight({
          widthMm: parseNum(gWidth),
          lengthMm: parseNum(gLength),
          thicknessMm: parseNum(gThickness),
          zincCoatingGm2: parseNum(gZinc),
          pieces: parseNum(gPieces) || 1,
        }),
        error: null as string | null,
      };
    } catch (e) {
      return { data: null, error: e instanceof CalcError ? e.message : "ورودی‌ها را بررسی کنید." };
    }
  }, [gWidth, gLength, gThickness, gZinc, gPieces]);

  const stainlessCalc = useMemo(() => {
    try {
      return {
        data: stainlessSheetWeight({
          grade: sGrade,
          widthMm: parseNum(sWidth),
          lengthMm: parseNum(sLength),
          thicknessMm: parseNum(sThickness),
          pieces: parseNum(sPieces) || 1,
        }),
        error: null as string | null,
      };
    } catch (e) {
      return { data: null, error: e instanceof CalcError ? e.message : "ورودی‌ها را بررسی کنید." };
    }
  }, [sGrade, sWidth, sLength, sThickness, sPieces]);

  const roofingCalc = useMemo(() => {
    try {
      return {
        data: roofingSheetEstimate({
          roofWidthM: parseNum(rRoofW),
          roofSlopeLengthM: parseNum(rSlopeL),
          rawCoilWidthMm: parseNum(rRawW),
          effectiveCoverWidthMm: parseNum(rEffW),
          sheetLengthMm: parseNum(rSheetL),
          thicknessMm: parseNum(rThickness),
        }),
        error: null as string | null,
      };
    } catch (e) {
      return { data: null, error: e instanceof CalcError ? e.message : "ورودی‌ها را بررسی کنید." };
    }
  }, [rRoofW, rSlopeL, rRawW, rEffW, rSheetL, rThickness]);

  const flashingCalc = useMemo(() => {
    const girth = (parseNum(fLegA) || 0) + (parseNum(fLegB) || 0) + (parseNum(fLegC) || 0) + (parseNum(fLegD) || 0);
    try {
      return {
        girth,
        data: flashingEstimate({
          girthMm: girth,
          lengthMm: parseNum(fLength),
          thicknessMm: parseNum(fThickness),
          pieces: parseNum(fPieces) || 1,
        }),
        error: null as string | null,
      };
    } catch (e) {
      return {
        girth,
        data: null,
        error: e instanceof CalcError ? e.message : "ورودی‌ها را بررسی کنید.",
      };
    }
  }, [fLegA, fLegB, fLegC, fLegD, fLength, fThickness, fPieces]);

  const quoteHref = useMemo(() => {
    const params = new URLSearchParams();
    switch (tab) {
      case "weight": {
        const preset = METAL_PRESETS[metalKey];
        const qty = Math.max(1, Math.round(parseNum(wPieces) || 1));
        const wText = weightCalc.data ? ` — وزن کل حدود ${weightCalc.data.weightKg.toFixed(1)} kg` : "";
        params.set("productName", `${preset.label} ضخامت ${wThickness} میل`);
        params.set("specs", `ابعاد ${wWidth}×${wLength} میلی‌متر، ضخامت ${wThickness} میل${wText}`);
        params.set("qty", String(qty));
        params.set("unit", "برگ");
        break;
      }
      case "price": {
        const qty = Math.max(1, Math.round(parseNum(pPieces) || 1));
        params.set("productName", "ورق فولادی");
        params.set("specs", `وزن کل حدود ${pWeight} کیلوگرم، ${qty} برگ`);
        params.set("qty", String(qty));
        params.set("unit", "برگ");
        break;
      }
      case "galvanized": {
        const qty = Math.max(1, Math.round(parseNum(gPieces) || 1));
        const wText = galvanizedCalc.data ? ` — وزن کل حدود ${galvanizedCalc.data.weightKg.toFixed(1)} kg` : "";
        params.set("productName", `ورق گالوانیزه ${gThickness} میل`);
        params.set("specs", `ابعاد ${gWidth}×${gLength} میلی‌متر، پوشش روی ${gZinc} گرم${wText}`);
        params.set("qty", String(qty));
        params.set("unit", "برگ");
        break;
      }
      case "stainless": {
        const qty = Math.max(1, Math.round(parseNum(sPieces) || 1));
        const wText = stainlessCalc.data ? ` — وزن کل حدود ${stainlessCalc.data.weightKg.toFixed(1)} kg` : "";
        params.set("productName", `ورق استیل گرید ${sGrade}`);
        params.set("specs", `ابعاد ${sWidth}×${sLength} میلی‌متر، ضخامت ${sThickness} میل${wText}`);
        params.set("qty", String(qty));
        params.set("unit", "برگ");
        break;
      }
      case "roofing": {
        const qty = roofingCalc.data ? Math.max(1, roofingCalc.data.sheetCount) : 1;
        const wText = roofingCalc.data ? ` — وزن کل حدود ${roofingCalc.data.totalWeightKg.toFixed(1)} kg` : "";
        params.set("productName", `ورق شیروانی ضخامت ${rThickness} میل`);
        params.set("specs", `پوشش سقف ${rRoofW}×${rSlopeL} متر، رول ${rRawW}، طول برگ ${rSheetL} میلی‌متر${wText}`);
        params.set("qty", String(qty));
        params.set("unit", "برگ");
        break;
      }
      case "flashing": {
        const qty = Math.max(1, Math.round(parseNum(fPieces) || 1));
        const wText = flashingCalc.data ? ` — وزن کل حدود ${flashingCalc.data.totalWeightKg.toFixed(1)} kg` : "";
        params.set("productName", `ورق فلاشینگ ضخامت ${fThickness} میل`);
        params.set("specs", `عرض بازشده ${flashingCalc.girth} میلی‌متر، طول شاخه ${fLength} میلی‌متر${wText}`);
        params.set("qty", String(qty));
        params.set("unit", "شاخه");
        break;
      }
    }
    return `${PUBLIC_ROUTES.quote}?${params.toString()}`;
  }, [
    tab,
    metalKey,
    wThickness,
    wWidth,
    wLength,
    wPieces,
    weightCalc.data,
    pWeight,
    pPieces,
    gThickness,
    gWidth,
    gLength,
    gZinc,
    gPieces,
    galvanizedCalc.data,
    sGrade,
    sWidth,
    sLength,
    sThickness,
    sPieces,
    stainlessCalc.data,
    rRoofW,
    rSlopeL,
    rRawW,
    rSheetL,
    rThickness,
    roofingCalc.data,
    fThickness,
    fLength,
    fPieces,
    flashingCalc.girth,
    flashingCalc.data,
  ]);

  return (
    <div className="space-y-6">
      {/* نوار تب‌های محاسبه‌گر */}
      <div
        role="tablist"
        aria-label="انتخاب ابزار محاسباتی ورق"
        className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6"
      >
        {TABS.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.key)}
              className={`flex flex-col items-start rounded-md border px-3 py-2.5 text-start transition-colors ${
                active
                  ? "border-[#1E2228] bg-[#15181C] text-[#F4F4F2]"
                  : "border-[#CDD1D6] bg-white text-[#353B43] hover:border-[#1E2228]"
              }`}
            >
              <span className="text-xs font-bold">{item.label}</span>
              <span className={`mt-0.5 text-[0.68rem] ${active ? "text-[#F26B1D]" : "text-[#5B6470]"}`}>
                {item.shortDesc}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* ورودی‌ها */}
        <div className="rounded-md border border-[#CDD1D6] bg-[#FFFFFF] p-5 lg:col-span-7">
          {tab === "weight" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15181C]">
                <Layers className="h-4 w-4 text-[#1E2228]" />
                <h2>محاسبه‌گر وزن ورق فولادی (بر اساس چگالی متریال)</h2>
              </div>
              <div>
                <FieldLabel htmlFor="w-metal">جنس و آلیاژ ورق</FieldLabel>
                <select
                  id="w-metal"
                  value={metalKey}
                  onChange={(e) => setMetalKey(e.target.value as MetalPresetKey)}
                  className={inputClass}
                >
                  {Object.values(METAL_PRESETS).map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label} — چگالی {formatNumber(m.density, 2)}
                    </option>
                  ))}
                </select>
                <Hint>{weightCalc.preset.note}</Hint>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="w-thick">ضخامت (mm)</FieldLabel>
                  <input id="w-thick" value={wThickness} onChange={(e) => setWThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="w-pieces">تعداد برگ</FieldLabel>
                  <input id="w-pieces" value={wPieces} onChange={(e) => setWPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="w-width">عرض ورق (mm)</FieldLabel>
                  <input id="w-width" value={wWidth} onChange={(e) => setWWidth(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="w-len">طول ورق (mm)</FieldLabel>
                  <input id="w-len" value={wLength} onChange={(e) => setWLength(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-[0.72rem]">
                <span className="text-[#474E58]">ابعاد آماده:</span>
                {[
                  { label: "۲ میل (۱۲۵۰×۲۵۰۰)", w: "1250", l: "2500", t: "2" },
                  { label: "۱ میل (۱۰۰۰×۲۰۰۰)", w: "1000", l: "2000", t: "1" },
                  { label: "۳ میل (۱۲۵۰×۲۵۰۰)", w: "1250", l: "2500", t: "3" },
                  { label: "۱۰ میل (۱۵۰۰×۶۰۰۰)", w: "1500", l: "6000", t: "10" },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setWWidth(preset.w);
                      setWLength(preset.l);
                      setWThickness(preset.t);
                    }}
                    className="rounded border border-[#CDD1D6] bg-white px-2.5 py-1 text-[#1E2228] hover:border-[#1E2228]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "price" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15181C]">
                <Coins className="h-4 w-4 text-[#1E2228]" />
                <h2>محاسبه‌گر قیمت کل ورق بر اساس وزن و نرخ روز</h2>
              </div>
              <p className="text-xs leading-6 text-[#474E58]">
                وزن کل سفارش (یا وزن به‌دست‌آمده از تب قبل) و نرخ هر کیلوگرم اعلامی روز را وارد کنید تا ارزش کل
                ورق و هزینهٔ احتمالی برش محاسبه شود.
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="p-weight">وزن کل ورق (kg)</FieldLabel>
                  <input id="p-weight" value={pWeight} onChange={(e) => setPWeight(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="p-rate">قیمت هر کیلوگرم (تومان)</FieldLabel>
                  <input
                    id="p-rate"
                    value={pRatePerKg}
                    onChange={(e) => setPRatePerKg(e.target.value)}
                    placeholder="نرخ استعلامی هر کیلو"
                    inputMode="numeric"
                    dir="ltr"
                    className={inputClass}
                  />
                </div>
                <div>
                  <FieldLabel htmlFor="p-pieces">تعداد برگ</FieldLabel>
                  <input id="p-pieces" value={pPieces} onChange={(e) => setPPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="p-cut">اجرت برش/خدمات هر برگ (تومان - اختیاری)</FieldLabel>
                  <input id="p-cut" value={pCutFee} onChange={(e) => setPCutFee(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {tab === "galvanized" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15181C]">
                <ShieldCheck className="h-4 w-4 text-[#1E2228]" />
                <h2>محاسبه‌گر وزن ورق گالوانیزه (ساده و ۶ متری)</h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="g-thick">ضخامت (mm)</FieldLabel>
                  <input id="g-thick" value={gThickness} onChange={(e) => setGThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="g-zinc">وزن پوشش روی (g/m²)</FieldLabel>
                  <select id="g-zinc" value={gZinc} onChange={(e) => setGZinc(e.target.value)} className={inputClass}>
                    <option value="100">۱۰۰ گرم بر متر مربع (سبک)</option>
                    <option value="120">۱۲۰ گرم بر متر مربع (رایج ساختمانی)</option>
                    <option value="180">۱۸۰ گرم بر متر مربع (سقفی و کانال)</option>
                    <option value="220">۲۲۰ گرم بر متر مربع (مرطوب / سنگین)</option>
                    <option value="275">۲۷۵ گرم بر متر مربع (صنعتی سنگین)</option>
                  </select>
                </div>
                <div>
                  <FieldLabel htmlFor="g-width">عرض ورق (mm)</FieldLabel>
                  <input id="g-width" value={gWidth} onChange={(e) => setGWidth(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="g-len">طول ورق (mm)</FieldLabel>
                  <input id="g-len" value={gLength} onChange={(e) => setGLength(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="g-pieces">تعداد شیت / برگ</FieldLabel>
                  <input id="g-pieces" value={gPieces} onChange={(e) => setGPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
              </div>
              <div className="flex flex-wrap gap-2 text-[0.72rem]">
                <span className="text-[#474E58]">شیت‌های پرتکرار:</span>
                {[
                  { label: "گالوانیزه ۶ متری ۰٫۵ میل", w: "1000", l: "6000", t: "0.5" },
                  { label: "گالوانیزه ۱ میل (۱۲۵۰×۲۵۰۰)", w: "1250", l: "2500", t: "1" },
                  { label: "گالوانیزه ۶ متری ۱ میل", w: "1250", l: "6000", t: "1" },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setGWidth(preset.w);
                      setGLength(preset.l);
                      setGThickness(preset.t);
                    }}
                    className="rounded border border-[#CDD1D6] bg-white px-2.5 py-1 text-[#1E2228] hover:border-[#1E2228]"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {tab === "stainless" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15181C]">
                <ShieldCheck className="h-4 w-4 text-[#1E2228]" />
                <h2>محاسبه‌گر وزن ورق استیل (نگیر ۳۰۴/۳۱۶ و بگیر ۴۳۰)</h2>
              </div>
              <div>
                <FieldLabel htmlFor="s-grade">انتخاب گرید استیل</FieldLabel>
                <select
                  id="s-grade"
                  value={sGrade}
                  onChange={(e) => setSGrade(e.target.value as StainlessGrade)}
                  className={inputClass}
                >
                  <option value="304">استیل ۳۰۴ نگیر (غیرمغناطیسی — چگالی ۷٫۹۳)</option>
                  <option value="316">استیل ۳۱۶ نگیر اسیدپروف (غیرمغناطیسی — چگالی ۷٫۹۸)</option>
                  <option value="430">استیل ۴۳۰ بگیر (مغناطیسی — چگالی ۷٫۷۵)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="s-thick">ضخامت (mm)</FieldLabel>
                  <input id="s-thick" value={sThickness} onChange={(e) => setSThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="s-pieces">تعداد برگ</FieldLabel>
                  <input id="s-pieces" value={sPieces} onChange={(e) => setSPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="s-width">عرض ورق (mm)</FieldLabel>
                  <input id="s-width" value={sWidth} onChange={(e) => setSWidth(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="s-len">طول ورق (mm)</FieldLabel>
                  <input id="s-len" value={sLength} onChange={(e) => setSLength(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {tab === "roofing" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15181C]">
                <Home className="h-4 w-4 text-[#1E2228]" />
                <h2>محاسبه‌گر ورق شیروانی، کرکره و سقفی (تعداد شیت و وزن)</h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="r-w">عرض سقف (متر)</FieldLabel>
                  <input id="r-w" value={rRoofW} onChange={(e) => setRRoofW(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="r-l">طول شیب سقف (متر)</FieldLabel>
                  <input id="r-l" value={rSlopeL} onChange={(e) => setRSlopeL(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="r-eff">عرض مفید پوشش پس از همپوشانی (mm)</FieldLabel>
                  <select id="r-eff" value={rEffW} onChange={(e) => setREffW(e.target.value)} className={inputClass}>
                    <option value="1000">۱۰۰۰ میلی‌متر (رول ۱۲۵۰ کرکره/ذوزنقه)</option>
                    <option value="830">۸۳۰ میلی‌متر (رول ۱۰۰۰ سینوسی)</option>
                    <option value="900">۹۰۰ میلی‌متر (رول ۱۲۵۰ طرح سفال)</option>
                  </select>
                </div>
                <div>
                  <FieldLabel htmlFor="r-raw">عرض رول خام قبل از فرمینگ (mm)</FieldLabel>
                  <select id="r-raw" value={rRawW} onChange={(e) => setRRawW(e.target.value)} className={inputClass}>
                    <option value="1250">۱۲۵۰ میلی‌متر</option>
                    <option value="1000">۱۰۰۰ میلی‌متر</option>
                  </select>
                </div>
                <div>
                  <FieldLabel htmlFor="r-sl">طول هر برگ شیروانی (mm)</FieldLabel>
                  <input id="r-sl" value={rSheetL} onChange={(e) => setRSheetL(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="r-thick">ضخامت ورق رنگی / گالوانیزه (mm)</FieldLabel>
                  <input id="r-thick" value={rThickness} onChange={(e) => setRThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
              </div>
            </div>
          )}

          {tab === "flashing" && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#15181C]">
                <Ruler className="h-4 w-4 text-[#1E2228]" />
                <h2>محاسبه‌گر ورق فلاشینگ دیوار، نما و جان‌پناه</h2>
              </div>
              <p className="text-xs leading-6 text-[#474E58]">
                ابعاد هر ضلع خم فلاشینگ (از لبهٔ آب‌چکان تا رویه و برگشت دیوار) را به میلی‌متر وارد کنید تا عرض بازشده
                (گستردهٔ ورق) و وزن کل محاسبه شود.
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <FieldLabel htmlFor="f-a">ضلع ۱ / آب‌چکان (mm)</FieldLabel>
                  <input id="f-a" value={fLegA} onChange={(e) => setFLegA(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="f-b">ضلع ۲ / رویه (mm)</FieldLabel>
                  <input id="f-b" value={fLegB} onChange={(e) => setFLegB(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="f-c">ضلع ۳ / پیشانی (mm)</FieldLabel>
                  <input id="f-c" value={fLegC} onChange={(e) => setFLegC(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="f-d">ضلع ۴ / لبه (mm)</FieldLabel>
                  <input id="f-d" value={fLegD} onChange={(e) => setFLegD(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <FieldLabel htmlFor="f-len">طول هر شاخه (mm)</FieldLabel>
                  <select id="f-len" value={fLength} onChange={(e) => setFLength(e.target.value)} className={inputClass}>
                    <option value="2000">۲۰۰۰ میلی‌متر (۲ متر)</option>
                    <option value="2500">۲۵۰۰ میلی‌متر (۲٫۵ متر)</option>
                    <option value="3000">۳۰۰۰ میلی‌متر (۳ متر)</option>
                  </select>
                </div>
                <div>
                  <FieldLabel htmlFor="f-thick">ضخامت ورق (mm)</FieldLabel>
                  <input id="f-thick" value={fThickness} onChange={(e) => setFThickness(e.target.value)} inputMode="decimal" dir="ltr" className={inputClass} />
                </div>
                <div>
                  <FieldLabel htmlFor="f-pieces">تعداد شاخه</FieldLabel>
                  <input id="f-pieces" value={fPieces} onChange={(e) => setFPieces(e.target.value)} inputMode="numeric" dir="ltr" className={inputClass} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* پنل خروجی و نتیجه */}
        <div className="rounded-md border border-[#353B43] bg-[#15181C] p-5 text-[#F4F4F2] lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#353B43] pb-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F26B1D]">
              <CalcIcon className="h-3.5 w-3.5" />
              خروجی محاسبهٔ فنی
            </span>
            <span className="font-mono text-[0.68rem] text-[#858D97]">THEORETICAL ESTIMATE</span>
          </div>

          {tab === "weight" && (
            <div className="mt-4 space-y-3">
              {weightCalc.error ? (
                <p role="alert" className="text-xs text-red-300">{weightCalc.error}</p>
              ) : weightCalc.data ? (
                <>
                  <p className="text-3xl font-bold text-[#F26B1D] tabular-nums" dir="ltr">
                    {formatNumber(weightCalc.data.weightKg, 2)} <span className="text-sm font-normal text-[#F4F4F2]">kg</span>
                  </p>
                  <dl className="space-y-2 border-t border-[#353B43] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">وزن هر برگ</dt>
                      <dd>{formatNumber(weightCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">چگالی مبنا</dt>
                      <dd>{formatNumber(weightCalc.preset.density, 2)} g/cm³</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">متراژ سطح کل</dt>
                      <dd>{formatNumber((parseNum(wWidth) * parseNum(wLength) * (parseNum(wPieces) || 1)) / 1_000_000, 2)} m²</dd>
                    </div>
                  </dl>
                </>
              ) : null}
            </div>
          )}

          {tab === "price" && (
            <div className="mt-4 space-y-3">
              {priceCalc.waitingForRate ? (
                <p className="rounded border border-[#353B43] bg-[#1E2228] p-3 text-xs leading-6 text-[#CDD1D6]">
                  برای محاسبهٔ مبلغ تخمینی، قیمت هر کیلوگرم (بر اساس استعلام روز) را در فیلد مقابل وارد کنید.
                </p>
              ) : priceCalc.error ? (
                <p role="alert" className="text-xs text-red-300">{priceCalc.error}</p>
              ) : priceCalc.data ? (
                <>
                  <p className="text-2xl font-bold text-[#F26B1D] tabular-nums">
                    {formatNumber(priceCalc.data.grandTotal)} <span className="text-xs font-normal text-[#F4F4F2]">تومان</span>
                  </p>
                  <dl className="space-y-2 border-t border-[#353B43] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">ارزش متریال</dt>
                      <dd>{formatNumber(priceCalc.data.materialCost)} تومان</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">هزینه برش/خدمات</dt>
                      <dd>{formatNumber(priceCalc.data.cuttingFeeTotal)} تومان</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">میانگین هر برگ</dt>
                      <dd>{formatNumber(priceCalc.data.costPerPiece)} تومان</dd>
                    </div>
                  </dl>
                </>
              ) : null}
            </div>
          )}

          {tab === "galvanized" && (
            <div className="mt-4 space-y-3">
              {galvanizedCalc.error ? (
                <p role="alert" className="text-xs text-red-300">{galvanizedCalc.error}</p>
              ) : galvanizedCalc.data ? (
                <>
                  <p className="text-3xl font-bold text-[#F26B1D] tabular-nums" dir="ltr">
                    {formatNumber(galvanizedCalc.data.weightKg, 2)} <span className="text-sm font-normal text-[#F4F4F2]">kg</span>
                  </p>
                  <dl className="space-y-2 border-t border-[#353B43] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">وزن هر شیت / برگ</dt>
                      <dd>{formatNumber(galvanizedCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">ورق پایه فولادی</dt>
                      <dd>{formatNumber(galvanizedCalc.data.baseWeightKg, 2)} کیلوگرم</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">جرم پوشش روی (Z)</dt>
                      <dd>{formatNumber(galvanizedCalc.data.zincWeightKg, 2)} کیلوگرم</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">مساحت کل</dt>
                      <dd>{formatNumber(galvanizedCalc.data.areaM2, 2)} m²</dd>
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
                  <p className="text-3xl font-bold text-[#F26B1D] tabular-nums" dir="ltr">
                    {formatNumber(stainlessCalc.data.weightKg, 2)} <span className="text-sm font-normal text-[#F4F4F2]">kg</span>
                  </p>
                  <dl className="space-y-2 border-t border-[#353B43] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">وزن هر برگ</dt>
                      <dd>{formatNumber(stainlessCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">رفتار مغناطیسی</dt>
                      <dd>{stainlessCalc.data.magnetic ? "بگیر (جذب آهنربا)" : "نگیر (غیرمغناطیسی)"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">چگالی استاندارد</dt>
                      <dd>{formatNumber(stainlessCalc.data.density, 2)} g/cm³</dd>
                    </div>
                  </dl>
                </>
              ) : null}
            </div>
          )}

          {tab === "roofing" && (
            <div className="mt-4 space-y-3">
              {roofingCalc.error ? (
                <p role="alert" className="text-xs text-red-300">{roofingCalc.error}</p>
              ) : roofingCalc.data ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-2xl font-bold text-[#F26B1D] tabular-nums">
                      {formatNumber(roofingCalc.data.sheetCount)} برگ ورق
                    </p>
                    <p className="text-base font-bold text-[#F4F4F2] tabular-nums" dir="ltr">
                      {formatNumber(roofingCalc.data.totalWeightKg, 1)} kg
                    </p>
                  </div>
                  <dl className="space-y-2 border-t border-[#353B43] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">تعداد ردیف عرضی × طولی</dt>
                      <dd>
                        {formatNumber(roofingCalc.data.columnsAcross)} × {formatNumber(roofingCalc.data.rowsAlongSlope)}
                      </dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">مساحت خالص سقف</dt>
                      <dd>{formatNumber(roofingCalc.data.roofAreaM2, 1)} m²</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">مساحت ورق مصرفی (با همپوشانی)</dt>
                      <dd>{formatNumber(roofingCalc.data.orderedAreaM2, 1)} m²</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">وزن هر شیت</dt>
                      <dd>{formatNumber(roofingCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                    </div>
                  </dl>
                </>
              ) : null}
            </div>
          )}

          {tab === "flashing" && (
            <div className="mt-4 space-y-3">
              {flashingCalc.error ? (
                <p role="alert" className="text-xs text-red-300">{flashingCalc.error}</p>
              ) : flashingCalc.data ? (
                <>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-2xl font-bold text-[#F26B1D] tabular-nums" dir="ltr">
                      {formatNumber(flashingCalc.data.totalWeightKg, 2)} kg
                    </p>
                    <p className="text-xs text-[#CDD1D6]">
                      عرض بازشده: {formatNumber(flashingCalc.girth)} میلی‌متر
                    </p>
                  </div>
                  <dl className="space-y-2 border-t border-[#353B43] pt-3 text-xs">
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">وزن هر شاخه فلاشینگ</dt>
                      <dd>{formatNumber(flashingCalc.data.unitWeightKg, 2)} کیلوگرم</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">مساحت هر شاخه</dt>
                      <dd>{formatNumber(flashingCalc.data.areaPerPieceM2, 2)} m²</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-[#858D97]">مساحت کل شاخه‌ها</dt>
                      <dd>{formatNumber(flashingCalc.data.totalAreaM2, 2)} m²</dd>
                    </div>
                  </dl>
                </>
              ) : null}
            </div>
          )}

          <div className="mt-5 border-t border-[#353B43] pt-4">
            <Link
              href={quoteHref}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-[#F26B1D] px-4 py-2.5 text-xs font-bold text-[#15181C] transition-colors hover:bg-[#FF8A3D]"
            >
              <span>دریافت استعلام قیمت و پیش‌فاکتور این مشخصات</span>
              <ArrowLeft className="h-3.5 w-3.5" />
            </Link>
            {!compact ? (
              <p className="mt-3 text-[0.68rem] leading-5 text-[#858D97]">
                توجه: تمامی مقادیر وزن نظری بر اساس ابعاد اسمی محاسبه می‌شوند؛ مبنای تسویهٔ مالی در بازار آهن وزن باسکول است.
              </p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
