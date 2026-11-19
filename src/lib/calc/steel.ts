/**
 * محاسبهٔ وزن نظری فولاد
 * مبنا: سطح مقطع (mm²) × طول (mm) × چگالی (g/cm³) ÷ 1,000,000 = وزن (kg)
 * چگالی پیش‌فرض فولاد کربنی ۷٫۸۵ گرم بر سانتی‌متر مکعب است و قابل تغییر است.
 */

export const DEFAULT_STEEL_DENSITY = 7.85;

export class CalcError extends Error {
  field: string;
  constructor(field: string, message: string) {
    super(message);
    this.name = "CalcError";
    this.field = field;
  }
}

export type CalcStep = { label: string; expression: string; result: string };

export type CalcResult = {
  method: string;
  weightKg: number;
  unitWeightKg: number;
  perMeterKg: number;
  areaMm2: number;
  volumeMm3: number;
  steps: CalcStep[];
  warnings: string[];
};

type Base = { lengthMm: number; density?: number; pieces?: number };

function positive(field: string, label: string, value: number, max = 100000): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new CalcError(field, `${label} باید عددی بزرگ‌تر از صفر باشد.`);
  }
  if (value > max) {
    throw new CalcError(field, `${label} بیش از حد بزرگ است؛ مقدار را بررسی کنید.`);
  }
  return value;
}

function densityOf(value?: number): number {
  const density = value ?? DEFAULT_STEEL_DENSITY;
  if (!Number.isFinite(density) || density < 1 || density > 20) {
    throw new CalcError("density", "چگالی باید بین ۱ تا ۲۰ گرم بر سانتی‌متر مکعب باشد.");
  }
  return density;
}

function finalize(
  method: string,
  areaMm2: number,
  base: Base,
  warning?: string[],
): CalcResult {
  const density = densityOf(base.density);
  const length = positive("lengthMm", "طول", base.lengthMm, 60000);
  const pieces = base.pieces === undefined ? 1 : positive("pieces", "تعداد", base.pieces, 100000);
  const volumeMm3 = areaMm2 * length;
  const unitWeightKg = (volumeMm3 * density) / 1_000_000;

  return {
    method,
    weightKg: unitWeightKg * pieces,
    unitWeightKg,
    perMeterKg: unitWeightKg / (length / 1000),
    areaMm2,
    volumeMm3,
    steps: [
      {
        label: "سطح مقطع",
        expression: "A",
        result: `${areaMm2.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
      },
      {
        label: "حجم",
        expression: "A × L",
        result: `${volumeMm3.toLocaleString("fa-IR", { maximumFractionDigits: 0 })} mm³`,
      },
      {
        label: "وزن واحد",
        expression: "(A × L × ρ) ÷ 1,000,000",
        result: `${unitWeightKg.toLocaleString("fa-IR", { maximumFractionDigits: 3 })} kg`,
      },
    ],
    warnings: warning ?? [],
  };
}

export type HollowSectionInput = Base & {
  heightMm: number;
  widthMm: number;
  thicknessMm: number;
};

/** قوطی و پروفیل قوطی (مربع یا مستطیل) */
export function hollowSectionWeight(input: HollowSectionInput): CalcResult {
  const h = positive("heightMm", "ارتفاع", input.heightMm, 2000);
  const w = positive("widthMm", "عرض", input.widthMm, 2000);
  const t = positive("thicknessMm", "ضخامت", input.thicknessMm, 100);
  if (t * 2 >= Math.min(h, w)) {
    throw new CalcError("thicknessMm", "ضخامت باید کمتر از نصف کوچک‌ترین بعد مقطع باشد.");
  }
  const area = 2 * t * (h + w - 2 * t);
  const result = finalize("قوطی پروفیل (مقطع توخالی)", area, input, [
    "گوشه‌های مقطع با شعاع گرد شده‌اند؛ وزن واقعی ممکن است تا حدود ۱٪ بیشتر باشد.",
  ]);
  result.steps.unshift({
    label: "سطح مقطع قوطی",
    expression: "2 × t × (H + W − 2t)",
    result: `${area.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
  });
  return result;
}

export type RoundPipeInput = Base & { outerDiameterMm: number; thicknessMm: number };

/** لولهٔ فولادی گرد (حلقه) */
export function roundPipeWeight(input: RoundPipeInput): CalcResult {
  const d = positive("outerDiameterMm", "قطر بیرونی", input.outerDiameterMm, 3000);
  const t = positive("thicknessMm", "ضخامت", input.thicknessMm, 200);
  if (t * 2 >= d) {
    throw new CalcError("thicknessMm", "ضخامت باید کمتر از نصف قطر بیرونی باشد.");
  }
  const area = (Math.PI / 4) * (d * d - (d - 2 * t) * (d - 2 * t));
  const result = finalize("لولهٔ فولادی گرد (مقطع حلقه‌ای)", area, input, [
    "محاسبه بر اساس قطر و ضخامت اسمی است؛ تلرانس ساخت لوله در وزن مؤثر است.",
  ]);
  result.steps.unshift({
    label: "سطح مقطع حلقه",
    expression: "π/4 × (D² − (D − 2t)²)",
    result: `${area.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
  });
  return result;
}

export type SheetInput = Base & {
  widthMm: number;
  thicknessMm: number;
};

/** ورق فولادی: طول × عرض × ضخامت × چگالی */
export function sheetWeight(input: SheetInput): CalcResult {
  const w = positive("widthMm", "عرض", input.widthMm, 20000);
  const t = positive("thicknessMm", "ضخامت", input.thicknessMm, 500);
  const area = w * t; // سطح مقطع برشی
  const result = finalize("ورق فولادی", area, input, [
    "برای ورق، سطح مقطع برابر عرض × ضخامت در نظر گرفته شده است.",
  ]);
  result.steps.unshift({
    label: "سطح مقطع ورق",
    expression: "W × t",
    result: `${area.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
  });
  return result;
}

export type RebarInput = Base & { diameterMm: number };

/** جدول وزن نظری میلگردهای استاندارد (کیلوگرم بر متر، چگالی ۷٫۸۵) */
export const REBAR_TABLE = [
  { diameter: 8, perMeterKg: 0.395 },
  { diameter: 10, perMeterKg: 0.617 },
  { diameter: 12, perMeterKg: 0.888 },
  { diameter: 14, perMeterKg: 1.21 },
  { diameter: 16, perMeterKg: 1.578 },
  { diameter: 18, perMeterKg: 2.0 },
  { diameter: 20, perMeterKg: 2.466 },
  { diameter: 22, perMeterKg: 2.984 },
  { diameter: 25, perMeterKg: 3.854 },
  { diameter: 28, perMeterKg: 4.834 },
  { diameter: 32, perMeterKg: 6.313 },
];

export function rebarUnitWeight(diameterMm: number, density = DEFAULT_STEEL_DENSITY): number {
  // A × 1000 mm × ρ ÷ 1e6  →  kg/m
  return ((Math.PI / 4) * diameterMm * diameterMm * 1000 * density) / 1_000_000;
}

export function rebarWeight(input: RebarInput): CalcResult {
  const d = positive("diameterMm", "قطر میلگرد", input.diameterMm, 200);
  const area = (Math.PI / 4) * d * d;
  const result = finalize("میلگرد (مقطع دایرهٔ توپر)", area, input, [
    "وزن نظری بر اساس قطر اسمی است؛ آج و تلرانس کارخانه در وزن باسکول تفاوت ایجاد می‌کند.",
  ]);
  result.steps.unshift({
    label: "سطح مقطع میلگرد",
    expression: "π/4 × d²",
    result: `${area.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
  });
  return result;
}

export type BeamInput = Base & {
  heightMm: number;
  flangeWidthMm: number;
  webThicknessMm: number;
  flangeThicknessMm: number;
};

/** تیرآهن I شکل — بدون احتساب گردی گوشه‌ها (تقریب محافظه‌کارانه) */
export function beamWeight(input: BeamInput): CalcResult {
  const h = positive("heightMm", "ارتفاع جان", input.heightMm, 2000);
  const b = positive("flangeWidthMm", "عرض بال", input.flangeWidthMm, 1000);
  const tw = positive("webThicknessMm", "ضخامت جان", input.webThicknessMm, 100);
  const tf = positive("flangeThicknessMm", "ضخامت بال", input.flangeThicknessMm, 100);
  if (tf * 2 >= h) {
    throw new CalcError("flangeThicknessMm", "ضخامت بال بیش از حد بزرگ است.");
  }
  const webArea = (h - 2 * tf) * tw;
  const flangeArea = 2 * b * tf;
  const area = webArea + flangeArea;
  const result = finalize("تیرآهن I شکل", area, input, [
    "گردی محل اتصال جان و بال در فرمول لحاظ نشده است؛ وزن نظری حدود ۴ تا ۷ درصد کمتر از وزن استاندارد جدول کارخانه است.",
  ]);
  result.steps.unshift({
    label: "سطح مقطع تیرآهن",
    expression: "(H − 2tf) × tw + 2 × b × tf",
    result: `${area.toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
  });
  return result;
}

export type CalculatorKind = "hollow" | "pipe" | "sheet" | "rebar" | "beam";

export type MetalPresetKey =
  | "carbon_steel"
  | "galvanized_steel"
  | "stainless_304"
  | "stainless_316"
  | "stainless_430"
  | "aluminum";

export const METAL_PRESETS: Record<
  MetalPresetKey,
  { key: MetalPresetKey; label: string; density: number; note: string }
> = {
  carbon_steel: {
    key: "carbon_steel",
    label: "فولاد کربنی (سیاه / روغنی / اسیدشویی)",
    density: 7.85,
    note: "چگالی استاندارد فولادهای کربنی ST37/ST52 و ST12–ST14",
  },
  galvanized_steel: {
    key: "galvanized_steel",
    label: "ورق گالوانیزه و رنگی (پایه فولادی + روی)",
    density: 7.85,
    note: "پایه فولاد ۷٫۸۵ + وزن پوشش روی بر حسب g/m²",
  },
  stainless_304: {
    key: "stainless_304",
    label: "استیل ۳۰۴ نگیر (آستنیتی)",
    density: 7.93,
    note: "غیرمغناطیسی (نگیر) — ضدزنگ کروم-نیکل با چگالی ۷٫۹۳",
  },
  stainless_316: {
    key: "stainless_316",
    label: "استیل ۳۱۶ نگیر اسیدپروف",
    density: 7.98,
    note: "غیرمغناطیسی (نگیر) حاوی مولیبدن با مقاومت بالاتر به کلرید",
  },
  stainless_430: {
    key: "stainless_430",
    label: "استیل ۴۳۰ بگیر (فریتی)",
    density: 7.75,
    note: "مغناطیسی (جذب آهنربا / بگیر) بدون نیکل با چگالی ۷٫۷۵",
  },
  aluminum: {
    key: "aluminum",
    label: "ورق آلومینیوم",
    density: 2.7,
    note: "آلیاژهای سبک آلومینیومی با چگالی ۲٫۷۰",
  },
};

export type GalvanizedSheetInput = {
  widthMm: number;
  lengthMm: number;
  thicknessMm: number;
  zincCoatingGm2?: number;
  pieces?: number;
};

/**
 * محاسبهٔ وزن ورق گالوانیزه با احتساب وزن ورق پایه (۷٫۸۵) + وزن پوشش روی (g/m²) در دو طرف
 */
export function galvanizedSheetWeight(input: GalvanizedSheetInput): CalcResult & {
  baseWeightKg: number;
  zincWeightKg: number;
  areaM2: number;
} {
  const w = positive("widthMm", "عرض", input.widthMm, 20000);
  const t = positive("thicknessMm", "ضخامت", input.thicknessMm, 50);
  const length = positive("lengthMm", "طول", input.lengthMm, 60000);
  const pieces = input.pieces === undefined ? 1 : positive("pieces", "تعداد", input.pieces, 100000);
  const zinc = input.zincCoatingGm2 ?? 120;
  if (!Number.isFinite(zinc) || zinc < 0 || zinc > 1000) {
    throw new CalcError("zincCoatingGm2", "وزن پوشش روی باید بین ۰ تا ۱۰۰۰ گرم بر متر مربع باشد.");
  }

  const areaMm2 = w * t;
  const sheetAreaM2 = (w * length) / 1_000_000;
  const baseUnitKg = (w * length * t * DEFAULT_STEEL_DENSITY) / 1_000_000;
  const zincUnitKg = (sheetAreaM2 * zinc) / 1000;
  const unitWeightKg = baseUnitKg + zincUnitKg;

  return {
    method: `ورق گالوانیزه (پایه ۷٫۸۵ + پوشش روی ${zinc} g/m²)`,
    weightKg: unitWeightKg * pieces,
    unitWeightKg,
    perMeterKg: unitWeightKg / (length / 1000),
    areaMm2,
    volumeMm3: areaMm2 * length,
    baseWeightKg: baseUnitKg * pieces,
    zincWeightKg: zincUnitKg * pieces,
    areaM2: sheetAreaM2 * pieces,
    steps: [
      {
        label: "مساحت هر برگ/شیت",
        expression: "(W × L) ÷ 1,000,000",
        result: `${sheetAreaM2.toLocaleString("fa-IR", { maximumFractionDigits: 3 })} m²`,
      },
      {
        label: "وزن ورق پایه (ρ=7.85)",
        expression: "W × L × t × 7.85 ÷ 10⁶",
        result: `${baseUnitKg.toLocaleString("fa-IR", { maximumFractionDigits: 3 })} kg`,
      },
      {
        label: "وزن پوشش روی (دوطرفه)",
        expression: `Area (m²) × ${zinc}g ÷ 1000`,
        result: `${zincUnitKg.toLocaleString("fa-IR", { maximumFractionDigits: 3 })} kg`,
      },
      {
        label: "وزن واحد با پوشش",
        expression: "پایه + پوشش روی",
        result: `${unitWeightKg.toLocaleString("fa-IR", { maximumFractionDigits: 3 })} kg`,
      },
    ],
    warnings: [
      "در سفارش‌های ورق شیروانی ۶ متری، عرض استاندارد معمولاً ۱۰۰۰ یا ۱۲۵۰ میلی‌متر پیش از فرمینگ است.",
    ],
  };
}

export type StainlessGrade = "304" | "316" | "430";

export function stainlessSheetWeight(input: {
  grade: StainlessGrade;
  widthMm: number;
  lengthMm: number;
  thicknessMm: number;
  pieces?: number;
}): CalcResult & { grade: StainlessGrade; density: number; magnetic: boolean } {
  const presetKey: MetalPresetKey =
    input.grade === "316"
      ? "stainless_316"
      : input.grade === "430"
        ? "stainless_430"
        : "stainless_304";
  const preset = METAL_PRESETS[presetKey];
  const w = positive("widthMm", "عرض", input.widthMm, 20000);
  const t = positive("thicknessMm", "ضخامت", input.thicknessMm, 200);
  const res = finalize(`ورق استیل ${input.grade} (${input.grade === "430" ? "بگیر" : "نگیر"})`, w * t, {
    lengthMm: input.lengthMm,
    density: preset.density,
    pieces: input.pieces,
  }, [
    preset.note,
  ]);
  res.steps.unshift({
    label: `سطح مقطع (گرید ${input.grade})`,
    expression: "W × t",
    result: `${(w * t).toLocaleString("fa-IR", { maximumFractionDigits: 2 })} mm²`,
  });
  return {
    ...res,
    grade: input.grade,
    density: preset.density,
    magnetic: input.grade === "430",
  };
}

export type SheetPriceResult = {
  totalWeightKg: number;
  unitPricePerKg: number;
  materialCost: number;
  cuttingFeeTotal: number;
  grandTotal: number;
  costPerPiece: number;
};

/**
 * برآورد قیمت کل ورق بر اساس وزن، نرخ هر کیلو واردشده توسط کاربر و اجرت برش/خم احتمالی
 */
export function sheetPriceEstimate(input: {
  weightKg: number;
  pricePerKg: number;
  pieces?: number;
  cuttingFeePerPiece?: number;
}): SheetPriceResult {
  const weightKg = positive("weightKg", "وزن کل", input.weightKg, 5_000_000);
  const pricePerKg = positive("pricePerKg", "قیمت هر کیلو", input.pricePerKg, 100_000_000);
  const pieces = input.pieces === undefined ? 1 : positive("pieces", "تعداد برگ", input.pieces, 100000);
  const cuttingFeePerPiece = input.cuttingFeePerPiece ?? 0;
  if (!Number.isFinite(cuttingFeePerPiece) || cuttingFeePerPiece < 0 || cuttingFeePerPiece > 100_000_000) {
    throw new CalcError("cuttingFeePerPiece", "اجرت برش/خم نامعتبر است.");
  }

  const materialCost = Math.round(weightKg * pricePerKg);
  const cuttingFeeTotal = Math.round(cuttingFeePerPiece * pieces);
  const grandTotal = materialCost + cuttingFeeTotal;

  return {
    totalWeightKg: weightKg,
    unitPricePerKg: pricePerKg,
    materialCost,
    cuttingFeeTotal,
    grandTotal,
    costPerPiece: Math.round(grandTotal / pieces),
  };
}

export type RoofingSheetResult = {
  sheetCount: number;
  columnsAcross: number;
  rowsAlongSlope: number;
  roofAreaM2: number;
  orderedAreaM2: number;
  unitWeightKg: number;
  totalWeightKg: number;
  warnings: string[];
};

/**
 * محاسبه تعداد و وزن ورق شیروانی سقفی (کرکره / ذوزنقه / شادولاین) با در نظر گرفتن عرض مفید همپوشانی
 */
export function roofingSheetEstimate(input: {
  roofWidthM: number;
  roofSlopeLengthM: number;
  rawCoilWidthMm?: number;
  effectiveCoverWidthMm: number;
  sheetLengthMm: number;
  thicknessMm: number;
  density?: number;
}): RoofingSheetResult {
  const roofW = positive("roofWidthM", "عرض سقف", input.roofWidthM, 500);
  const roofL = positive("roofSlopeLengthM", "طول شیب سقف", input.roofSlopeLengthM, 500);
  const effW = positive("effectiveCoverWidthMm", "عرض مفید پوشش ورق", input.effectiveCoverWidthMm, 2000);
  const rawW = input.rawCoilWidthMm ?? Math.max(effW + 100, effW * 1.15);
  const sheetL = positive("sheetLengthMm", "طول هر ورق", input.sheetLengthMm, 15000);
  const t = positive("thicknessMm", "ضخامت ورق", input.thicknessMm, 10);
  const density = densityOf(input.density);

  if (effW > rawW) {
    throw new CalcError("effectiveCoverWidthMm", "عرض مفید پوشش نمی‌تواند بیشتر از عرض خام رول قبل از فرمینگ باشد.");
  }

  const roofWidthMm = roofW * 1000;
  const roofLengthMm = roofL * 1000;
  const columnsAcross = Math.ceil(roofWidthMm / effW);
  const rowsAlongSlope = Math.ceil(roofLengthMm / sheetL);
  const sheetCount = columnsAcross * rowsAlongSlope;

  const unitWeightKg = (rawW * sheetL * t * density) / 1_000_000;
  const totalWeightKg = unitWeightKg * sheetCount;
  const roofAreaM2 = roofW * roofL;
  const orderedAreaM2 = (rawW / 1000) * (sheetL / 1000) * sheetCount;

  return {
    sheetCount,
    columnsAcross,
    rowsAlongSlope,
    roofAreaM2,
    orderedAreaM2,
    unitWeightKg,
    totalWeightKg,
    warnings: [
      "محاسبه بر اساس عرض مفید پوشش (پس از فرمینگ و همپوشانی موج کناری) و طول اسمی ورق انجام شده است.",
      "در صورت سفارش برش به طول دقیق شیب سقف، از پرت برش طولی جلوگیری می‌شود.",
    ],
  };
}

export type FlashingResult = {
  girthMm: number;
  lengthMm: number;
  areaPerPieceM2: number;
  totalAreaM2: number;
  unitWeightKg: number;
  totalWeightKg: number;
  warnings: string[];
};

/**
 * محاسبه عرض بازشده (گسترده) و وزن ورق فلاشینگ نما، دیوار و جان‌پناه
 */
export function flashingEstimate(input: {
  girthMm: number;
  lengthMm: number;
  thicknessMm: number;
  pieces?: number;
  density?: number;
}): FlashingResult {
  const girthMm = positive("girthMm", "عرض بازشده (مجموع اضلاع)", input.girthMm, 3000);
  const lengthMm = positive("lengthMm", "طول هر شاخه فلاشینگ", input.lengthMm, 12000);
  const thicknessMm = positive("thicknessMm", "ضخامت ورق", input.thicknessMm, 20);
  const pieces = input.pieces === undefined ? 1 : positive("pieces", "تعداد شاخه", input.pieces, 50000);
  const density = densityOf(input.density);

  const areaPerPieceM2 = (girthMm * lengthMm) / 1_000_000;
  const unitWeightKg = (girthMm * lengthMm * thicknessMm * density) / 1_000_000;

  return {
    girthMm,
    lengthMm,
    areaPerPieceM2,
    totalAreaM2: areaPerPieceM2 * pieces,
    unitWeightKg,
    totalWeightKg: unitWeightKg * pieces,
    warnings: [
      "طول متداول خم‌کاری فلاشینگ در کارگاه‌های تهران ۲ یا ۲٫۵ یا ۳ متر (متناسب با طول ورق برش‌خورده و دستگاه خم) است.",
      "مجموع لبه‌های آب‌چکان و خم برگشت را در عرض بازشده لحاظ کنید.",
    ],
  };
}

export type StainlessProfileGrade = "201" | "304" | "316";

export const STAINLESS_PROFILE_PRESETS: Record<
  StainlessProfileGrade,
  {
    grade: StainlessProfileGrade;
    label: string;
    density: number;
    alloySummary: string;
    corrosionNote: string;
    magneticNote: string;
  }
> = {
  "201": {
    grade: "201",
    label: "پروفیل استیل ۲۰۱ (دکوراتیو / داخلی)",
    density: 7.85,
    alloySummary: "کروم ۱۷٪، منگنز ۵٫۵–۷٫۵٪، نیکل کم (۳٫۵–۵٫۵٪)",
    corrosionNote: "مناسب فضای داخلی خشک، نرده داخلی و قطعات دکوراتیو؛ در رطوبت شدید و فضای باز مستعد لکه‌دار شدن است.",
    magneticNote: "به‌طور معمول غیرمغناطیسی یا کم‌جذب پس از کار سرد (نگیر اقتصادی)",
  },
  "304": {
    grade: "304",
    label: "پروفیل استیل ۳۰۴ نگیر (صنعتی و نما)",
    density: 7.93,
    alloySummary: "کروم ۱۸٪، نیکل ۸–۱۰٫۵٪ (آستنیتی استاندارد)",
    corrosionNote: "مقاومت عالی در برابر رطوبت، باران و محیط‌های غذایی و بهداشتی؛ انتخاب اصلی نمای بیرونی و تجهیزات صنعتی.",
    magneticNote: "غیرمغناطیسی (نگیر استاندارد؛ پس از جوش یا خم شدید ممکن است جذب جزئی در محل کارسرد دیده شود)",
  },
  "316": {
    grade: "316",
    label: "پروفیل استیل ۳۱۶ نگیر (ضداسید و کلرید)",
    density: 7.98,
    alloySummary: "کروم ۱۶–۱۸٪، نیکل ۱۰–۱۴٪ + مولیبدن ۲–۳٪",
    corrosionNote: "حداکثر مقاومت در برابر کلر، آب شور، مناطق ساحلی، استخر و صنایع شیمیایی و دارویی.",
    magneticNote: "غیرمغناطیسی (نگیر آستنیتی پرآلیاژ)",
  },
};

export function stainlessProfileWeight(input: {
  grade: StainlessProfileGrade;
  heightMm: number;
  widthMm: number;
  thicknessMm: number;
  lengthMm: number;
  pieces?: number;
}): CalcResult & {
  grade: StainlessProfileGrade;
  density: number;
  alloySummary: string;
  corrosionNote: string;
} {
  const preset = STAINLESS_PROFILE_PRESETS[input.grade];
  const base = hollowSectionWeight({
    heightMm: input.heightMm,
    widthMm: input.widthMm,
    thicknessMm: input.thicknessMm,
    lengthMm: input.lengthMm,
    density: preset.density,
    pieces: input.pieces,
  });

  return {
    ...base,
    method: preset.label,
    grade: input.grade,
    density: preset.density,
    alloySummary: preset.alloySummary,
    corrosionNote: preset.corrosionNote,
    warnings: [preset.corrosionNote, ...base.warnings],
  };
}

export type ProfilePriceEstimateResult = {
  totalWeightKg: number;
  unitWeightKg: number;
  pricePerKg: number;
  pricePerMeter: number;
  pricePerBar: number;
  materialCost: number;
  cuttingFeeTotal: number;
  grandTotal: number;
};

/**
 * محاسبهٔ قیمت پروفیل بر اساس نرخ هر کیلوگرم، طول شاخه و تعداد (بدون قیمت پیش‌فرض ساختگی)
 */
export function profilePriceEstimate(input: {
  unitWeightKg: number;
  lengthMm: number;
  pieces: number;
  pricePerKg: number;
  cuttingFeePerPiece?: number;
}): ProfilePriceEstimateResult {
  const unitWeightKg = positive("unitWeightKg", "وزن هر شاخه", input.unitWeightKg, 50_000);
  const lengthMm = positive("lengthMm", "طول شاخه", input.lengthMm, 60_000);
  const pieces = positive("pieces", "تعداد شاخه", input.pieces, 100_000);
  const pricePerKg = positive("pricePerKg", "قیمت هر کیلوگرم", input.pricePerKg, 100_000_000);
  const cuttingFeePerPiece = input.cuttingFeePerPiece ?? 0;
  if (!Number.isFinite(cuttingFeePerPiece) || cuttingFeePerPiece < 0 || cuttingFeePerPiece > 100_000_000) {
    throw new CalcError("cuttingFeePerPiece", "اجرت برش یا خدمات هر شاخه نامعتبر است.");
  }

  const totalWeightKg = unitWeightKg * pieces;
  const materialCost = Math.round(totalWeightKg * pricePerKg);
  const cuttingFeeTotal = Math.round(cuttingFeePerPiece * pieces);
  const grandTotal = materialCost + cuttingFeeTotal;
  const perMeterKg = unitWeightKg / (lengthMm / 1000);

  return {
    totalWeightKg,
    unitWeightKg,
    pricePerKg,
    pricePerMeter: Math.round(perMeterKg * pricePerKg),
    pricePerBar: Math.round(grandTotal / pieces),
    materialCost,
    cuttingFeeTotal,
    grandTotal,
  };
}

export type ProfileReferenceRow = {
  slugHint: string;
  title: string;
  family: "پروفیل سبک" | "قوطی ساختمانی و صنعتی" | "درب و پنجره" | "پروفیل استیل";
  heightMm: number;
  widthMm: number;
  thicknessMm: number;
  lengthMm: number;
  perMeterKg: number;
  barWeightKg: number;
  density: number;
};

const REFERENCE_RAW: Omit<ProfileReferenceRow, "perMeterKg" | "barWeightKg">[] = [
  { slugHint: "پروفیل-سبک", title: "قوطی سبک ۲۰×۲۰ (۲×۲) ضخامت ۰٫۹ میل", family: "پروفیل سبک", heightMm: 20, widthMm: 20, thicknessMm: 0.9, lengthMm: 6000, density: 7.85 },
  { slugHint: "پروفیل-سبک", title: "قوطی سبک ۲۰×۲۰ ضخامت ۱٫۲۵ میل", family: "پروفیل سبک", heightMm: 20, widthMm: 20, thicknessMm: 1.25, lengthMm: 6000, density: 7.85 },
  { slugHint: "پروفیل-سبک", title: "پروفیل سبک ۳۰×۳۰ ضخامت ۱٫۲۵ میل", family: "پروفیل سبک", heightMm: 30, widthMm: 30, thicknessMm: 1.25, lengthMm: 6000, density: 7.85 },
  { slugHint: "پروفیل-درب-و-پنجره", title: "پروفیل درب و پنجره ۳۰×۵۰ ضخامت ۱٫۵ میل", family: "درب و پنجره", heightMm: 50, widthMm: 30, thicknessMm: 1.5, lengthMm: 6000, density: 7.85 },
  { slugHint: "پروفیل-درب-و-پنجره", title: "پروفیل کلافی / قاب ۴۰×۶۰ ضخامت ۲ میل", family: "درب و پنجره", heightMm: 60, widthMm: 40, thicknessMm: 2, lengthMm: 6000, density: 7.85 },
  { slugHint: "قیمت-قوطی-پروفیل", title: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میل", family: "قوطی ساختمانی و صنعتی", heightMm: 40, widthMm: 40, thicknessMm: 2, lengthMm: 6000, density: 7.85 },
  { slugHint: "قیمت-قوطی-پروفیل", title: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲٫۵ میل", family: "قوطی ساختمانی و صنعتی", heightMm: 40, widthMm: 40, thicknessMm: 2.5, lengthMm: 6000, density: 7.85 },
  { slugHint: "قیمت-قوطی-پروفیل", title: "قوطی پروفیل ۶۰×۴۰ ضخامت ۲ میل", family: "قوطی ساختمانی و صنعتی", heightMm: 60, widthMm: 40, thicknessMm: 2, lengthMm: 6000, density: 7.85 },
  { slugHint: "قیمت-قوطی-پروفیل", title: "قوطی پروفیل ۸۰×۴۰ ضخامت ۳ میل", family: "قوطی ساختمانی و صنعتی", heightMm: 80, widthMm: 40, thicknessMm: 3, lengthMm: 6000, density: 7.85 },
  { slugHint: "پروفیل-استیل", title: "پروفیل استیل ۳۰۴ ابعاد ۲۰×۲۰ ضخامت ۱٫۵ میل", family: "پروفیل استیل", heightMm: 20, widthMm: 20, thicknessMm: 1.5, lengthMm: 6000, density: 7.93 },
  { slugHint: "پروفیل-استیل", title: "قوطی استیل ۳۰۴ ابعاد ۴۰×۴۰ ضخامت ۱٫۵ میل", family: "پروفیل استیل", heightMm: 40, widthMm: 40, thicknessMm: 1.5, lengthMm: 6000, density: 7.93 },
  { slugHint: "پروفیل-استیل", title: "قوطی استیل ۲۰۱ ابعاد ۴۰×۴۰ ضخامت ۱ میل", family: "پروفیل استیل", heightMm: 40, widthMm: 40, thicknessMm: 1, lengthMm: 6000, density: 7.85 },
];

export const PROFILE_REFERENCE_ROWS: ProfileReferenceRow[] = REFERENCE_RAW.map((item) => {
  const calc = hollowSectionWeight({
    heightMm: item.heightMm,
    widthMm: item.widthMm,
    thicknessMm: item.thicknessMm,
    lengthMm: item.lengthMm,
    density: item.density,
  });
  return {
    ...item,
    perMeterKg: Number(calc.perMeterKg.toFixed(2)),
    barWeightKg: Number(calc.unitWeightKg.toFixed(2)),
  };
});


