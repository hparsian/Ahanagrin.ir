import { describe, expect, it } from "vitest";
import {
  matchTargets,
  familyNameForMatching,
  assertSafePublicUrl,
  basisForSource,
  bestMatch,
  detectBasis,
  detectPageBasis,
  extractQuotes,
  fetchSourceHtml,
  isHostDownError,
  isPrivateOrReservedIp,
  isRetryableSourceError,
  DEFAULT_PRICE_SOURCES,
  FETCH_CONCURRENCY,
  INTERNAL_FETCH_TIMEOUT_MS,
  INTERNAL_PRICE_BOT_RUN_BUDGET_MS,
  PRICE_BOT_RUN_BUDGET_MS,
  SOURCE_WORST_CASE_MS,
  isTorobUrl,
  normalizeFa,
  sourceErrorMessage,
  normalizeSourceUrl,
  parserFor,
  scoreMatch,
  scoreTargetMatch,
  tokensOf,
  type BotProduct,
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
    expect(quotes[0]).toMatchObject({ amount: 140000, parserVersion: "generic-v2" });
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

describe("scoreMatch & scoreTargetMatch / تطبیق چندشاخصه سخت‌گیرانه (PB-08)", () => {
  const product = "قوطی-پروفیل 40x40 ضخامت 2";

  it("نام کامل کالا را به محصول وصل می‌کند", () => {
    expect(scoreMatch("قوطی پروفیل 40x40 ضخامت 2", product)).toBeGreaterThanOrEqual(3);
  });

  it("سایز و ضخامت متفاوت را رد می‌کند", () => {
    expect(scoreMatch("قوطی پروفیل 80x40 ضخامت 3", product)).toBe(0);
    expect(scoreMatch("ورق سیاه ۳ میل فولاد مبارکه", "ورق سیاه ۲ میل فولاد مبارکه")).toBe(0);
  });

  it("پوشش متفاوت (گالوانیزه vs سیاه، ساده vs آجدار) را رد می‌کند", () => {
    expect(scoreMatch("ورق گالوانیزه ۲ میل", "ورق سیاه ۲ میل")).toBe(0);
    expect(scoreMatch("میلگرد ساده ۱۴ کویر کاشان", "میلگرد آجدار ۱۴ گرید A2")).toBe(0);
  });

  it("استاندارد متفاوت (ST37 vs ST52، A2 vs A3) را رد می‌کند", () => {
    expect(scoreMatch("ورق سیاه ۲ میل ST52", "ورق سیاه ۲ میل ST37")).toBe(0);
    expect(scoreMatch("میلگرد آجدار ۱۴ گرید A3", "میلگرد آجدار ۱۴ گرید A2")).toBe(0);
  });

  it("کارخانه متفاوت را در صورت صراحت کاتالوگ رد می‌کند", () => {
    expect(scoreMatch("ورق سیاه ۲ میل فولاد کاویان", "ورق سیاه ۲ میل فولاد مبارکه")).toBe(0);
    expect(scoreMatch("میلگرد ۱۲ ذوب آهن اصفهان", "میلگرد آجدار ۱۲ گرید A2")).toBeGreaterThanOrEqual(3);
  });

  it("بدون سایز در ردیف منبع، فقط تطبیق ضعیف (امتیاز ۱) برمی‌گردد", () => {
    expect(scoreMatch("قوطی پروفیل امروز", product)).toBe(1);
  });

  it("منبع دارای سایز با محصول بدون عدد تطبیق نمی‌شود", () => {
    expect(scoreMatch("پروفیل زد ۱۸ فولاد مبارکه", "پروفیل استیل دکوراتیو طلایی PVD و خش‌دار")).toBe(0);
  });

  it("scoreTargetMatch ویژگی‌های ساختاری کاتالوگ (ابعاد، ضخامت، استاندارد) را کنترل می‌کند", () => {
    expect(
      scoreTargetMatch("ورق سیاه 2 میل 1000x2000 ST37", {
        id: "t1",
        slug: "sheet-2",
        name: "ورق سیاه",
        dimensions: "1000x2000",
        thicknessMm: 2,
        standard: "ST37",
      }),
    ).toBeGreaterThanOrEqual(5);
    expect(
      scoreTargetMatch("ورق سیاه 3 میل 1000x2000 ST52", {
        id: "t1",
        slug: "sheet-2",
        name: "ورق سیاه",
        dimensions: "1000x2000",
        thicknessMm: 2,
        standard: "ST37",
      }),
    ).toBe(0);
  });
});

describe("مبنای قیمت منبع (KILO / SHEET / BRANCH / UNIT)", () => {
  it("کیلوگرم، برگ، شاخه و عدد را به‌دقت تفکیک می‌کند", () => {
    expect(detectBasis("میلگرد ۱۲ ذوب آهن - هر کیلو")).toBe("KILO");
    expect(detectBasis("میلگرد ۱۲ (کیلوگرم)")).toBe("KILO");
    expect(detectBasis("تیرآهن ۱۴ ذوب آهن هر شاخه")).toBe("BRANCH");
    expect(detectBasis("ورق گالوانیزه ۰٫۵ هر برگ")).toBe("SHEET");
    expect(detectBasis("صفحه ستون هر عدد")).toBe("UNIT");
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

  it("تاریخ را از ستون به‌روزرسانی همان ردیف آهن آنلاین می‌خواند", () => {
    const row = (name: string, extraDate: string, date: string) => `
      <tr>
        <td>۴۰×۴۰</td><td>کیلوگرم</td><td>کارخانه</td><td>${extraDate}</td>
        <td><div class="product-price" data-price="1709090">170,910</div></td>
        <td>${date}</td><td><div data-name="${name}"></div></td>
        <td class="price-v2-detail-cell">نام کالا</td>
      </tr>`;
    const html = `
      <title>قیمت امروز ۱۴۰۵/۹/۲۶</title>
      <table><thead><tr><th>سایز</th><th>واحد</th><th>محل تحویل</th><th>تاریخ تولید</th>
        <th>قیمت (تومان)</th><th>تاریخ بروزرسانی</th><th>نمودار</th></tr></thead><tbody>
        ${row("پروفیل ۴۰×۴۰ ضخامت ۲ اطلس", "", "<span>۱۴۰۵/۹/۲۶<span class='sr-only'> (امروز)</span></span>")}
        ${row("پروفیل ۴۰×۴۰ ضخامت ۲ تهران", "۱۴۰۵/۹/۲۶", "۱۴۰۵/۹/۲۵")}
        ${row("پروفیل ۴۰×۴۰ ضخامت ۲ اصفهان", "۱۴۰۵/۹/۲۶", "")}
        ${row("پروفیل ۴۰×۴۰ ضخامت ۲ تبریز", "", "۱۴۰۵/۷/۳۱")}
      </tbody></table>
      <table><tbody>${row("پروفیل ۴۰×۴۰ ضخامت ۲ کاشان", "", "۱۴۰۵/۹/۲۶")}</tbody></table>`;
    const quotes = parserFor("https://ahanonline.com/product-category/profile/")(html);
    expect(quotes).toHaveLength(5);
    expect(quotes[0]).toMatchObject({
      declaredAt: new Date("2026-12-17T12:00:00Z"),
      declaredDateOnly: true, amount: 170_910, basis: "KILO",
      deliveryLocation: "FACTORY", taxStatus: "EXCLUDED",
    });
    expect(quotes[1]?.declaredAt).toEqual(new Date("2026-12-16T12:00:00Z"));
    expect(quotes.slice(2).map((quote) => quote.declaredAt)).toEqual([null, null, null]);
  });

  it("برای منابع ناشناس استخراج عمومی به‌کار می‌رود", () => {
    expect(parserFor("https://example.com")).toBe(extractQuotes);
    expect(parserFor("https://example.com")(AHANONLINE_FIXTURE)).toHaveLength(0);
  });

  it("با www هم همان استخراج‌گر را انتخاب می‌کند و نشانی خراب را نمی‌شکند", () => {
    expect(parserFor("https://www.ahanonline.com/x")).toBe(
      parserFor("https://ahanonline.com/x"),
    );
    expect(parserFor("not a url")).toBe(extractQuotes);
  });
});

it("آهن ملل تاریخ امروز را فقط از تاریخ صریح همان جدول و ردیف تأیید می‌کند", () => {
  const headers = `<div class="tr gridHeader">
    <div class="th">ردیف</div><div class="th">نوع قوطی</div><div class="th">واحد</div>
    <div class="th">نمودار</div><div class="th">به روز رسانی</div><div class="th">قیمت (تومان)</div>
  </div>`;
  const row = (n: number, label: string) => `<div class="tr trbody">
    <div class="td">1</div><div class="td">قوطی ${n} × ${n} فولاد مبارکه</div>
    <div class="td">کیلوگرم</div><div class="td"></div><div class="td">${label}</div>
    <div class="priceText td">167,273</div>
  </div>`;
  const group = (date: string, html: string) => `<div data-table-title="قوطی" class="box-table-price filterTable">
    ${date ? `<p class="updatedate">آخرین بروزرسانی: <span>${date}</span> <span>ساعت ۱۱:۰۵:۰۶</span></p>` : ""}
    <div class="table grid">${headers}${html}</div></div>`;
  const html = `<title>۱۴۰۵/۹/۲۶</title>
    ${group("۱۴۰۵/۹/۲۶", row(40, "امروز") + row(41, "۱۴۰۵/۹/۲۵") + row(42, "دیروز"))}
    ${group("۱۴۰۵/۹/۲۴", row(50, "امروز"))}
    ${group("", row(60, "امروز"))}
    ${row(70, "امروز")}`;
  const quotes = parserFor("https://ahanmelal.com/steel-profile-square-tube")(html);
  expect(quotes).toHaveLength(6);
  expect(quotes.map((quote) => quote.declaredAt?.toISOString().slice(0, 10) ?? null))
    .toEqual(["2026-12-17", "2026-12-16", null, "2026-12-15", null, null]);
  expect(quotes[0]).toMatchObject({ amount: 167_273, basis: "KILO", declaredDateOnly: true });
});

const AHANMELAL_FIXTURE = `
<section class="box-table-price">
  <div class="tr trbody tr-row">
    <div class=td> ورق 2 میل فولاد مبارکه </div>
    <div class=td> عرض 2.5*1.25 </div>
    <div class=td> شیت </div>
    <div data-price=190000 data-price2=172727 class="td price priceText"> 172,727 </div>
  </div>
  <div class="tr trbody tr-row">
    <div class=td> ورق 3 میل فولاد مبارکه </div>
    <div class=td> عرض 1.25 </div>
    <div class=td> رول </div>
    <div data-price=175000 data-price2=159090 class="td price priceText"> 159,090 </div>
  </div>
  <div class="tr trbody tr-row">
    <div class=td> ورق گالوانیزه ۰٫۵ </div>
    <div class=td> عرض 1 </div>
    <div class=td> شیت </div>
    <div data-price=300000 data-price2=272727 class="td price priceText"> 272,727 </div>
  </div>
</section>`;

describe("parserFor / استخراج‌گر آهن ملل", () => {
  it("نام کالا و مبلغ تومان هر ردیف را می‌خواند", () => {
    const quotes = parserFor("https://ahanmelal.com/steel-sheet")(AHANMELAL_FIXTURE);
    expect(quotes).toHaveLength(3);
    expect(quotes[0]).toMatchObject({ amount: 172727 });
    expect(quotes[0].label).toContain("ورق 2 میل فولاد مبارکه");
    expect(quotes[2]?.amount).toBe(272727);
  });
});

describe("basisForSource / مبنای قیمت ردیف و پیش‌فرض سایت", () => {
  it("مبنای صریح ردیف معتبر بر پیش‌فرض سایت اولویت دارد و ترکیب نامعتبر مبلغ/واحد رد می‌شود", () => {
    expect(basisForSource("https://ahanonline.com/x", "BRANCH", "KILO", 19_545_450)).toBe("BRANCH");
    expect(basisForSource("https://ahanonline.com/x", "KILO", "KILO", 173_640)).toBe("KILO");
    // مبلغ کلان شاخه با برچسب کیلوگرم نامعتبر است
    expect(basisForSource("https://ahanonline.com/x", "KILO", "KILO", 19_545_450)).toBeNull();
    // مبلغ کیلویی با برچسب شاخه نامعتبر است
    expect(basisForSource("https://ahanonline.com/x", "BRANCH", "KILO", 173_640)).toBeNull();
    // وقتی ردیف مبنا ندارد، پیش‌فرض صفحه/سایت به‌کار می‌رود
    expect(basisForSource("https://www.ahanmelal.com/steel-sheet", null, null, 172_727)).toBe("KILO");
  });

  it("برای منبع ناشناس تشخیص ردیف و صفحه به‌کار می‌رود", () => {
    expect(basisForSource("https://example.com", "UNIT", "KILO")).toBe("UNIT");
    expect(basisForSource("https://example.com", null, "KILO")).toBe("KILO");
    expect(basisForSource("not a url", null, null)).toBeNull();
  });
});

const PIVAN_FIXTURE = `
<html><head><title>قیمت ورق سیاه امروز | خرید ورق ST37</title></head><body>
<table class="tablePrice"><tbody>
  <tr><th>سایز (cm)</th><th>برند</th><th>حالت</th><th>محل تحویل</th><th>واحد</th><th>قیمت (تومان)</th><th>نوسان</th></tr>
  <tr>
    <td>100x200</td><td>فولاد مبارکه اصفهان</td><td>برش خورده</td><td>انبار تهران</td><td>کیلوگرم</td>
    <td><span style="display:none">196,440</span><span>178,600</span></td>
    <td>0.0 %</td>
  </tr>
  <tr>
    <td>100</td><td>فولاد مبارکه اصفهان</td><td>رول</td><td>اصفهان</td><td>کیلوگرم</td>
    <td><span style="display:none">193,440</span><span>175,900</span></td>
    <td>0.0 %</td>
  </tr>
  <tr>
    <td>125x250</td><td>فولاد مبارکه اصفهان</td><td>برش خورده</td><td>انبار تهران</td><td>کیلوگرم</td>
    <td>تماس بگیرید</td>
    <td>0.0 %</td>
  </tr>
</tbody></table>
</body></html>`;

describe("parserFor / استخراج‌گر پیوان", () => {
  it("مبلغ بدون مالیات و برچسب با نام کالا را می‌خواند و ردیف تماس را رد می‌کند", () => {
    const quotes = parserFor("https://pivan.co/product-category/sheet/st37-sheet")(PIVAN_FIXTURE);
    expect(quotes).toHaveLength(2);
    expect(quotes[0]).toMatchObject({ amount: 178600, deliveryLocation: "TEHRAN_WAREHOUSE" });
    expect(quotes[0].label).toContain("ورق");
    expect(quotes[1]?.amount).toBe(175900);
  });

  it("keeps explicit before-tax rates and only the date of their own price table", () => {
    const table = (name: string, price: string) => `<table class="tablePrice"><tr><th>عنوان کالا</th><th>محل تحویل</th><th>واحد</th><th>قیمت (تومان)</th></tr><tr><td>ورق سیاه ${name}</td><td>انبار تهران</td><td>کیلوگرم</td><td>${price}</td></tr></table>`;
    const wrapper = (iso: string, content: string) => `<div data-table-name="ورق سیاه"><div><time datetime="${iso}"><span>آخرین</span> <span>بروزرسانی:</span> ۲۶ آذر ۱۴۰۵</time></div>${content}</div>`;
    const exTax = '<span class="in-tax" style="display: none">۱۹۴,۴۳۰</span><span class="ex-tax">۱۷۶,۸۰۰</span>';
    const parse = parserFor("https://pivan.co/product-category/sheet/st37-sheet/st37-size-2mm/");
    const quotes = parse(`<time datetime="2026-12-17T09:00:00Z">بروزرسانی:</time>${wrapper("2026-12-16T08:29:08+00:00", table("الف", exTax))}${wrapper("2026-12-17T08:29:07+00:00", table("ب", exTax))}${table("پ", exTax)}${wrapper("2026-02-31T08:29:08Z", table("ت", exTax))}${wrapper("2026-12-17T08:29:07Z", table("ث", '<span class="in-tax">۱۹۴,۴۳۰</span>'))}${wrapper("2026-12-17T08:29:07Z", table("ج", 'تماس بگیرید'))}`);
    expect(quotes).toHaveLength(4);
    expect(quotes.map((q) => [q.amount, q.declaredAt?.toISOString() ?? null, q.taxStatus, q.basis])).toEqual([
      [176800, "2026-12-16T08:29:08.000Z", "EXCLUDED", "KILO"],
      [176800, "2026-12-17T08:29:07.000Z", "EXCLUDED", "KILO"],
      [176800, null, "EXCLUDED", "KILO"],
      [176800, null, "EXCLUDED", "KILO"],
    ]);
  });
});

describe("SSRF Protection / normalizeSourceUrl & fetchSourceHtml (PB-10)", () => {
  it("نشانی عمومی معتبر را یکدست می‌کند", () => {
    expect(normalizeSourceUrl("https://ahanmelal.com")).toBe("https://ahanmelal.com/");
    expect(normalizeSourceUrl("  ahanmelal.com/prices#top ")).toBe("https://ahanmelal.com/prices");
  });

  it("نشانی‌های محلی، IP خصوصی و متادیتای ابری را رد می‌کند", () => {
    expect(normalizeSourceUrl("")).toBeNull();
    expect(normalizeSourceUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeSourceUrl("ftp://example.com")).toBeNull();
    expect(normalizeSourceUrl("localhost")).toBeNull();
    expect(normalizeSourceUrl("http://127.0.0.1/prices")).toBeNull();
    expect(normalizeSourceUrl("http://169.254.169.254/latest/meta-data/")).toBeNull();
    expect(normalizeSourceUrl("http://10.0.0.5/internal")).toBeNull();
    expect(normalizeSourceUrl("http://192.168.1.10/admin")).toBeNull();
    expect(normalizeSourceUrl("http://[::1]/test")).toBeNull();
    expect(normalizeSourceUrl("https://ahanonline.com:8080/test")).toBeNull();
  });

  it("رنج IPهای خصوصی/رزروشده را تشخیص می‌دهد", () => {
    expect(isPrivateOrReservedIp("127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("10.12.3.4")).toBe(true);
    expect(isPrivateOrReservedIp("172.16.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("192.168.1.1")).toBe(true);
    expect(isPrivateOrReservedIp("169.254.169.254")).toBe(true);
    expect(isPrivateOrReservedIp("::ffff:127.0.0.1")).toBe(true);
    expect(isPrivateOrReservedIp("185.143.233.1")).toBe(false);
  });

  it("DNS Rebinding به IP خصوصی را مسدود می‌کند", async () => {
    await expect(
      assertSafePublicUrl("https://evil.example.com/prices", async () => [{ address: "127.0.0.1" }]),
    ).rejects.toThrow("SSRF_BLOCKED_DNS_PRIVATE_IP");
  });

  it("تغییرمسیر (Redirect) به IP خصوصی و محتوای غیر HTML را مسدود می‌کند", async () => {
    const publicDns = async () => [{ address: "185.143.233.1" }];

    await expect(
      fetchSourceHtml("https://ahanmelal.com/redirect-ssrf", {
        dnsResolver: publicDns,
        fetchImpl: async () =>
          new Response(null, {
            status: 302,
            headers: { location: "http://169.254.169.254/latest/meta-data/" },
          }),
      }),
    ).rejects.toThrow("SSRF_BLOCKED_INVALID_URL");

    await expect(
      fetchSourceHtml("https://ahanmelal.com/binary", {
        dnsResolver: publicDns,
        fetchImpl: async () =>
          new Response(new Uint8Array([1, 2, 3]), {
            status: 200,
            headers: { "content-type": "application/octet-stream" },
          }),
      }),
    ).rejects.toThrow("نوع محتوای غیرمجاز");
  });
});

describe("bestMatch & ProductVariant / تطبیق تنوع و عدم حدس در ابهام (PB-09)", () => {
  const products: BotProduct[] = [
    { id: "p1", productId: "p1", variantId: null, slug: "milgard-16", name: "میلگرد آجدار 16" },
    { id: "p2", productId: "p2", variantId: null, slug: "milgard-18", name: "میلگرد آجدار 18" },
  ];

  it("نزدیک‌ترین محصول را انتخاب می‌کند", () => {
    expect(bestMatch("میلگرد آجدار 18 بناب", products)?.product.id).toBe("p2");
  });

  it("تنوع (ProductVariant) منطبق را با variantId دقیق برمی‌گرداند", () => {
    const targets: BotProduct[] = [
      {
        id: "prod-sheet",
        productId: "prod-sheet",
        variantId: null,
        slug: "black-sheet",
        name: "ورق سیاه",
      },
      {
        id: "prod-sheet",
        productId: "prod-sheet",
        variantId: "var-2mm-100x200",
        slug: "black-sheet",
        name: "ورق سیاه ۲ میل ۱۰۰۰×۲۰۰۰ فولاد مبارکه",
        dimensions: "1000x2000",
        thicknessMm: 2,
        manufacturer: "فولاد مبارکه",
      },
      {
        id: "prod-sheet",
        productId: "prod-sheet",
        variantId: "var-3mm-125x250",
        slug: "black-sheet",
        name: "ورق سیاه ۳ میل ۱۲۵۰×۲۵۰۰ فولاد مبارکه",
        dimensions: "1250x2500",
        thicknessMm: 3,
        manufacturer: "فولاد مبارکه",
      },
    ];

    const matched = bestMatch("ورق سیاه 2 میل 1000x2000 فولاد مبارکه", targets);
    expect(matched?.product.variantId).toBe("var-2mm-100x200");
    expect(matched?.score).toBeGreaterThanOrEqual(5);
  });

  it("در حالت ابهام (بدون سایز) هیچ محصولی انتخاب نمی‌شود", () => {
    expect(bestMatch("میلگرد آجدار", products)).toBeNull();
  });

  it("اگر تنها یک محصول از آن نوع باشد، تطبیق ضعیف برمی‌گردد", () => {
    const onlyAngle: BotProduct[] = [{ id: "n1", slug: "nabshi", name: "نبشی ۵۰×۵۰ ضخامت ۵" }];
    expect(bestMatch("نبشی ناب تبریز", onlyAngle)).toMatchObject({ product: { id: "n1" }, score: 1 });
  });

  it("اگر چند محصول از آن نوع باشد، حدس نمی‌زند", () => {
    const pipes: BotProduct[] = [
      { id: "l1", slug: "pipe-2", name: "لوله درزدار ۲ اینچ" },
      { id: "l2", slug: "pipe-4", name: "لوله بدون درز ۴ اینچ" },
    ];
    expect(bestMatch("لوله جدار چاه", pipes)).toBeNull();
  });
});

describe("استخراج‌گرهای تخصصی و کنترل خطاهای تطبیق واقعی", () => {
  it("ساختار دو‌ردیفهٔ زندهٔ آهن آنلاین را دقیق و بدون جابه‌جایی ردیف می‌خواند", () => {
    const liveHtml = `
      <table>
        <tr><td>12</td><td>بنگاه تهران</td><td>شاخه</td><td>125</td><td><div class="product-price" data-price="229090909">22,909,090</div></td></tr>
        <tr><td colspan="5">آخرین بروز رسانی : 1405/09/19 <span data-name="تیرآهن 12 ذوب آهن 12 متری IPE تهران"></span></td></tr>
        <tr><td>14</td><td>کارخانه</td><td>کیلوگرم</td><td>155</td><td><div class="product-price" data-price="1254545">125,450</div></td></tr>
        <tr><td colspan="5">آخرین بروز رسانی : 1405/09/19 <span data-name="تیرآهن 14 ذوب آهن 12 متری IPE کارخانه"></span></td></tr>
        <tr><td>14</td><td>بنگاه تهران</td><td>شاخه</td><td>155</td><td><div class="product-price" data-price="195454545">19,545,450</div></td></tr>
        <tr><td colspan="5">آخرین بروز رسانی : 1405/09/19 <span data-name="تیرآهن 14 ذوب آهن 12 متری IPE تهران"></span></td></tr>
      </table>`;
    const quotes = parserFor("https://ahanonline.com/product-category/beam/")(liveHtml);
    expect(quotes).toHaveLength(3);
    expect(quotes[0]).toMatchObject({
      label: "تیرآهن 12 ذوب آهن 12 متری IPE تهران",
      amount: 22_909_090,
      basis: "BRANCH",
      deliveryLocation: "TEHRAN_WAREHOUSE",
    });
    expect(quotes[1]).toMatchObject({
      label: "تیرآهن 14 ذوب آهن 12 متری IPE کارخانه",
      amount: 125_450,
      basis: "KILO",
      deliveryLocation: "FACTORY",
    });
    expect(quotes[2]).toMatchObject({
      label: "تیرآهن 14 ذوب آهن 12 متری IPE تهران",
      amount: 19_545_450,
      basis: "BRANCH",
      deliveryLocation: "TEHRAN_WAREHOUSE",
    });
    expect(quotes[0].declaredAt).toBeInstanceOf(Date);
  });

  it("ستون «به کیلوگرم (تومان)» را در آهن پرایس می‌خواند و ستون نوسان را نادیده می‌گیرد", () => {
    const ahanpriceHtml = `
      <title>قیمت هاش سبک و سنگین | آهن پرایس</title>
      <table>
        <tr><th>سایز</th><th>مشخصات محصول</th><th>وزن</th><th>به کیلوگرم (تومانءءء)</th><th>نوسان (تومانءءء)</th><th>تاریخ</th></tr>
        <tr><td>20</td><td>هاش 20 سنگین بنگاه تهران</td><td>615</td><td>۲۷۲٬۷۲۷</td><td>۱۰٬۰۰۰</td><td>1405/09/21</td></tr>
        <tr><td>14</td><td>هاش 14 سبک بنگاه تهران</td><td>296</td><td>۲۵۴٬۵۴۵</td><td>۰</td><td>1405/09/21</td></tr>
      </table>`;
    const quotes = parserFor("https://ahanprice.com/Price/هاش")(ahanpriceHtml);
    expect(quotes).toHaveLength(2);
    expect(quotes[0]).toMatchObject({
      label: "هاش 20 سنگین بنگاه تهران",
      amount: 272_727,
      basis: "KILO",
      declaredAt: new Date("2026-12-12T12:00:00Z"),
      declaredDateOnly: true,
      deliveryLocation: "TEHRAN_WAREHOUSE",
    });
    expect(quotes[1]?.amount).toBe(254_545);
  });

  it("صفحهٔ عرشهٔ آهن پرایس را با زمینهٔ «ورق عرشه فولادی» می‌خواند", () => {
    const html = `
      <title>قیمت عرشه فولادی | خرید عرشه فولادی | آهن پرایس</title>
      <h1>قیمت عرشه فولادی</h1>
      <table>
        <tr><th>ضخامت</th><th>مشخصات محصول</th><th>قیمت <small>(تومانءءء)</small></th><th>نوسان <small>(تومانءءء)</small></th><th>تاریخ</th><th>دسترسی</th></tr>
        <tr><td>0.8</td><td>قیمت عرشه فولادی 0.8 میل هفت الماس</td><td>۲۲۳٬۷۲۷</td><td>0</td><td>1405/10/06</td><td></td></tr>
      </table>`;
    const quotes = parserFor("https://ahanprice.com/Price/عرشه-فولادی")(html);
    expect(quotes).toHaveLength(1);
    expect(quotes[0]).toMatchObject({ label: "ورق عرشه فولادی 0.8 میل هفت الماس", amount: 223_727 });
  });

  it("کسرهای اعشاری فارسی، اینچی لوله و تطبیق تیرآهن/پروفیل/استیل را بدون خطا جدا می‌کند", () => {
    expect(normalizeFa("ورق گالوانیزه ۰/۵")).toBe("ورق گالوانیزه 0.5");
    expect(normalizeFa("لوله درز مستقیم صنعتی 1/2 2 اینچ")).toContain("2.5 اینچ");
    expect(normalizeFa("تاریخ 1405/09/18 ورق 2")).toContain("1405 09 18");

    // پروفیل 2 میل هرگز با پروفیل 1.5 میل تطبیق نمی‌شود
    const p15: BotProduct = {
      id: "p15",
      slug: "profile-20x20-15",
      name: "پروفیل ساختمانی ۲۰×۲۰ ضخامت ۱٫۵",
      dimensions: "۲۰×۲۰ میلی‌متر",
      thicknessMm: "1.5",
    };
    expect(scoreTargetMatch("پروفیل 2 میل 20*20 صدرا", p15)).toBe(0);
    expect(scoreTargetMatch("قوطی 20 * 20 اهواز و گیلان | 2 | 6 | کیلوگرم", p15)).toBe(0);

    // تیرآهن 14 (140) و هاش 20 (IPB 200) به‌درستی تطبیق می‌شوند و سایزهای متفاوت رد می‌شوند
    const beam14: BotProduct = {
      id: "b14",
      slug: "beam-140",
      name: "تیرآهن IPE ۱۴۰",
      dimensions: "ارتفاع ۱۴۰ میلی‌متر",
      lengthMm: "12000",
      standard: "DIN 1025",
    };
    expect(scoreTargetMatch("تیرآهن 14 ذوب آهن 12 متری IPE تهران", beam14)).toBeGreaterThanOrEqual(3);
    expect(scoreTargetMatch("تیرآهن 20 ذوب آهن 12 متری IPE تهران", beam14)).toBe(0);

    // کالاهای تخصصی (استیل/گالوانیزه/مبلی) با پروفیل معمولی یا ناودانی قاطی نمی‌شوند
    const steel304: BotProduct = {
      id: "s304",
      slug: "steel-304",
      name: "پروفیل استیل ۳۰۴ نگیر",
      dimensions: "۴۰×۴۰ میلی‌متر",
      thicknessMm: "1.5",
    };
    expect(scoreTargetMatch("پروفیل 40*40 ضخامت 1.5 میل", steel304)).toBe(0);
    expect(scoreTargetMatch("ناودانی ایرانی سایز 14 مگا استیل", steel304)).toBe(0);

    const black50: BotProduct = {
      id: "b50",
      slug: "box-50x50-2",
      name: "قوطی پروفیل ۵۰×۵۰ ضخامت ۲",
      dimensions: "۵۰×۵۰ میلی‌متر",
      thicknessMm: "2",
    };
    expect(scoreTargetMatch("قوطی 50 * 50 گالوانیزه | 2 | 6", black50)).toBe(0);

    // رده لوله تفکیک می‌شود
    const pipe4Sch40: BotProduct = {
      id: "pipe4",
      slug: "seamless-4",
      name: "لوله بدون درز ۴ اینچ",
      dimensions: "قطر ۱۱۴٫۳ میلی‌متر",
      thicknessMm: "6",
      standard: "ASTM A106",
      manufacturer: null,
    };
    expect(
      scoreTargetMatch("لوله بدون درز - 4 اینچ - رده 40 - 6 متری | ۱۱۴/۳ x ۶/۰۲ | ۴ | ۶", {
        ...pipe4Sch40,
        name: "لوله بدون درز ۴ اینچ رده ۴۰",
      }),
    ).toBeGreaterThanOrEqual(5);
    expect(
      scoreTargetMatch("لوله مانیسمان 4 رده 20", {
        ...pipe4Sch40,
        name: "لوله بدون درز ۴ اینچ رده ۴۰",
      }),
    ).toBe(0);
  });

  it("شماره تلفن‌های متنی را در extractQuotes به عنوان قیمت استخراج نمی‌کند", () => {
    const prose = `<p>برای استعلام قیمت پروفیل درب و پنجره با شماره تماس 02152402 بگیرید.</p>`;
    expect(extractQuotes(prose)).toHaveLength(0);
  });

  it("در صورت کندی یا قفل شدن DNS با DNS_LOOKUP_TIMEOUT متوقف می‌شود", async () => {
    await expect(
      assertSafePublicUrl(
        "https://ahanmelal.com/prices",
        () => new Promise(() => {}),
        50,
      ),
    ).rejects.toThrow("DNS_LOOKUP_TIMEOUT");
  });
});

describe("تلاش دوباره برای خطای گذرا (PB-13)", () => {
  it("تایم‌اوت و خطای شبکه و 5xx قابل تکرار است", () => {
    const timeout = new Error("The operation was aborted due to timeout");
    timeout.name = "TimeoutError";
    expect(isRetryableSourceError(timeout)).toBe(true);
    expect(isRetryableSourceError(new TypeError("fetch failed"))).toBe(true);
    expect(isRetryableSourceError(new Error("پاسخ 503 از https://ahanonline.com/x"))).toBe(true);
    expect(isRetryableSourceError(new Error("پاسخ 429 از https://pivan.co/x"))).toBe(true);
  });

  it("علت واقعی خطای شبکه در پیام منبع ثبت می‌شود", () => {
    const cause = Object.assign(new Error("getaddrinfo ENOTFOUND pivan.co"), { code: "ENOTFOUND" });
    const failing = new TypeError("fetch failed", { cause });
    expect(sourceErrorMessage(failing)).toBe("fetch failed (ENOTFOUND: getaddrinfo ENOTFOUND pivan.co)");
    expect(sourceErrorMessage(new Error("SSRF_DNS_EMPTY"))).toBe("SSRF_DNS_EMPTY");
  });

  it("بودجهٔ زمان اجرا زیر مهلت ۱۲۰ ثانیه‌ای Nginx می‌ماند", () => {
    expect(PRICE_BOT_RUN_BUDGET_MS).toBeGreaterThan(90_000);
    expect(PRICE_BOT_RUN_BUDGET_MS).toBeLessThan(115_000);
  });

  it("اجرای داخلی مهلت بیشتری برای هر صفحه و کل اجرا دارد", () => {
    expect(INTERNAL_FETCH_TIMEOUT_MS).toBeGreaterThan(30_000);
    expect(INTERNAL_PRICE_BOT_RUN_BUDGET_MS).toBeGreaterThan(PRICE_BOT_RUN_BUDGET_MS);
    // هر صفحه حداقل دو تلاش کامل در بودجهٔ اجرای داخلی جا می‌شود
    expect(INTERNAL_FETCH_TIMEOUT_MS * 2).toBeLessThan(INTERNAL_PRICE_BOT_RUN_BUDGET_MS);
  });

  it("بدترین زمان همهٔ منابع پیش‌فرض از بودجهٔ اجرا بیشتر نیست", () => {
    // برداشت ترب از پایگاه داده خوانده می‌شود، نه از شبکه.
    const sources = DEFAULT_PRICE_SOURCES.filter((source) => !isTorobUrl(source.url)).length;
    const waves = Math.ceil(sources / FETCH_CONCURRENCY);
    const worstRunMs = waves * SOURCE_WORST_CASE_MS;
    // اگر این تست رد شد یعنی باید بودجه یا تعداد صفحه‌ها تنظیم شود.
    expect(
      worstRunMs,
      `${sources} منبع / ${FETCH_CONCURRENCY} هم‌زمان = ${waves} موج × ${SOURCE_WORST_CASE_MS}ms = ${worstRunMs}ms`,
    ).toBeLessThanOrEqual(PRICE_BOT_RUN_BUDGET_MS);
  });

  it("خطای اتصال دامنه را از خطای همان صفحه جدا می‌کند", () => {
    expect(isHostDownError(new TypeError("fetch failed (ENOTFOUND: getaddrinfo ENOTFOUND pivan.co)"))).toBe(true);
    expect(isHostDownError(new Error("This operation was aborted due to timeout"))).toBe(true);
    expect(isHostDownError(new Error("پاسخ 404 از https://ahanmelal.com/x"))).toBe(false);
    expect(isHostDownError(new Error("نوع محتوای غیرمجاز (application/pdf)"))).toBe(false);
  });

  it("خطای دائمی تکرار نمی‌شود", () => {
    expect(isRetryableSourceError(new Error("SSRF_BLOCKED_PRIVATE_IP"))).toBe(false);
    expect(isRetryableSourceError(new Error("پاسخ 404 از https://ahanmelal.com/x"))).toBe(false);
    expect(isRetryableSourceError(new Error("نوع محتوای غیرمجاز (application/pdf)"))).toBe(false);
    expect(isRetryableSourceError(new Error("حجم پاسخ منبع بیش از سقف مجاز است"))).toBe(false);
  });
});

describe("market source amount integrity", () => {
  it("does not multiply decimals or parse signed amounts into positive rates", () => {
    const html = `<table>
      <tr><td>ورق سیاه ۲ میل</td><td>125000.5</td><td>تومان</td></tr>
      <tr><td>پروفیل ۲۰×۴۰</td><td>-125000</td><td>تومان</td></tr>
      <tr><td>ورق روغنی ۲ میل</td><td>۱۲۵٬۰۰۰</td><td>تومان</td></tr>
    </table>`;
    expect(extractQuotes(html)).toEqual([expect.objectContaining({ amount: 125000 })]);
  });

  it("preserves a sheet basis and a row's rial indication instead of defaulting to kilo or toman", () => {
    const html = `<table>
      <tr><th>محصول</th><th>قیمت به برگ</th><th>تاریخ</th></tr>
      <tr><td>ورق سیاه ۲ میل</td><td>9,600,000 ریال</td><td>۱۴۰۵/۰۹/۲۵</td></tr>
    </table>`;
    expect(parserFor("https://ahanprice.com/Price/sheet")(html)).toEqual([
      expect.objectContaining({ amount: 960000, basis: "SHEET", declaredDateOnly: true }),
    ]);
  });

  it("separates glued Persian-digit grade codes so استیل304 never matches grade 201", () => {
    const target201 = {
      id: "p-steel-201",
      slug: "steel-201",
      name: "پروفیل استیل ۲۰۱ — ۴۰×۴۰ ضخامت 1 گرید 201 شاخه ۶ متری",
      thicknessMm: 1,
      dimensions: "40x40",
      lengthMm: 6000,
    };
    const target304 = {
      id: "p-steel-304",
      slug: "steel-304",
      name: "پروفیل استیل ۳۰۴ — ۴۰×۴۰ ضخامت 1 گرید 304 شاخه ۶ متری",
      thicknessMm: 1,
      dimensions: "40x40",
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("پروفیل استیل304 - 40 x40 - 1 - 6 متری", target201)).toBe(0);
    expect(scoreTargetMatch("پروفیل استیل304 - 40 x40 - 1 - 6 متری", target304)).toBeGreaterThanOrEqual(3);
  });

  it("matches پروفیل مبلی to light cold-rolled ST12 profiles without leaking into structural profiles, and normalizes 304L", () => {
    const lightProfile: BotProduct = {
      id: "p-light-09",
      slug: "light-20x20-09",
      name: "قوطی و پروفیل سبک ۲۰×۲۰ ضخامت ۰٫۹ (روغنی و مشکی) — ۲۰×۲۰ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219",
      thicknessMm: 0.9,
      dimensions: "۲۰×۲۰ میلی‌متر",
      lengthMm: 6000,
    };
    const structuralProfile: BotProduct = {
      id: "p-struct-20",
      slug: "struct-20x20-15",
      name: "پروفیل ساختمانی ۲۰×۲۰ ضخامت ۱٫۵ — ۲۰×۲۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219",
      thicknessMm: 1.5,
      dimensions: "۲۰×۲۰ میلی‌متر",
      lengthMm: 6000,
    };
    const sheet430: BotProduct = {
      id: "p-sheet-430",
      slug: "sheet-430",
      name: "ورق استیل ۴۳۰ بگیر ضخامت ۱ — ۱۰۰۰×۲۰۰۰ میلی‌متر · گرید 430 بگیر",
      thicknessMm: 1,
      dimensions: "۱۰۰۰×۲۰۰۰ میلی‌متر",
    };

    expect(scoreTargetMatch("پروفیل مبلی 0.9 میل ابعاد 20*20", lightProfile)).toBeGreaterThanOrEqual(3);
    expect(scoreTargetMatch("پروفیل مبلی ضخامت 0/9 میلیمتر - 20 در 20", lightProfile)).toBeGreaterThanOrEqual(3);
    expect(scoreTargetMatch("پروفیل مبلی 0.7 میل ابعاد 20*20", lightProfile)).toBe(0);
    expect(scoreTargetMatch("پروفیل مبلی 0.9 میل ابعاد 20*20", structuralProfile)).toBe(0);
    expect(scoreTargetMatch("ورق استیل 304L ضخامت 1 ابعاد 1000*2000", sheet430)).toBe(0);
  });

  it("blocks stale/bogus ahanbazar rows and prevents cross-grade, cross-type, cross-schedule, and wrong-size matches", () => {
    const parseAhanBazar = parserFor("https://ahanbazar.com/price/pipe/");
    const ahanBazarHtml = `
      <div><span>قیمت امروز</span><time dateTime="2026-12-21T08:00:00Z">امروز</time></div>
      <section>
        <time dateTime="2026-10-25T10:00:00Z">قدیمی</time>
        <table>
          <tr data-sprice="1,920,000" data-s2="34">
            <td data-q="لوله سیاه درزدار 2 اینچ">لوله</td><td>شاخه</td><td>1,920,000</td>
          </tr>
          <tr data-sprice="9,500,000" data-s2="34">
            <td data-q="لوله سیاه درزدار 2 اینچ">لوله</td><td>شاخه</td><td>9,500,000</td>
          </tr>
        </table>
      </section>
      <section>
        <time dateTime="2026-12-06T09:30:00Z">پانزده روز قبل</time>
        <table>
          <tr data-sprice="245,000" data-s2="1">
            <td data-q="ورق عرشه فولادی گالوانیزه 1 میل هفت الماس">ورق</td><td>کیلوگرم</td><td>245,000</td>
          </tr>
        </table>
      </section>`;
    const abQuotes = parseAhanBazar(ahanBazarHtml);
    expect(abQuotes).toHaveLength(2);
    // ۱٫۹۲ میلیون برای شاخه ۳۴ کیلویی (۵۶ هزار تومان/کیلو) حذف می‌شود
    expect(abQuotes.some((q) => q.amount === 1_920_000)).toBe(false);
    // تاریخ واقعی بخش (نه هدر امروز) ثبت می‌شود
    expect(abQuotes[0]).toMatchObject({
      amount: 9_500_000,
      basis: "BRANCH",
      declaredAt: new Date("2026-10-25T10:00:00.000Z"),
      declaredDateOnly: false,
    });
    expect(abQuotes[1]).toMatchObject({
      amount: 245_000,
      basis: "KILO",
      declaredAt: new Date("2026-12-06T09:30:00.000Z"),
      declaredDateOnly: false,
    });

    // ورق عرشه فولادی و گالوانیزه معمولی در هر دو جهت جدا می‌مانند
    const deckSheet: BotProduct = {
      id: "p-deck",
      slug: "deck-sheet",
      name: "ورق عرشه فولادی گالوانیزه (سقف کامپوزیت)",
      thicknessMm: 1,
    };
    const galvSheet: BotProduct = {
      id: "p-galv",
      slug: "galv-1",
      name: "ورق گالوانیزه ضخامت ۱ — ۱۲۵۰×۲۵۰۰ میلی‌متر · EN 10346",
      thicknessMm: 1,
    };
    expect(scoreTargetMatch("ورق گالوانیزه 1 میل عرض 1250 هفت الماس", deckSheet)).toBe(0);
    expect(scoreTargetMatch("ورق عرشه فولادی گالوانیزه 1 میل هفت الماس", galvSheet)).toBe(0);

    // پروفیل استیل خام ۳۰۴ نباید قیمت دکوراتیو طلایی PVD شود
    const decorativeSteel: BotProduct = {
      id: "p-deco",
      slug: "steel-deco",
      name: "پروفیل استیل دکوراتیو طلایی PVD و خش‌دار — ۴۰×۴۰ میلی‌متر · ضخامت 1 میلی‌متر · گرید 304 نگیر",
      dimensions: "40x40",
      thicknessMm: 1,
    };
    expect(scoreTargetMatch("پروفیل استیل 304 ابعاد 40*40 ضخامت 1", decorativeSteel)).toBe(0);

    // ورق A516 گرید 70 نباید قیمت ورق سیاه ST37 شود
    const blackSt37: BotProduct = {
      id: "p-st37",
      slug: "black-10",
      name: "ورق سیاه ضخامت ۱۰ — ۱۵۰۰×۶۰۰۰ میلی‌متر · گرید ST37",
      dimensions: "1500x6000",
      thicknessMm: 10,
      standard: "ST37",
    };
    expect(scoreTargetMatch("ورق A516 گرید 70 ضخامت 10 ابعاد 1500*6000", blackSt37)).toBe(0);

    // ناودانی سایز 12 نباید با ناودانی 10 تطبیق شود
    const channel10: BotProduct = {
      id: "p-ch10",
      slug: "channel-10",
      name: "ناودانی ۱۰ — ارتفاع ۱۰۰ میلی‌متر · ضخامت 4.5 میلی‌متر · شاخه 6 متری · EN 10279",
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("ناودانی ایرانی سایز 12 ،6 متری، شکفته", channel10)).toBe(0);
    expect(scoreTargetMatch("ناودانی ایرانی سایز 10 ،6 متری، شکفته", channel10)).toBeGreaterThanOrEqual(3);

    // لوله بدون درز ۴ اینچ (۶ میلی‌متر = رده ۴۰) نباید با رده ۲۰ یا ۸۰ قاطی شود
    const seamless4: BotProduct = {
      id: "p-seam4",
      slug: "seamless-4",
      name: "لوله بدون درز ۴ اینچ — قطر ۱۱۴٫۳ میلی‌متر · ضخامت 6 میلی‌متر · شاخه 6 متری · ASTM A106",
      thicknessMm: 6,
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("لوله مانیسمان چین رده 40 - 4 | 114.3 | 40 | 6.02 | 6 | شاخه", seamless4)).toBeGreaterThanOrEqual(5);
    expect(scoreTargetMatch("لوله مانیسمان چین رده 20 - 4 | 114.3 | 20 | 4.5 | 6 | شاخه", seamless4)).toBe(0);
    expect(scoreTargetMatch("لوله مانیسمان چین رده 80 - 4 | 114.3 | 80 | 8.56 | 6 | شاخه", seamless4)).toBe(0);

    // تیرآهن بال‌پهن هاش / IPB 200 و تیرآهن معمولی IPE 200 در هر دو جهت جدا هستند
    const ipb200: BotProduct = {
      id: "p-ipb200",
      slug: "ipb-200",
      name: "تیرآهن IPB ۲۰۰ — ارتفاع ۲۰۰ میلی‌متر، بال پهن · شاخه 12 متری · DIN 1025",
      lengthMm: 12000,
    };
    const ipe200: BotProduct = {
      id: "p-ipe200",
      slug: "ipe-200",
      name: "تیرآهن IPE ۲۰۰ — ارتفاع ۲۰۰ میلی‌متر · شاخه 12 متری · DIN 1025",
      lengthMm: 12000,
    };
    expect(scoreTargetMatch("تیرآهن 20 فایکو بنگاه تهران", ipb200)).toBe(0);
    expect(scoreTargetMatch("تیرآهن 20 فایکو بنگاه تهران", ipe200)).toBeGreaterThanOrEqual(3);
    expect(scoreTargetMatch("هاش HEA سایز 20 | 12 | 508 | کیلوگرم | 20 | انبار", ipb200)).toBeGreaterThanOrEqual(3);
    expect(scoreTargetMatch("هاش20 سبک , بنگاه تهران", ipe200)).toBe(0);

    // پروفیل زد نباید با قوطی/پروفیل دارای ابعاد تطبیق شود
    const box40: BotProduct = {
      id: "p-box40",
      slug: "box-40x40-25",
      name: "پروفیل صنعتی ۴۰×۴۰ ضخامت ۲٫۵ — ۴۰×۴۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37",
      dimensions: "40x40",
      thicknessMm: 2.5,
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("پروفیل زد (z) 18 فولاد مبارکه | 18 | 2.5 | 6 | کیلوگرم", box40)).toBe(0);

    // بازه ضخامت نامنطبق (0.5 تا 0.6) برای پروفیل 0.9 رد می‌شود ولی بازه 0.7 تا 1.5 می‌پذیرد
    const light09: BotProduct = {
      id: "p-light09",
      slug: "light-20x20-09",
      name: "قوطی و پروفیل سبک ۲۰×۲۰ ضخامت ۰٫۹ (روغنی و مشکی) — ۲۰×۲۰ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده",
      dimensions: "20x20",
      thicknessMm: 0.9,
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("قوطی 20*20 مبلی | 0.5 تا 0.6 | 6 | کیلوگرم", light09)).toBe(0);
    expect(scoreTargetMatch("قوطی 20*20 مبلی | 0.7 تا 1.5 | 6 | کیلوگرم", light09)).toBeGreaterThanOrEqual(3);

    // ردیف لوله چندسایزی (1/2-4) هرگز صرفاً بر اساس طول ۶ متری به لوله ۲ اینچ وصل نمی‌شود
    const pipe2Inch: BotProduct = {
      id: "p-pipe2",
      slug: "pipe-2",
      name: "لوله درزدار ۲ اینچ — قطر ۶۰٫۳ میلی‌متر · ضخامت 3.6 میلی‌متر · شاخه 6 متری · ASTM A53",
      thicknessMm: 3.6,
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("لوله گاز کچو 1/2-4 | 1/2 | 2/6 تا 4/2 | 6 | کارخانه اصفهان", pipe2Inch)).toBe(0);
  });

  it("uses whole-token coating matching (کیلوگرم != گرم) and allows bounded same-grade non-decorative stainless thickness matching", () => {
    const pipe2Inch: BotProduct = {
      id: "p-pipe2",
      slug: "pipe-2",
      name: "لوله درزدار ۲ اینچ — قطر ۶۰٫۳ میلی‌متر · ضخامت 3.6 میلی‌متر · شاخه 6 متری · ASTM A53",
      thicknessMm: 3.6,
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("لوله 2 صنعتی | 60.3 | 30.8 | 3.5 | 6 | کارخانه | کیلوگرم | امروز", pipe2Inch)).toBeGreaterThanOrEqual(5);

    const sheet430: BotProduct = {
      id: "p-s430",
      slug: "sheet-430",
      name: "ورق استیل ۴۳۰ بگیر ضخامت ۰٫۸ — ۱۰۰۰×۲۰۰۰ میلی‌متر · ضخامت 0.8 میلی‌متر · گرید 430 بگیر · ASTM A240",
      dimensions: "1000x2000",
      thicknessMm: 0.8,
      standard: "ASTM A240",
    };
    expect(scoreTargetMatch("ورق استیل ورق استیل 430 | ۰/۶ | ۱۲۵ | 430 | خشدار | رول | انبار تهران | کیلوگرم", sheet430)).toBeGreaterThanOrEqual(3);
    expect(scoreTargetMatch("ورق استیل ورق استیل 430 | ۱ | ۱۰۰ | 430 | براق | رول | انبار تهران | کیلوگرم", sheet430)).toBeGreaterThanOrEqual(3);
    // ضخامت‌های دور و گرید متفاوت همچنان رد می‌شوند
    expect(scoreTargetMatch("ورق استیل ورق استیل 430 | ۱/۵ | ۱۰۰ | 430 | براق | رول | انبار تهران | کیلوگرم", sheet430)).toBe(0);
    expect(scoreTargetMatch("ورق استیل ورق استیل 304 | ۱ | ۱۰۰ | 304L | براق | رول | انبار تهران | کیلوگرم", sheet430)).toBe(0);

    const profile304Raw: BotProduct = {
      id: "p-304-raw",
      slug: "profile-304",
      name: "پروفیل استیل ۳۰۴ نگیر (۲۰×۲۰ تا ۴۰×۴۰) — ۴۰×۴۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554",
      dimensions: "40x40",
      thicknessMm: 1.5,
      lengthMm: 6000,
    };
    const profile304Pvd: BotProduct = {
      id: "p-304-pvd",
      slug: "profile-304-pvd",
      name: "پروفیل استیل دکوراتیو طلایی PVD و خش‌دار — ۴۰×۴۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر",
      dimensions: "40x40",
      thicknessMm: 1.5,
      lengthMm: 6000,
    };
    const carbonProfile: BotProduct = {
      id: "p-carbon-40",
      slug: "box-40x40-15",
      name: "پروفیل ساختمانی ۴۰×۴۰ ضخامت ۱٫۵ — ۴۰×۴۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37",
      dimensions: "40x40",
      thicknessMm: 1.5,
      lengthMm: 6000,
    };
    expect(scoreTargetMatch("پروفیل استیل304 - 40 x40 - 1 - 6 متری | ۱ | ۴۰ x ۴۰ | انبار تهران | کیلوگرم", profile304Raw)).toBeGreaterThanOrEqual(5);
    expect(scoreTargetMatch("پروفیل استیل304 - 40 x40 - 1 - 6 متری | ۱ | ۴۰ x ۴۰ | انبار تهران | کیلوگرم", profile304Pvd)).toBe(0);
    expect(scoreTargetMatch("پروفیل 40x40 ضخامت 2 میل 6 متری", carbonProfile)).toBe(0);
  });
});

describe("familyNameForMatching / نام خانوادهٔ سایز در تطبیق تنوع", () => {
  it("اعداد و بازهٔ سایز نام محصول ورق و پروفیل را حذف و گرید را حفظ می‌کند", () => {
    expect(familyNameForMatching("ورق روغنی ۰٫۴ تا ۱٫۲۵ میل")).toBe("ورق روغنی");
    expect(familyNameForMatching("قوطی پروفیل مربع ۵۰×۵۰ تا ۱۰۰×۱۰۰")).toBe("قوطی پروفیل مربع");
    expect(familyNameForMatching("پروفیل استیل ۳۰۴ نگیر (۲۰×۲۰ تا ۸۰×۴۰)")).toBe("پروفیل استیل 304 نگیر");
    expect(familyNameForMatching("ورق سیاه ۱٫۵ تا ۵ میل (عرض ۱۰۰۰، ۱۲۵۰ و ۱۵۰۰)")).toBe("ورق سیاه");
    expect(familyNameForMatching("قوطی پروفیل ۴۰×۴۰ ضخامت ۲")).toBe("قوطی پروفیل");
  });

  it("نام سایر کالاها مثل تیرآهن و میلگرد را دست نمی‌زند", () => {
    expect(familyNameForMatching("تیرآهن IPE ۱۴۰")).toBe("تیرآهن IPE ۱۴۰");
    expect(familyNameForMatching("میلگرد آجدار ۱۲ گرید A2")).toBe("میلگرد آجدار ۱۲ گرید A2");
  });

  it("سایز داخل نام بازه‌ای محصول به تنوع دیگری نسبت داده نمی‌شود", () => {
    const productName = "قوطی پروفیل مربع ۵۰×۵۰ تا ۱۰۰×۱۰۰";
    const variant = (id: string, title: string, dims: string, t: number): BotProduct => ({
      id: "p",
      productId: "p",
      variantId: id,
      slug: "box",
      name: `${familyNameForMatching(productName)} ${title}`,
      dimensions: dims,
      thicknessMm: t,
    });
    const targets = [
      variant("v50", "۵۰×۵۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری", "۵۰×۵۰ میلی‌متر", 3),
      variant("v60", "۶۰×۶۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری", "۶۰×۶۰ میلی‌متر", 3),
      variant("v100", "۱۰۰×۱۰۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری", "۱۰۰×۱۰۰ میلی‌متر", 3),
    ];
    expect(scoreTargetMatch("قوطی 50x50 ضخامت 3", targets[1])).toBe(0);
    expect(scoreTargetMatch("قوطی 100x100 ضخامت 3", targets[0])).toBe(0);
    expect(bestMatch("قوطی 60x60 ضخامت 3", targets)?.product.variantId).toBe("v60");
  });
});

describe("matchTargets / پخش نرخ کیلویی یک ضخامت به ابعاد مختلف برگ", () => {
  const base = { productId: "galv", id: "galv", slug: "galv", standard: "EN 10346", unitOfSale: "کیلوگرم" };
  const a = { ...base, variantId: "a", isDefault: true, thicknessMm: 0.5, name: "ورق گالوانیزه ۱۰۰۰×۲۰۰۰ میلی‌متر · ضخامت 0.5 میلی‌متر · EN 10346" };
  const b = { ...base, variantId: "b", thicknessMm: 0.5, name: "ورق گالوانیزه ضخامت 0.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · EN 10346" };
  const coated = { ...base, variantId: "c", thicknessMm: 0.5, name: "ورق گالوانیزه ۱۰۰۰×۲۰۰۰ میلی‌متر · ضخامت 0.5 میلی‌متر · پوشش روی ۲۲۰ گرم · EN 10346" };
  const thicker = { ...base, variantId: "d", thicknessMm: 0.6, name: "ورق گالوانیزه ضخامت 0.6 میلی‌متر · ۱۲۵۰×۲۵۰۰ · EN 10346" };
  const other = { productId: "oil", id: "oil", slug: "oil", variantId: "e", thicknessMm: 0.5, unitOfSale: "کیلوگرم", name: "ورق روغنی ضخامت 0.5 میلی‌متر · ۱۰۰۰×۲۰۰۰" };
  const targets = [a, b, coated, thicker, other];

  it("نرخ یک ضخامت را به همهٔ ابعاد برگ همان محصول می‌رساند، نه به ضخامت یا پوشش دیگر", () => {
    const result = matchTargets("ورق گالوانیزه 0.5 میل کاشان | 1 | رول | 246,364", targets);
    expect(result?.products.map((p) => p.variantId).sort()).toEqual(["a", "b"]);
    expect(result?.sizeFanOut).toBe(true);
  });

  it("وقتی هم‌خانوادهٔ ابعادی نیست، مثل bestMatch یک هدف برمی‌گرداند", () => {
    const result = matchTargets("ورق گالوانیزه 0.6 میل کاشان | 1.25 | رول | 239,091", targets);
    expect(result?.products.map((p) => p.variantId)).toEqual(["d"]);
    expect(result?.sizeFanOut).toBe(false);
  });

  it("ضخامتی که در سایت نیست تطبیق نمی‌خورد", () => {
    expect(matchTargets("ورق گالوانیزه 0.45 میل کاشان | 1 | رول | 261,818", targets)).toBeNull();
  });
});

describe("matchTargets / پروفیل", () => {
  it("نرخ یک سایز قوطی به سایز دیگر با همان ضخامت پخش نمی‌شود", () => {
    const base = { productId: "box", id: "box", slug: "box", unitOfSale: "کیلوگرم", thicknessMm: 2 };
    const t40 = { ...base, variantId: "40", name: "قوطی پروفیل مربع ۴۰×۴۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه ۶ متری" };
    const t50 = { ...base, variantId: "50", name: "قوطی پروفیل مربع ۵۰×۵۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه ۶ متری" };
    const result = matchTargets("قوطی 40 * 40 فولاد مبارکه | 2 | 6 | 15 | کیلوگرم | 165,000", [t40, t50]);
    expect(result?.products.map((p) => p.variantId)).toEqual(["40"]);
  });
});
