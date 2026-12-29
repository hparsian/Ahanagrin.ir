import { describe, expect, it } from "vitest";
import { parserFor, parseTorob } from "./price-bot";
import { DEFAULT_PRICE_SOURCES, TOROB_PRICE_SOURCES, TOROB_SNAPSHOT_URL } from "./price-bot-sources";
import { parseTorobPaste } from "./torob-snapshot";
import { torobOnlyIsCorroborated, TOROB_SITE_KEY } from "./reviewed-market-publication";

const body = JSON.stringify({
  results: [
    { name1: "ورق عرشه فولادی 80 هفت الماس", name2: "", price: 219091, price_text: "۲۱۹٬۰۹۱ تومان" },
    { name1: "ورق عرشه فولادی (متال دک) ضخامت 1 میل", name2: "", price: 2750000, price_text: "۲٬۷۵۰٬۰۰۰ تومان" },
    { name1: "پروفیل 40×40 ضخامت 2 قیمت هر شاخه", name2: "", price: 1650000 },
    { name1: "پروفیل 40×40 ضخامت 2 شاخه 6 متری", name2: "", price: 1700000 },
    { name1: "ورق روغنی 1 میل", name2: "", price: 0, price_text: "ناموجود" },
    { name1: "ورق سیاه 2 میل", name2: "", price: 150000, price_text: "ناموجود" },
    { name1: "گوشی موبایل", name2: "", price: 9000000 },
  ],
});

describe("منبع قیمت ترب", () => {
  it("فقط نرخ با مبنای روشن را برمی‌دارد", () => {
    const quotes = parseTorob(body);
    expect(quotes.map((q) => [q.amount, q.basis])).toEqual([
      [219091, "KILO"],
      [1650000, "BRANCH"],
    ]);
    expect(quotes[0].parserVersion).toBe("torob-v1");
  });

  it("JSON خراب یا بدون نتیجه هیچ نرخی نمی‌دهد", () => {
    expect(parseTorob("<html>captcha</html>")).toEqual([]);
    expect(parseTorob("{}")).toEqual([]);
  });

  it("پارسر و فهرست منابع ترب ثبت شده است", () => {
    expect(parserFor(TOROB_SNAPSHOT_URL)).toBe(parseTorob);
    expect(TOROB_PRICE_SOURCES).toHaveLength(1);
    expect(DEFAULT_PRICE_SOURCES).toEqual(expect.arrayContaining(TOROB_PRICE_SOURCES));
    expect(new URL(TOROB_PRICE_SOURCES[0].url).hostname).toBe(TOROB_SITE_KEY);
  });

  it("نرخ تنهای ترب با دو آگهی هم‌خوان منتشر می‌شود و با یک آگهی نه", () => {
    const used = [{ domain: TOROB_SITE_KEY }];
    expect(torobOnlyIsCorroborated(used, [{ label: "الف", amount: 220000 }], 220000)).toBe(false);
    expect(torobOnlyIsCorroborated(used, [{ label: "الف", amount: 220000 }, { label: "الف", amount: 220000 }], 220000)).toBe(false);
    expect(torobOnlyIsCorroborated(used, [{ label: "الف", amount: 220000 }, { label: "ب", amount: 300000 }], 220000)).toBe(false);
    expect(torobOnlyIsCorroborated(used, [{ label: "الف", amount: 220000 }, { label: "ب", amount: 216364 }], 220000)).toBe(true);
    expect(torobOnlyIsCorroborated([{ domain: "ahanmelal.com" }, ...used], [], 220000)).toBe(true);
  });

  it("متن چسبانده‌شدهٔ پنل را به نتایج ترب تبدیل می‌کند", () => {
    const parsed = parseTorobPaste("# ورق عرشه\nورق عرشه فولادی 70 کاشان | ۲۲۲,۷۲۷ تومان\nبدون قیمت\nورق عرشه 0.8 هفت الماس | 233100\nخراب | ناموجود");
    expect(parsed).toEqual([
      { name1: "ورق عرشه فولادی 70 کاشان", price: 222727 },
      { name1: "ورق عرشه 0.8 هفت الماس", price: 233100 },
    ]);
    expect(parseTorob(JSON.stringify({ results: parsed })).map((q) => q.amount)).toEqual([222727, 233100]);
  });
});
