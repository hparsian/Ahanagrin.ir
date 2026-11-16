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
