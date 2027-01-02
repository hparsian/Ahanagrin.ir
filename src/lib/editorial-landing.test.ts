import { describe, expect, it } from "vitest";
import { demoArticles, demoLandings } from "../../prisma/seed-data/content";
import { demoCategories, demoProducts } from "../../prisma/seed-data/catalog";
import { getLandingEditorial } from "./editorial-landing";

const dormantDemoLandings = new Set(["قیمت-تیرآهن", "قیمت-میلگرد", "نبشی-و-ناودانی", "لوله-فولادی"]);
const liveSlugs = demoLandings.map(({ slug }) => slug).filter((slug) => !dormantDemoLandings.has(slug));

const validDestinations = new Set([
  ...liveSlugs.map((slug) => `/${slug}`),
  ...demoCategories.map(({ slug }) => `/products/category/${slug}`),
  ...demoProducts.map(({ slug }) => `/products/${slug}`),
  ...demoArticles.map(({ slug }) => `/blog/${slug}`),
  "/blog/پکینگ-لیست-پروفیل", // 20270102160000_pack69
  "/blog/بوش-پیچ-عبوری-قوطی-پروفیل", // 20270102150000_bush68
  "/blog/انتخاب-مهره-پرچی-قوطی-پروفیل", // 20270102140000_nut67
  "/blog/انتخاب-سایز-درپوش-قوطی-پروفیل", // 20270102125500_plug66
  "/blog/محاسبه-دبی-آب-باران-سقف-شیروانی", // 20270102115500_rain65
  "/blog/خواندن-گزارش-سختی-سنجی-فولاد", // 20270102110000_hard64
  "/blog/گرد-کردن-وزن-فاکتور-آهن", // 20270102095800_round63
  "/blog/کنترل-قوس-جانبی-نوار-ورق", // 20270102065000_cam62
  "/blog/خرید-ته-ورق-و-باقیمانده-برش", // 20270101220000_rem61
  "/blog/نقشه-پانچ-پروفیل", // 20270101210000_punch60
  "/blog/سوراخ-تهویه-گالوانیزه-گرم", // 20270101200000_vent59
  "/blog/درز-جوش-قوطی-پروفیل", // 20270101190000_seam58
  "/blog/محاسبه-تعداد-پیچ-شیروانی", // 20270101180000_roofpin
  "/blog/فیلم-محافظ-استیل", // 20270101170000_film
  "/blog/هزینه-هر-قطعه-سالم", // 20270101160000_yield
  "/blog/رنگ-روی-گالوانیزه", // 20270101150000_duplex
  "/blog/برنامه-بازرسی-و-آزمون-فولاد", // 20270101140000_itp
  "/blog/آماده-سازی-سطح-فولاد-قبل-از-رنگ", // 20270101130000_prep
  "/blog/حجم-بتن-عرشه-فولادی", // 20270101110000_pour
  "/blog/ضخامت-سنجی-اولتراسونیک-لوله", // 20270101100000_sonic
  "/blog/خواندن-گزارش-آزمون-کشش-فولاد", // 20270101090000_tensile
  "/blog/پلیسه-گیری-ورق", // 20270101080000_burr
  "/blog/عرق-کردن-سقف-فلزی", // 20270101060000_dew
  "/blog/میانگین-موزون-قیمت-خرید-آهن", // 20270101050000_average
  "/blog/ممان-اینرسی-و-مدول-مقطع", // 20270101040000_axis
  "/blog/ردیابی-شماره-ذوب-ورق", // 20270101030000_trace
  "/blog/محاسبه-مصرف-رنگ-آهن", // 20261231160000_litres
  "/blog/برش-رول-به-شیت", // 20261231150000_ctl
  "/blog/بیضی-شدن-لوله", // 20261231140000_oval
  "/blog/حداقل-طول-لبه-خم", // 20261231130000_flange
  "/blog/عرض-شیار-برش", // 20261231120000_kerf
  "/blog/براقیت-ورق-رنگی", // 20261231110000_gloss
  "/blog/ضخامت-رنگ-خشک", // 20261231100000_film
  "/blog/جایگزینی-گرید-فولاد", // 20261231090000_grade_change
  "/blog/شاخص-قیمت-سبد-آهن", // 20261231080000_basket
  "/blog/پکینگ-لیست-آهن-آلات", // 20261231070000_packing
  "/blog/نواربری-رول-ورق", // 20261231060000_slit_coil
  "/blog/شعاع-گوشه-قوطی", // 20261231050000_corner_radius
  "/blog/خوردگی-گالوانیکی-فلزات", // 20261231040000_galvanic
  "/blog/تبدیل-گیج-ورق-به-میلیمتر", // 20261231020000_gauge_units
  "/blog/مقایسه-پیش-فاکتور-آهن", // 20261231010000_quote_cost
  "/blog/لکه-زنگ-روی-استیل", // 20261231000100_iron_spots
  "/blog/کنترل-تاب-و-پیچش-پروفیل", // 20261230230000_profile_bow
  "/blog/کنترل-گونیا-بودن-ورق", // 20261230220000_sheet_square
  "/blog/محاسبه-طول-قوطی-خم", // 20261230210000_bent_tube
  "/blog/محاسبه-تعداد-ورق-شیروانی", // 20261230200000_roof_count
  "/blog/نمونه-برداری-از-بار-آهن", // 20261230190000_sampling
  "/blog/ضخامت-ورق-از-روی-وزن", // 20261230180000_density
  "/pre-invoice",
  "/tools/weight-calculator",
  "/tools/profile-calculator",
  "/tools/sheet-calculator",
]);

describe("landing editorial", () => {
  it("adds a distinct practical guide to each active landing page", () => {
    expect(liveSlugs).toHaveLength(29);
    const guides = liveSlugs.map((slug) => {
      const guide = getLandingEditorial(slug);
      expect(guide, slug).toBeDefined();
      expect(guide?.intro.length, slug).toBeGreaterThan(100);
      expect(guide?.checks, slug).toHaveLength(2);
      expect(guide?.links.length, slug).toBeGreaterThanOrEqual(2);
      return guide;
    });
    expect(new Set(guides.map((guide) => guide?.heading)).size).toBe(29);
    expect(new Set(guides.map((guide) => guide?.intro)).size).toBe(29);
  });

  it("links only to known useful on-site destinations, never to itself or an arbitrary path", () => {
    for (const slug of liveSlugs) {
      const guide = getLandingEditorial(slug);
      const hrefs = (guide?.links ?? []).map(({ href }) => href);
      expect(new Set(hrefs).size, slug).toBe(hrefs.length);
      expect(hrefs, slug).not.toContain(`/${slug}`);
      for (const href of hrefs) expect(validDestinations.has(href), href).toBe(true);
    }
    expect(getLandingEditorial("unknown-page")).toBeUndefined();
    expect(getLandingEditorial("toString")).toBeUndefined();
  });

  it.each([
    ["قیمت-پروفیل", "/پروفیل-سبک"],
    ["قیمت-ورق-فولادی", "/ورق-اسیدشویی"],
    ["قیمت-ورق-فولادی", "/ورق-روغنی"],
    ["خرید-ورق-سیاه", "/products/ورق-سیاه-ضخامت-2-عرض-1250"],
    ["پروفیل-صنعتی", "/products/قوطی-پروفیل-80x40-ضخامت-3"],
  ])("exposes one contextual link from %s to %s", (slug, destination) => {
    const links = getLandingEditorial(slug)?.links.filter(({ href }) => href === destination);
    expect(links).toHaveLength(1);
  });

  it("links to both new catalog groups and both products from relevant project content", () => {
    const relevantSlugs = ["قیمت-ورق-فولادی", "ورق-گالوانیزه", "راهنمای-خرید-آهن-آلات"];
    const hrefs = relevantSlugs.flatMap((slug) => getLandingEditorial(slug)?.links.map(({ href }) => href) ?? []);
    expect(hrefs).toEqual(expect.arrayContaining([
      "/products/category/ورق-عرشه-فولادی",
      "/products/category/گل-میخ-و-برش-گیر",
      "/products/ورق-عرشه-فولادی",
      "/products/گل-میخ-عرشه-فولادی",
    ]));
  });
});
