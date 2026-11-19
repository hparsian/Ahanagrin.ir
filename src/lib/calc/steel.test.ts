import { describe, expect, it } from "vitest";
import {
  CalcError,
  PROFILE_REFERENCE_ROWS,
  beamWeight,
  flashingEstimate,
  galvanizedSheetWeight,
  hollowSectionWeight,
  profilePriceEstimate,
  rebarUnitWeight,
  rebarWeight,
  roofingSheetEstimate,
  roundPipeWeight,
  sheetPriceEstimate,
  sheetWeight,
  stainlessProfileWeight,
  stainlessSheetWeight,
} from "./steel";

const near = (actual: number, expected: number, tolerance: number) => {
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(tolerance);
};

describe("قوطی پروفیل", () => {
  it("۴۰×۴۰×۲ در طول ۶ متر ≈ ۱۴٫۳۲ کیلوگرم", () => {
    const r = hollowSectionWeight({ heightMm: 40, widthMm: 40, thicknessMm: 2, lengthMm: 6000 });
    near(r.weightKg, 14.32, 0.05);
    expect(r.areaMm2).toBe(304);
    near(r.perMeterKg, 2.39, 0.01);
  });

  it("۸۰×۴۰×۳ در طول ۶ متر ≈ ۳۲٫۲۱ کیلوگرم", () => {
    const r = hollowSectionWeight({ heightMm: 80, widthMm: 40, thicknessMm: 3, lengthMm: 6000 });
    expect(r.areaMm2).toBe(684);
    near(r.weightKg, 32.22, 0.05);
  });

  it("تعداد ۲ شاخه وزن را دو برابر می‌کند", () => {
    const one = hollowSectionWeight({ heightMm: 40, widthMm: 40, thicknessMm: 2, lengthMm: 6000 });
    const two = hollowSectionWeight({
      heightMm: 40,
      widthMm: 40,
      thicknessMm: 2,
      lengthMm: 6000,
      pieces: 2,
    });
    near(two.weightKg, one.weightKg * 2, 0.001);
  });

  it("ضخامت نامعتبر خطا می‌دهد", () => {
    expect(() =>
      hollowSectionWeight({ heightMm: 40, widthMm: 40, thicknessMm: 20, lengthMm: 6000 }),
    ).toThrow(CalcError);
  });
});

describe("لولهٔ گرد", () => {
  it("قطر ۶۰٫۳ و ضخامت ۳٫۶ در طول ۶ متر ≈ ۳۰٫۲ کیلوگرم", () => {
    const r = roundPipeWeight({ outerDiameterMm: 60.3, thicknessMm: 3.6, lengthMm: 6000 });
    near(r.weightKg, 30.29, 0.3);
    near(r.perMeterKg, 5.05, 0.05);
  });
});

describe("ورق", () => {
  it("۲۰۰۰×۱۰۰۰×۲ ≈ ۳۱٫۴ کیلوگرم", () => {
    const r = sheetWeight({ lengthMm: 2000, widthMm: 1000, thicknessMm: 2 });
    near(r.weightKg, 31.4, 0.02);
  });

  it("ورق ۱۲۵۰×۲۵۰۰×۶ ≈ ۱۴۷٫۱۹ کیلوگرم", () => {
    const r = sheetWeight({ lengthMm: 2500, widthMm: 1250, thicknessMm: 6 });
    near(r.weightKg, 147.19, 0.05);
  });

  it("چگالی استیل ۷٫۹۳ وزن را متناسب افزایش می‌دهد", () => {
    const carbon = sheetWeight({ lengthMm: 1000, widthMm: 1000, thicknessMm: 1 });
    const stainless = sheetWeight({
      lengthMm: 1000,
      widthMm: 1000,
      thicknessMm: 1,
      density: 7.93,
    });
    near(stainless.weightKg, carbon.weightKg * (7.93 / 7.85), 0.001);
  });
});

describe("محاسبه‌گرهای تخصصی ورق (گالوانیزه، استیل، قیمت، شیروانی، فلاشینگ)", () => {
  it("وزن ورق گالوانیزه ۶ متری با ضخامت ۱ و عرض ۱۰۰۰ و کوتینگ ۱۲۰ گرم را دقیق محاسبه می‌کند", () => {
    const r = galvanizedSheetWeight({
      widthMm: 1000,
      lengthMm: 6000,
      thicknessMm: 1,
      zincCoatingGm2: 120,
      pieces: 1,
    });
    // پایه: 1000 * 6000 * 1 * 7.85 / 1e6 = 47.1 kg; پوشش روی: 6 m² * 0.12 = 0.72 kg => 47.82 kg
    near(r.baseWeightKg, 47.1, 0.01);
    near(r.zincWeightKg, 0.72, 0.01);
    near(r.weightKg, 47.82, 0.02);
  });

  it("وزن ورق استیل ۳۰۴ نگیر و ۴۳۰ بگیر را با چگالی صحیح و ویژگی مغناطیسی تفکیک می‌کند", () => {
    const s304 = stainlessSheetWeight({ grade: "304", widthMm: 1000, lengthMm: 2000, thicknessMm: 1 });
    const s430 = stainlessSheetWeight({ grade: "430", widthMm: 1000, lengthMm: 2000, thicknessMm: 1 });
    expect(s304.magnetic).toBe(false);
    expect(s430.magnetic).toBe(true);
    near(s304.weightKg, 15.86, 0.02);
    near(s430.weightKg, 15.5, 0.02);
  });

  it("برآورد قیمت ورق با وزن و نرخ هر کیلو و اجرت برش صحیح است", () => {
    const p = sheetPriceEstimate({ weightKg: 100, pricePerKg: 45000, pieces: 2, cuttingFeePerPiece: 25000 });
    expect(p.materialCost).toBe(4500000);
    expect(p.cuttingFeeTotal).toBe(50000);
    expect(p.grandTotal).toBe(4550000);
    expect(p.costPerPiece).toBe(2275000);
  });

  it("محاسبه‌گر ورق شیروانی تعداد ورق ۶ متری و وزن کل را بر اساس عرض مفید پوشش می‌دهد", () => {
    const roof = roofingSheetEstimate({
      roofWidthM: 10,
      roofSlopeLengthM: 6,
      rawCoilWidthMm: 1250,
      effectiveCoverWidthMm: 1000,
      sheetLengthMm: 6000,
      thicknessMm: 0.5,
    });
    expect(roof.columnsAcross).toBe(10);
    expect(roof.rowsAlongSlope).toBe(1);
    expect(roof.sheetCount).toBe(10);
    near(roof.unitWeightKg, 29.44, 0.05);
    near(roof.totalWeightKg, 294.38, 0.2);
  });

  it("محاسبه‌گر فلاشینگ عرض بازشده و وزن را دقیق محاسبه می‌کند", () => {
    const fl = flashingEstimate({ girthMm: 400, lengthMm: 2000, thicknessMm: 1, pieces: 5 });
    near(fl.areaPerPieceM2, 0.8, 0.001);
    near(fl.unitWeightKg, 6.28, 0.01);
    near(fl.totalWeightKg, 31.4, 0.05);
  });
});

describe("میلگرد", () => {
  it("میلگرد ۱۶: وزن متری ≈ ۱٫۵۷۸ کیلوگرم", () => {
    near(rebarUnitWeight(16), 1.578, 0.005);
  });

  it("میلگرد ۱۲ در ۱۲ متر ≈ ۱۰٫۶۶ کیلوگرم", () => {
    const r = rebarWeight({ diameterMm: 12, lengthMm: 12000 });
    near(r.weightKg, 10.656, 0.02);
  });

  it("میلگرد ۲۰ در ۱۲ متر ≈ ۲۹٫۵۹ کیلوگرم", () => {
    const r = rebarWeight({ diameterMm: 20, lengthMm: 12000 });
    near(r.weightKg, 29.59, 0.05);
  });
});

describe("تیرآهن", () => {
  it("IPE 200 در ۱۲ متر با احتساب نبود گوشه‌ها ≈ ۲۵۶٫۷ کیلوگرم", () => {
    const r = beamWeight({
      heightMm: 200,
      flangeWidthMm: 100,
      webThicknessMm: 5.6,
      flangeThicknessMm: 8.5,
      lengthMm: 12000,
    });
    expect(r.areaMm2).toBeCloseTo(2724.8, 1);
    near(r.weightKg, 256.68, 0.5);
    // وزن جدول کارخانه ≈ ۲۶۸٫۸ کیلوگرم؛ تقریب ما محافظه‌کارانه کمتر است
    expect(r.weightKg).toBeLessThan(268.8);
  });

  it("ابعاد نامعتبر خطا می‌دهد", () => {
    expect(() =>
      beamWeight({
        heightMm: 100,
        flangeWidthMm: 50,
        webThicknessMm: 4,
        flangeThicknessMm: 60,
        lengthMm: 12000,
      }),
    ).toThrow(CalcError);
  });
});

describe("محاسبه‌گر تخصصی پروفیل، قیمت شاخه و پروفیل استیل ۲۰۱ / ۳۰۴ / ۳۱۶", () => {
  it("وزن پروفیل استیل ۳۰۴ (۴۰×۴۰×۱٫۵) و ۲۰۱ (۲۰×۲۰×۱) را با چگالی صحیح محاسبه می‌کند", () => {
    const p304 = stainlessProfileWeight({
      grade: "304",
      heightMm: 40,
      widthMm: 40,
      thicknessMm: 1.5,
      lengthMm: 6000,
      pieces: 1,
    });
    // سطح مقطع = 2*1.5*(40+40-3) = 231 mm2; وزن = 231 * 6000 * 7.93 / 1e6 = 10.991 kg
    expect(p304.density).toBe(7.93);
    near(p304.unitWeightKg, 10.99, 0.03);

    const p201 = stainlessProfileWeight({
      grade: "201",
      heightMm: 20,
      widthMm: 20,
      thicknessMm: 1,
      lengthMm: 6000,
      pieces: 2,
    });
    // سطح مقطع = 2*1*(20+20-2) = 76 mm2; یک شاخه = 76*6000*7.85/1e6 = 3.5796 kg
    expect(p201.density).toBe(7.85);
    near(p201.unitWeightKg, 3.58, 0.02);
    near(p201.weightKg, 7.16, 0.04);
  });

  it("برآورد قیمت هر کیلو، هر متر و هر شاخه پروفیل دقیق است", () => {
    const est = profilePriceEstimate({
      unitWeightKg: 14.32,
      lengthMm: 6000,
      pieces: 10,
      pricePerKg: 42000,
      cuttingFeePerPiece: 10000,
    });
    near(est.totalWeightKg, 143.2, 0.01);
    expect(est.materialCost).toBe(Math.round(143.2 * 42000));
    expect(est.cuttingFeeTotal).toBe(100000);
    expect(est.grandTotal).toBe(est.materialCost + 100000);
    expect(est.pricePerBar).toBe(Math.round(est.grandTotal / 10));
    expect(est.pricePerMeter).toBe(Math.round((14.32 / 6) * 42000));
  });

  it("جدول وزن مرجع پروفیل شامل قوطی ۲×۲ سبک و پروفیل استیل است", () => {
    const light20 = PROFILE_REFERENCE_ROWS.find((r) => r.heightMm === 20 && r.thicknessMm === 0.9);
    expect(light20).toBeDefined();
    near(light20!.barWeightKg, 3.24, 0.05);
    expect(PROFILE_REFERENCE_ROWS.some((r) => r.family === "پروفیل استیل")).toBe(true);
  });
});

