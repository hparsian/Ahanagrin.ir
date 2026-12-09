import { describe, expect, it } from "vitest";
import {
  consensusFor,
  consensusSourceLabel,
  isFocusProduct,
  roundPrice,
  siteKeyOf,
  type ConsensusQuote,
} from "@/lib/price-consensus";

const quote = (
  sourceName: string,
  sourceUrl: string,
  amount: number,
  options: { basis?: string | null; matchScore?: number } = {},
): ConsensusQuote => ({
  id: `${sourceName}-${amount}`,
  sourceName,
  sourceUrl,
  amount,
  matchScore: options.matchScore ?? 8,
  basis: options.basis === undefined ? "KILO" : options.basis,
});

describe("isFocusProduct / دستهٔ اولویت‌دار", () => {
  it("ورق و پروفیل را اولویت می‌داند", () => {
    expect(isFocusProduct("ورق سیاه ۲ میل")).toBe(true);
    expect(isFocusProduct("پروفیل ۴۰×۴۰ ضخامت ۲")).toBe(true);
    expect(isFocusProduct("قوطی ۸۰×۴۰")).toBe(true);
  });

  it("مقاطع دیگر را اولویت نمی‌داند", () => {
    expect(isFocusProduct("میلگرد آجدار ۱۶")).toBe(false);
    expect(isFocusProduct("تیرآهن ۱۴")).toBe(false);
  });
});

describe("siteKeyOf / چند صفحه از یک سایت یک مرجع است", () => {
  it("www را حذف می‌کند", () => {
    expect(siteKeyOf("https://www.ahanonline.com/x")).toBe("ahanonline.com");
    expect(siteKeyOf("https://ahanonline.com/y")).toBe("ahanonline.com");
  });

  it("نشانی خراب را نمی‌شکند", () => {
    expect(siteKeyOf("not a url")).toBe("not a url");
  });
});

describe("consensusFor / میانگین چند مرجع", () => {
  it("میانگین دو سایت نزدیک را با بازه برمی‌گرداند", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/steel-sheet", 150000),
        quote("آهن آنلاین", "https://ahanonline.com/x", 156000),
      ],
      "کیلوگرم",
    );
    expect(result).toMatchObject({ ok: true, amount: 153000, low: 150000, high: 156000, manual: false });
  });

  it("تک‌منبعی منتشر نمی‌شود", () => {
    const result = consensusFor([quote("آهن ملل", "https://ahanmelal.com/steel-sheet", 150000)], "کیلوگرم");
    expect(result).toEqual({ ok: false, reason: "singleSource" });
  });

  it("دو صفحهٔ یک سایت یک مرجع حساب می‌شود", () => {
    const result = consensusFor(
      [
        quote("آهن ملل ورق", "https://ahanmelal.com/steel-sheet", 150000),
        quote("آهن ملل پروفیل", "https://ahanmelal.com/profile", 151000),
      ],
      "کیلوگرم",
    );
    expect(result).toEqual({ ok: false, reason: "singleSource" });
  });

  it("قیمت پرت را کنار می‌گذارد و میانگین بقیه را می‌سازد", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 154000),
        quote("سایت پرت", "https://outlier.example", 220000),
      ],
      "کیلوگرم",
    );
    expect(result).toMatchObject({ ok: true, amount: 152000, low: 150000, high: 154000 });
    if (result.ok) {
      expect(result.dropped).toEqual([{ sourceName: "سایت پرت", amount: 220000 }]);
    }
  });

  it("اختلاف زیاد بین مراجع را رد می‌کند", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 100000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 150000),
      ],
      "کیلوگرم",
    );
    expect(result).toEqual({ ok: false, reason: "noAgreement" });
  });

  it("مبنای نامشخص را رد می‌کند", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000, { basis: null }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 151000),
      ],
      "کیلوگرم",
    );
    expect(result).toEqual({ ok: false, reason: "unclearBasis" });
  });

  it("مبنای ناسازگار با واحد فروش را رد می‌کند", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 12500000, { basis: "UNIT" }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 12600000, { basis: "UNIT" }),
      ],
      "کیلوگرم",
    );
    expect(result).toEqual({ ok: false, reason: "unitMismatch" });
  });

  it("انتخاب دستی مدیر بر همه مراجع اولویت دارد", () => {
    const result = consensusFor(
      [
        quote("مدیر", "https://ahanmelal.com/a", 149000, { matchScore: 99 }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 180000),
      ],
      "کیلوگرم",
    );
    expect(result).toMatchObject({ ok: true, amount: 149000, manual: true });
  });

  it("تطبیق ضعیف وارد میانگین نمی‌شود", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000, { matchScore: 1 }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 151000, { matchScore: 1 }),
      ],
      "کیلوگرم",
    );
    expect(result).toEqual({ ok: false, reason: "noSources" });
  });

  it("ورودی خالی را رد می‌کند", () => {
    expect(consensusFor([], "کیلوگرم")).toEqual({ ok: false, reason: "noSources" });
  });
});

describe("roundPrice / برچسب منبع", () => {
  it("به نزدیک‌ترین ۱۰۰ تومان گرد می‌کند", () => {
    expect(roundPrice(152_349)).toBe(152_300);
    expect(roundPrice(152_380)).toBe(152_400);
  });

  it("نام مراجع را در برچسب می‌آورد", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 151000),
      ],
      "کیلوگرم",
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(consensusSourceLabel(result)).toBe("میانگین 2 منبع: آهن ملل، آهن آنلاین");
  });
});
