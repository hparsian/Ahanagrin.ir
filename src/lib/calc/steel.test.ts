import { describe, expect, it } from "vitest";
import {
  CalcError,
  beamWeight,
  hollowSectionWeight,
  rebarUnitWeight,
  rebarWeight,
  roundPipeWeight,
  sheetWeight,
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
