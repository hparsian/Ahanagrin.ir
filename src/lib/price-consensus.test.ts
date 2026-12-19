import { describe, expect, it } from "vitest";
import {
  consensusFor,
  consensusForProductTarget,
  consensusSourceLabel,
  isFocusProduct,
  MIN_SOURCES,
  roundPrice,
  siteKeyOf,
  type ConsensusQuote,
  type DeliveryLocation,
  type TaxStatus,
} from "@/lib/price-consensus";

const quote = (
  sourceName: string,
  sourceUrl: string,
  amount: number,
  options: {
    basis?: string | null;
    matchScore?: number;
    weight?: number;
    taxStatus?: TaxStatus;
    deliveryLocation?: DeliveryLocation;
    fetchedAt?: Date | string;
    declaredAt?: Date | string | null;
  } = {},
): ConsensusQuote => ({
  id: `${sourceName}-${amount}`,
  sourceName,
  sourceUrl,
  amount,
  matchScore: options.matchScore ?? 8,
  basis: options.basis === undefined ? "KILO" : options.basis,
  weight: options.weight,
  taxStatus: options.taxStatus,
  deliveryLocation: options.deliveryLocation,
  fetchedAt: options.fetchedAt,
  declaredAt: options.declaredAt,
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

describe("consensusFor / اجماع وزن‌دار حداقل ۳ مرجع مستقل", () => {
  it("حداقل تعداد منبع باید ۳ باشد", () => {
    expect(MIN_SOURCES).toBe(3);
  });

  it("تک‌منبعی و دومنبعی منتشر نمی‌شود (PB-01)", () => {
    expect(
      consensusFor([quote("آهن ملل", "https://ahanmelal.com/steel-sheet", 150000)], "کیلوگرم"),
    ).toMatchObject({ ok: false, reason: "insufficientSources", sourceCount: 1 });

    expect(
      consensusFor(
        [
          quote("آهن ملل", "https://ahanmelal.com/steel-sheet", 150000),
          quote("آهن آنلاین", "https://ahanonline.com/x", 154000),
        ],
        "کیلوگرم",
      ),
    ).toMatchObject({ ok: false, reason: "insufficientSources", sourceCount: 2 });
  });

  it("چند صفحه از یک دامنه یک مرجع مستقل محسوب می‌شود (PB-02)", () => {
    const result = consensusFor(
      [
        quote("آهن ملل ورق", "https://ahanmelal.com/steel-sheet", 150000),
        quote("آهن ملل پروفیل", "https://ahanmelal.com/profile", 151000),
        quote("آهن آنلاین", "https://ahanonline.com/x", 152000),
      ],
      "کیلوگرم",
    );
    expect(result).toMatchObject({ ok: false, reason: "insufficientSources", sourceCount: 2 });
  });

  it("میانگین وزن‌دار ۳ مرجع مستقل را محاسبه و گرد می‌کند (PB-03)", () => {
    const result = consensusFor(
      [
        quote("آهن آنلاین", "https://ahanonline.com/sheet", 150000),
        quote("پیوان", "https://pivan.co/sheet", 154000),
        quote("آهن ملل", "https://ahanmelal.com/sheet", 160000),
      ],
      "کیلوگرم",
      { productName: "ورق سیاه ۲ میل" },
    );
    // وزن‌های ورق: 0.30، 0.25، 0.20 => مجموع 0.75 => (45000+38500+32000)/0.75 = 154000
    expect(result).toMatchObject({
      ok: true,
      amount: 154000,
      low: 150000,
      high: 160000,
      manual: false,
    });
    if (result.ok) {
      expect(result.used).toHaveLength(3);
      const weightSum = result.used.reduce((sum, item) => sum + item.weight, 0);
      expect(weightSum).toBeCloseTo(1, 2);
    }
  });

  it("قیمت پرت را کنار می‌گذارد و اگر ۳ مرجع هم‌خوان باقی بماند اجماع می‌سازد (PB-04)", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 152000),
        quote("پیوان", "https://pivan.co/c", 154000),
        quote("سایت پرت", "https://outlier.example/d", 240000),
      ],
      "کیلوگرم",
      { productName: "ورق سیاه ۲ میل" },
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.used).toHaveLength(3);
      expect(result.dropped).toEqual([
        {
          sourceName: "سایت پرت",
          domain: "outlier.example",
          amount: 240000,
          reason: "outlier",
        },
      ]);
    }
  });

  it("اگر با حذف پرت کمتر از ۳ منبع هم‌خوان بماند یا پراکندگی زیاد باشد رد می‌کند (PB-05)", () => {
    const afterOutlier = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 154000),
        quote("سایت پرت", "https://outlier.example/c", 230000),
      ],
      "کیلوگرم",
    );
    expect(afterOutlier).toMatchObject({ ok: false, reason: "noAgreement", sourceCount: 2 });

    const wideSpread = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 125000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 150000),
        quote("پیوان", "https://pivan.co/c", 170000),
      ],
      "کیلوگرم",
    );
    expect(wideSpread).toMatchObject({ ok: false, reason: "noAgreement" });
  });

  it("مبنای نامشخص را رد می‌کند", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000, { basis: null }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 151000),
        quote("پیوان", "https://pivan.co/c", 152000),
      ],
      "کیلوگرم",
    );
    expect(result).toEqual({ ok: false, reason: "unclearBasis" });
  });

  it("واحدهای قیمت را بدون اختلاط از هم جدا نگه می‌دارد (PB-06)", () => {
    expect(
      consensusFor(
        [
          quote("آهن ملل", "https://ahanmelal.com/a", 150000, { basis: "KILO" }),
          quote("آهن آنلاین", "https://ahanonline.com/b", 151000, { basis: "KILO" }),
          quote("پیوان", "https://pivan.co/c", 152000, { basis: "KILO" }),
        ],
        "شاخه",
      ),
    ).toEqual({ ok: false, reason: "unitMismatch" });

    const sheetMatch = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 1250000, { basis: "SHEET" }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 1260000, { basis: "SHEET" }),
        quote("پیوان", "https://pivan.co/c", 1255000, { basis: "SHEET" }),
      ],
      "برگ",
    );
    expect(sheetMatch).toMatchObject({ ok: true });
  });

  it("داده‌های قدیمی را مسدود و مالیات و محل تحویل متفاوت را برای میانگین یکسان‌سازی می‌کند (PB-07)", () => {
    const now = new Date("2026-12-09T12:00:00Z");
    const staleDate = new Date("2026-12-01T12:00:00Z");

    expect(
      consensusFor(
        [
          quote("آهن ملل", "https://ahanmelal.com/a", 150000, { fetchedAt: staleDate }),
          quote("آهن آنلاین", "https://ahanonline.com/b", 151000, { fetchedAt: staleDate }),
          quote("پیوان", "https://pivan.co/c", 152000, { fetchedAt: staleDate }),
        ],
        "کیلوگرم",
        { now, maxAgeHours: 48 },
      ),
    ).toMatchObject({ ok: false, reason: "staleQuote", sourceCount: 0 });

    // منبع با مالیات ۱۰٪ به مبنای بدون مالیات تبدیل می‌شود و میانگین سه منبع محاسبه می‌شود.
    const mixedTax = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000, { taxStatus: "EXCLUDED" }),
        quote("آهن آنلاین", "https://ahanonline.com/b", 165000, { taxStatus: "INCLUDED" }),
        quote("پیوان", "https://pivan.co/c", 152000, { taxStatus: "EXCLUDED" }),
      ],
      "کیلوگرم",
      { requireKnownTax: true },
    );
    expect(mixedTax).toMatchObject({ ok: true, taxStatus: "EXCLUDED" });
    if (mixedTax.ok) {
      expect(mixedTax.used).toHaveLength(3);
      expect(mixedTax.amount).toBe(150700);
    }

    // تفاوت محل تحویل مانع میانگین‌گیری نیست؛ محل تحویل اکثریت ثبت می‌شود.
    expect(
      consensusFor(
        [
          quote("آهن ملل", "https://ahanmelal.com/a", 150000, { deliveryLocation: "FACTORY" }),
          quote("آهن آنلاین", "https://ahanonline.com/b", 153000, { deliveryLocation: "TEHRAN_WAREHOUSE" }),
          quote("پیوان", "https://pivan.co/c", 152000, { deliveryLocation: "FACTORY" }),
        ],
        "کیلوگرم",
      ),
    ).toMatchObject({ ok: true, deliveryLocation: "FACTORY", used: expect.arrayContaining([
      expect.objectContaining({ domain: "ahanonline.com" }),
    ]) });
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
        quote("پیوان", "https://pivan.co/c", 152000, { matchScore: 1 }),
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

  it("نام مراجع و وزن‌دار بودن را در برچسب می‌آورد", () => {
    const result = consensusFor(
      [
        quote("آهن ملل", "https://ahanmelal.com/a", 150000),
        quote("آهن آنلاین", "https://ahanonline.com/b", 151000),
        quote("پیوان", "https://pivan.co/c", 152000),
      ],
      "کیلوگرم",
    );
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(consensusSourceLabel(result)).toBe("میانگین وزن‌دار 3 منبع: آهن ملل، آهن آنلاین، پیوان");
    }
  });
});

describe("consensusForProductTarget و خوشه‌بندی محل تحویل", () => {
  it("وقتی واحد فروش کاتالوگ «شاخه» یا «برگ» باشد اما بازار کیلویی قیمت بدهد با واحد «کیلوگرم» اجماع می‌سازد", () => {
    const result = consensusForProductTarget(
      [
        quote("آهن ملل", "https://ahanmelal.com/sheet", 173_000, { basis: "KILO" }),
        quote("آهن آنلاین", "https://ahanonline.com/sheet", 174_000, { basis: "KILO" }),
        quote("پیوان", "https://pivan.co/sheet", 175_000, { basis: "KILO" }),
      ],
      "برگ",
      { productName: "ورق سیاه ضخامت ۲" },
    );
    expect(result).toMatchObject({
      ok: true,
      resolvedUnit: "کیلوگرم",
      amount: 174_100,
    });
  });

  it("برای محصول با واحد «شاخه» وقتی حداقل ۳ مرجع قیمت شاخه دارند همان «شاخه» را حفظ می‌کند", () => {
    const result = consensusForProductTarget(
      [
        quote("آهن ملل", "https://ahanmelal.com/beam", 14_800_000, { basis: "BRANCH" }),
        quote("آهن آنلاین", "https://ahanonline.com/beam", 15_000_000, { basis: "BRANCH" }),
        quote("آهن پرایس", "https://ahanprice.com/beam", 15_200_000, { basis: "BRANCH" }),
      ],
      "شاخه",
      { productName: "تیرآهن IPE ۱۴۰" },
    );
    expect(result).toMatchObject({
      ok: true,
      resolvedUnit: "شاخه",
      amount: 15_000_000,
    });
  });

  it("همهٔ منابع مستقل را میانگین می‌گیرد و محل تحویل اکثریت را ثبت می‌کند", () => {
    const result = consensusFor(
      [
        quote("آهن آنلاین", "https://ahanonline.com/p", 173_000, { deliveryLocation: "TEHRAN_WAREHOUSE" }),
        quote("پیوان", "https://pivan.co/p", 174_000, { deliveryLocation: "TEHRAN_WAREHOUSE" }),
        quote("آهن ملل", "https://ahanmelal.com/p", 175_000, { deliveryLocation: "UNKNOWN" }),
        quote("آهن پرایس", "https://ahanprice.com/p", 168_000, { deliveryLocation: "FACTORY" }),
      ],
      "کیلوگرم",
    );
    expect(result).toMatchObject({
      ok: true,
      deliveryLocation: "TEHRAN_WAREHOUSE",
    });
    if (result.ok) {
      expect(result.used.map((u) => u.domain)).toEqual(
        expect.arrayContaining(["ahanonline.com", "pivan.co", "ahanmelal.com", "ahanprice.com"]),
      );
    }
  });
});


describe("source-declared market freshness", () => {
  const now = new Date("2026-12-17T07:00:00Z");
  const opts = { now, requireCurrentTehranDay: true, minSources: 1 };
  const makeQuote = (values: Partial<ConsensusQuote> = {}): ConsensusQuote => ({
    id: "market-sample",
    sourceName: "sample",
    sourceUrl: "https://example.com/steel",
    amount: 85_000,
    matchScore: 8,
    basis: "KILO",
    taxStatus: "EXCLUDED",
    deliveryLocation: "TEHRAN_WAREHOUSE",
    fetchedAt: "2026-12-17T06:50:00Z",
    ...values,
  });

  it.each([
    { declaredAt: null },
    { declaredAt: "invalid" },
    { declaredAt: "2026-12-16T20:29:59Z" }, // previous Tehran date, despite recent fetch
    { declaredAt: "2026-12-17T08:00:00Z" }, // source time in future
    { declaredAt: "2026-12-17T06:55:00Z" }, // source time after fetch
    { declaredAt: "2026-12-18T12:00:00Z", declaredDateOnly: true },
    { declaredAt: null, matchScore: 99 }, // linking a quote is not confirming a sales rate
  ])("rejects unverified dates: %o", (values) => {
    expect(consensusFor([makeQuote(values)], "کیلوگرم", opts)).toMatchObject({ ok: false, reason: "staleQuote" });
  });

  it("accepts a source date on the Tehran day even when UTC date differs", () => {
    expect(consensusFor([makeQuote({ declaredAt: "2026-12-16T20:30:00Z" })], "کیلوگرم", opts).ok).toBe(true);
  });

  it("accepts an explicitly date-only row without interpreting its anchor as a claimed time", () => {
    expect(consensusFor([makeQuote({ declaredAt: "2026-12-17T12:00:00Z", declaredDateOnly: true })], "کیلوگرم", opts).ok).toBe(true);
  });

  it("rejects yesterday's declared date even when it is within 48 hours and fetched today", () => {
    const strict = { now, maxAgeHours: 48, minSources: 1, requireCurrentTehranDay: true, requireKnownTax: true, allowManual: false };
    expect(consensusFor([makeQuote({ declaredAt: "2026-12-16T10:00:00Z" })], "کیلوگرم", strict)).toMatchObject({ ok: false, reason: "staleQuote" });
    expect(consensusFor([makeQuote({ declaredAt: null })], "کیلوگرم", strict)).toMatchObject({ ok: false, reason: "staleQuote" });
    expect(consensusFor([makeQuote({ declaredAt: "2026-12-17T06:50:00Z", taxStatus: "UNKNOWN" })], "کیلوگرم", strict)).toMatchObject({ ok: false, reason: "unclearTax" });
    expect(consensusFor([makeQuote({ declaredAt: "2026-12-17T06:50:00Z" })], "کیلوگرم", strict).ok).toBe(true);
  });
});
