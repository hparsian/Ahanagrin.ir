import { describe, expect, it } from "vitest";
import {
  bestMatch,
  chooseQuote,
  detectBasis,
  detectPageBasis,
  extractQuotes,
  normalizeFa,
  normalizeSourceUrl,
  parserFor,
  scoreMatch,
  tokensOf,
} from "@/lib/price-bot";

const SPAN_FIXTURE = `
<div class="container">
  <div class="card-swing">
    <strong><a href="/rebar/plain-rebar-price">قیمت میلگرد ساده</a></strong>
    <div class="increase">
      <p> میلگرد ساده 14 کویر کاشان </p>
      <div><p class="fixed">ثابت</p>
        <p><span class="font-weight-bold ">140000</span> <span class="unit">تومان</span></p>
      </div>
    </div>
    <div class="decrease">
      <p> میلگرد 18 آیین صنعت </p>
      <div><p class="fixed">ثابت</p>
        <p><span class="font-weight-bold"> 135,000 </span> <span class="unit">تومان</span></p>
      </div>
    </div>
  </div>
  <script>var price = "999999";</script>
</div>`;

const TABLE_FIXTURE = `
<table>
  <tr><th>کالا</th><th>قیمت</th><th>واحد</th></tr>
  <tr><td>تیرآهن 14 ذوب آهن</td><td>12,500,000</td><td>تومان</td></tr>
  <tr><td>ورق سیاه 2 میل</td><td>980000</td><td>ریال</td></tr>
</table>`;

describe("extractQuotes", () => {
  it("بلوک‌های span را با برچسب کالا و مبلغ می‌خواند", () => {
    const quotes = extractQuotes(SPAN_FIXTURE);
    expect(quotes).toHaveLength(2);
    expect(quotes[0]).toMatchObject({ amount: 140000 });
    expect(quotes[0].label).toContain("میلگرد ساده 14");
    expect(quotes[1]).toMatchObject({ amount: 135000 });
    expect(quotes[1].label).toContain("میلگرد 18");
  });

  it("اسکریپت‌ها را نادیده می‌گیرد", () => {
    for (const quote of extractQuotes(SPAN_FIXTURE)) {
      expect(quote.amount).not.toBe(999999);
    }
  });

  it("ردیف‌های جدول را می‌خواند و ریال را به تومان تبدیل می‌کند", () => {
    const quotes = extractQuotes(TABLE_FIXTURE);
    const beam = quotes.find((quote) => quote.label.includes("تیرآهن"));
    const sheet = quotes.find((quote) => quote.label.includes("ورق سیاه"));
    expect(beam?.amount).toBe(12500000);
    expect(sheet?.amount).toBe(98000);
  });

  it("ردیف‌های بدون کالای شناخته‌شده را برنمی‌گرداند", () => {
    const quotes = extractQuotes("<p>ارسال به سراسر کشور</p><span>250000</span><span>تومان</span>");
    expect(quotes).toHaveLength(0);
  });
});

describe("normalizeFa / tokensOf", () => {
  it("اعداد فارسی، نیم‌فاصله و ی/ک عربی را یکسان می‌کند", () => {
    expect(normalizeFa("قوطي‌پروفيل ۴۰×۴۰")).toBe("قوطی پروفیل 40x40");
  });

  it("ابعاد را با × و x و * یکسان و مرتب می‌کند", () => {
    expect(tokensOf("قوطی ۸۰×۴۰ ضخامت ۲٫۵")).toEqual(["قوطی", "40x80", "2.5"]);
    expect(tokensOf("قوطی 40*40 ضخامت 2.50")).toEqual(["قوطی", "40x40", "2.5"]);
    expect(tokensOf("قوطی ۴۰ در ۴۰")).toEqual(["قوطی", "40x40"]);
  });

  it("اعشار فارسی و انگلیسی را یکی می‌کند", () => {
    expect(tokensOf("ورق گالوانیزه ۰٫۵")).toEqual(tokensOf("ورق گالوانیزه 0.5"));
  });

  it("کلمات بی‌ربط و واحدها را حذف می‌کند", () => {
    expect(tokensOf("قیمت روز میلگرد هر کیلو")).toEqual(["میلگرد"]);
    expect(tokensOf("ورق سیاه ضخامت ۲ میل")).toEqual(["ورق", "سیاه", "2"]);
  });
});

describe("scoreMatch", () => {
  const product = "قوطی-پروفیل 40x40 ضخامت 2";

  it("نام کامل کالا را به محصول وصل می‌کند", () => {
    expect(scoreMatch("قوطی پروفیل 40x40 ضخامت 2 گالوانیزه", product)).toBeGreaterThanOrEqual(3);
  });

  it("سایز متفاوت را تطبیق نمی‌دهد", () => {
    expect(scoreMatch("قوطی پروفیل 80x40 ضخامت 3", product)).toBe(0);
  });

  it("بدون سایز در ردیف منبع، فقط تطبیق ضعیف (امتیاز ۱) برمی‌گردد", () => {
    expect(scoreMatch("قوطی پروفیل امروز", product)).toBe(1);
  });

  it("نام کارخانه مانع تطبیق نیست", () => {
    expect(scoreMatch("میلگرد ۱۲ ذوب آهن اصفهان", "میلگرد آجدار ۱۲ گرید A2")).toBeGreaterThanOrEqual(3);
    expect(scoreMatch("میلگرد ساده ۱۴ کویر کاشان", "میلگرد آجدار 14 گرید A2")).toBeGreaterThanOrEqual(3);
  });

  it("سایز متفاوت با وجود نام کارخانه یکسان رد می‌شود", () => {
    expect(scoreMatch("میلگرد ۱۸ سیادن ابهر", "میلگرد آجدار ۱۶ گرید A3")).toBe(0);
  });

  it("منبع دارای سایز با محصول بدون عدد تطبیق نمی‌شود", () => {
    expect(scoreMatch("پروفیل زد ۱۸ فولاد مبارکه", "پروفیل استیل دکوراتیو طلایی PVD و خش‌دار")).toBe(0);
  });
});

describe("مبنای قیمت منبع (کیلو یا شاخه)", () => {
  it("کیلوگرم را تشخیص می‌دهد", () => {
    expect(detectBasis("میلگرد ۱۲ ذوب آهن - هر کیلو")).toBe("KILO");
    expect(detectBasis("میلگرد ۱۲ (کیلوگرم)")).toBe("KILO");
  });

  it("واحد/شاخه را تشخیص می‌دهد", () => {
    expect(detectBasis("تیرآهن ۱۴ ذوب آهن هر شاخه")).toBe("UNIT");
    expect(detectBasis("ورق گالوانیزه ۰٫۵ هر برگ")).toBe("UNIT");
  });

  it("مبنای نامشخص یا متناقض را نامشخص می‌گذارد", () => {
    expect(detectBasis("تیرآهن ۱۴ ذوب آهن")).toBeNull();
    expect(detectBasis("قیمت هر کیلو و شاخه")).toBeNull();
  });

  it("مبنای اعلام‌شدهٔ صفحه را می‌خواند", () => {
    expect(detectPageBasis("<p>قیمت ها بر پایه واحد کیلوگرم سنجیده می شوند.</p>")).toBe("KILO");
    expect(detectPageBasis("<p>بهترین قیمت بازار آهن</p>")).toBeNull();
  });

  it("ردیف دارای «هر کیلو» مبنا می‌گیرد", () => {
    const quotes = extractQuotes(
      '<p>میلگرد ساده ۱۴ هر کیلو</p><span class="font-weight-bold">140000</span><span class="unit">تومان</span>',
    );
    expect(quotes[0]?.basis).toBe("KILO");
  });
});

const AHANONLINE_FIXTURE = `
<section>
  <header><div><a href="/product-category/rebar/">میلگرد میانه</a></div></header>
  <table>
    <thead><tr><th>سایز</th><th>استاندارد</th><th>محل تحویل</th><th>قیمت (تومان)</th></tr></thead>
    <tbody>
      <tr>
        <td>12</td><td>A3</td><td>کارخانه</td>
        <td>
          <span data-id="1" data-name="میلگرد 12 میانه آجدار A3 کارخانه" data-code="0835"></span>
          <div class="product-price" data-price="1090909"> 109,090 </div>
        </td>
      </tr>
      <tr>
        <td>16</td><td>A3</td><td>کارخانه</td>
        <td>
          <span data-id="2" data-name="میلگرد 16 میانه آجدار A3 کارخانه" data-code="0836"></span>
          <div class="product-price" data-price="1101818"> 110,180 </div>
        </td>
      </tr>
    </tbody>
  </table>
</section>
`;

describe("parserFor / استخراج‌گر آهن آنلاین", () => {
  it("نام کامل کالا و مبلغ تومان را از ردیف‌های data-price می‌خواند", () => {
    const quotes = parserFor("https://ahanonline.com/product-category/rebar/")(AHANONLINE_FIXTURE);
    expect(quotes).toHaveLength(2);
    expect(quotes[0]).toMatchObject({ label: "میلگرد 12 میانه آجدار A3 کارخانه", amount: 109090 });
    expect(quotes[1]?.amount).toBe(110180);
  });

  it("برای منابع ناشناس استخراج عمومی به‌کار می‌رود", () => {
    expect(parserFor("https://ahanmelal.com")).toBe(extractQuotes);
    expect(parserFor("https://ahanmelal.com")(AHANONLINE_FIXTURE)).toHaveLength(0);
  });

  it("با www هم همان استخراج‌گر را انتخاب می‌کند و نشانی خراب را نمی‌شکند", () => {
    expect(parserFor("https://www.ahanonline.com/x")).toBe(
      parserFor("https://ahanonline.com/x"),
    );
    expect(parserFor("not a url")).toBe(extractQuotes);
  });
});

describe("chooseQuote / قاعدهٔ انتخاب پیشنهاد", () => {
  // پیشنهادها همیشه بر اساس امتیاز نزولی مرتب‌اند
  const offer = (matchScore: number, amount: number, basis: string | null = "KILO") =>
    ({ matchScore, amount, basis });

  it("پیشنهاد بالاترین امتیاز را انتخاب می‌کند، حتی اگر مبلغش بیشتر باشد", () => {
    expect(chooseQuote([offer(99, 120), offer(8, 100)], "کیلوگرم")).toMatchObject({ quote: { amount: 120 } });
  });

  it("مبلغ متفاوت با امتیاز کمتر مانع انتشار نیست", () => {
    expect(chooseQuote([offer(9, 100), offer(8, 130)], "کیلوگرم")).toMatchObject({ quote: { amount: 100 } });
  });

  it("هم‌امتیاز با مبلغ متفاوت را متناقض می‌داند و منتشر نمی‌کند", () => {
    expect(chooseQuote([offer(8, 100), offer(8, 120)], "کیلوگرم")).toEqual({ blocked: "ambiguous" });
  });

  it("هم‌امتیاز با مبلغ یکسان را منتشر می‌کند", () => {
    expect(chooseQuote([offer(8, 100), offer(8, 100)], "کیلوگرم")).toMatchObject({ quote: { amount: 100 } });
  });

  it("مبنای نامشخص یا ناشناخته را مسدود می‌کند", () => {
    expect(chooseQuote([offer(8, 100, null)], "کیلوگرم")).toEqual({ blocked: "unclearBasis" });
    expect(chooseQuote([offer(8, 100, "?")], "کیلوگرم")).toEqual({ blocked: "unclearBasis" });
  });

  it("ناسازگاری مبنا با واحد فروش را در هر دو جهت مسدود می‌کند", () => {
    expect(chooseQuote([offer(8, 100, "KILO")], "شاخه")).toEqual({ blocked: "unitMismatch" });
    expect(chooseQuote([offer(8, 100, "UNIT")], "کیلوگرم")).toEqual({ blocked: "unitMismatch" });
  });

  it("واحد فروش خالی کیلوگرم حساب نمی‌شود", () => {
    expect(chooseQuote([offer(8, 100, "UNIT")], "")).toMatchObject({ quote: { amount: 100 } });
    expect(chooseQuote([offer(8, 100, "KILO")], "")).toEqual({ blocked: "unitMismatch" });
  });
});

describe("normalizeSourceUrl", () => {
  it("نشانی معتبر را یکدست می‌کند", () => {
    expect(normalizeSourceUrl("https://ahanmelal.com")).toBe("https://ahanmelal.com/");
    expect(normalizeSourceUrl("  ahanmelal.com/prices#top ")).toBe("https://ahanmelal.com/prices");
  });

  it("نشانی نامعتبر یا غیر http را رد می‌کند", () => {
    expect(normalizeSourceUrl("")).toBeNull();
    expect(normalizeSourceUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeSourceUrl("ftp://example.com")).toBeNull();
    expect(normalizeSourceUrl("localhost")).toBeNull();
  });
});

describe("bestMatch", () => {
  const products = [
    { id: "p1", slug: "milgard-16", name: "میلگرد آجدار 16" },
    { id: "p2", slug: "milgard-18", name: "میلگرد آجدار 18" },
  ];

  it("نزدیک‌ترین محصول را انتخاب می‌کند", () => {
    expect(bestMatch("میلگرد آجدار 18 بناب", products)?.product.id).toBe("p2");
  });

  it("در حالت ابهام (بدون سایز) هیچ محصولی انتخاب نمی‌شود", () => {
    expect(bestMatch("میلگرد آجدار", products)).toBeNull();
  });

  it("اگر تنها یک محصول از آن نوع باشد، تطبیق ضعیف برمی‌گردد", () => {
    const onlyAngle = [{ id: "n1", slug: "nabshi", name: "نبشی ۵۰×۵۰ ضخامت ۵" }];
    expect(bestMatch("نبشی ناب تبریز", onlyAngle)).toMatchObject({ product: { id: "n1" }, score: 1 });
  });

  it("اگر چند محصول از آن نوع باشد، حدس نمی‌زند", () => {
    const pipes = [
      { id: "l1", slug: "pipe-2", name: "لوله درزدار ۲ اینچ" },
      { id: "l2", slug: "pipe-4", name: "لوله بدون درز ۴ اینچ" },
    ];
    expect(bestMatch("لوله جدار چاه", pipes)).toBeNull();
  });
});
