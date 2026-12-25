#!/usr/bin/env python3
"""Generate the standard-size catalog migration for ahanagrin.ir (sheets + profiles)."""
import json, sys

FA = str.maketrans("0123456789.", "۰۱۲۳۴۵۶۷۸۹٫")
def fa(x):
    s = ("%g" % x) if isinstance(x, float) else str(x)
    return s.translate(FA)
def en(x):
    return "%g" % x

def q(s):
    return "'" + str(s).replace("'", "''") + "'"

CARBON = 7.85

rows = []   # dicts per variant
renames = []  # (slug, expected_old_name, new_name)

def sheet(slug, code, t, w, l, grade, standard, rho, extra_specs, surface_label=None, sort=0, title_suffix=""):
    weight = round(t * w * l * rho / 1e6, 3)
    dims = f"{fa(w)}×{fa(l)} میلی‌متر"
    parts = [f"ضخامت {en(t)} میلی‌متر", f"{fa(w)}×{fa(l)}"]
    if grade: parts.append(f"گرید {grade}")
    if surface_label: parts.append(surface_label)
    if standard: parts.append(standard)
    title = " · ".join(parts) + title_suffix
    sku = f"AG-{code}-T{en(t).replace('.', '')}-{w}x{l}"
    specs = {"thickness": en(t), "sheet_width": str(w), "sheet_length": str(l)}
    specs.update(extra_specs)
    rows.append(dict(slug=slug, sku=sku, title=title, dims=dims, t=t, w=w, l=l, weight=weight,
                     unit="برگ", standard=standard, specs=specs, sort=sort))

def tube(slug, code, a, b, t, rho, standard, extra_specs, grade=None, surface=None, length=6000, sort=0, kind="carbon"):
    area = 2 * t * (a + b - 2 * t)
    weight = round(area * rho / 1000 * length / 1000, 3)
    size = f"{fa(a)}×{fa(b)}"
    parts = [f"{size} میلی‌متر", f"ضخامت {en(t)} میلی‌متر", f"شاخه {length // 1000} متری"]
    if grade: parts.append(f"گرید {grade}")
    if surface: parts.append(surface)
    if standard: parts.append(standard)
    sku = f"AG-{code}-{a}x{b}-T{en(t).replace('.', '')}"
    specs = {"section_size": size, "wall_thickness": en(t), "bar_length": str(length // 1000)}
    specs.update(extra_specs)
    rows.append(dict(slug=slug, sku=sku, title=" · ".join(parts), dims=f"{size} میلی‌متر", t=t, w=None, l=length,
                     weight=weight, unit="شاخه", standard=standard, specs=specs, sort=sort))

def skip(existing, *key):
    return key in existing

# ---------------- Sheets ----------------
# ورق سیاه
s = "ورق-سیاه-ضخامت-2-عرض-1250"
ex = {(2, 1250, 2500)}
i = 10
for t, sizes in [(1.5, [(1000, 2000)]), (2, [(1000, 2000), (1250, 2500), (1500, 6000)]), (2.5, [(1000, 2000), (1250, 2500), (1500, 6000)]),
                 (3, [(1000, 2000), (1250, 2500), (1500, 6000)]), (4, [(1250, 2500), (1500, 6000)]), (5, [(1250, 2500), (1500, 6000)])]:
    for w, l in sizes:
        if (t, w, l) in ex: continue
        sheet(s, "005", t, w, l, "ST37", "DIN 17100", CARBON, {"steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}, "سیاه (نورد گرم)", i); i += 1
renames.append((s, "ورق سیاه ضخامت ۲ عرض ۱۲۵۰", "ورق سیاه ۱٫۵ تا ۵ میل (عرض ۱۰۰۰، ۱۲۵۰ و ۱۵۰۰)"))

s = "ورق-سیاه-ضخامت-6"; i = 10
for t, w, l in [(6, 2000, 6000), (8, 1500, 6000), (8, 2000, 6000)]:
    sheet(s, "006", t, w, l, "ST37", "DIN 17100", CARBON, {"steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}, "سیاه (نورد گرم)", i); i += 1
renames.append((s, "ورق سیاه ضخامت ۶", "ورق سیاه ۶ و ۸ میل"))

s = "ورق-سیاه-ضخامت-10"; i = 10
for t in [12, 15, 20, 25, 30, 35, 40, 50]:
    sheet(s, "020", t, 1500, 6000, "ST37", "DIN 17100", CARBON, {"steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}, "سیاه (نورد گرم)", i); i += 1
for t in [10, 12, 15, 20]:
    sheet(s, "020", t, 2000, 6000, "ST37", "DIN 17100", CARBON, {"steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}, "سیاه (نورد گرم)", i); i += 1
renames.append((s, "ورق سیاه ضخامت ۱۰", "ورق سیاه ضخیم ۱۰ تا ۵۰ میل"))

# ورق روغنی
def oil(s, code, ts, ex):
    i = 10
    for t in ts:
        for w, l in [(1000, 2000), (1250, 2500)]:
            if (t, w, l) in ex: continue
            sheet(s, code, t, w, l, "ST12", "EN 10130", CARBON, {"steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}, None, i); i += 1
oil("ورق-روغنی-ضخامت-1", "007", [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.25], {(1, 1250, 2500)})
renames.append(("ورق-روغنی-ضخامت-1", "ورق روغنی ضخامت ۱", "ورق روغنی ۰٫۴ تا ۱٫۲۵ میل"))
oil("ورق-روغنی-ضخامت-2", "008", [1.5, 2, 2.5, 3], {(2, 1000, 2000)})
renames.append(("ورق-روغنی-ضخامت-2", "ورق روغنی ضخامت ۲", "ورق روغنی ۱٫۵ تا ۳ میل"))

# ورق گالوانیزه
def galv(s, code, ts, ex):
    i = 10
    for t in ts:
        for w, l in [(1000, 2000), (1250, 2500)]:
            if (t, w, l) in ex: continue
            sheet(s, code, t, w, l, None, "EN 10346", CARBON, {"standard": "EN 10346", "coating_type": "گالوانیزه گرم"}, "گالوانیزه گرم", i); i += 1
galv("ورق-گالوانیزه-ضخامت-05", "009", [0.3, 0.35, 0.4, 0.45, 0.5, 0.6, 0.7], {(0.5, 1000, 2000)})
renames.append(("ورق-گالوانیزه-ضخامت-05", "ورق گالوانیزه ضخامت ۰٫۵", "ورق گالوانیزه ۰٫۳ تا ۰٫۷ میل"))
galv("ورق-گالوانیزه-ضخامت-1", "010", [0.8, 0.9, 1, 1.25, 1.5, 2], {(1, 1250, 2500)})
renames.append(("ورق-گالوانیزه-ضخامت-1", "ورق گالوانیزه ضخامت ۱", "ورق گالوانیزه ۰٫۸ تا ۲ میل"))

# ورق رنگی
s = "ورق-رنگی-ضخامت-05-سفید"; i = 10
for t in [0.4, 0.45, 0.5, 0.6]:
    for w, l in [(1000, 2000), (1250, 2500)]:
        if (t, w, l) == (0.5, 1000, 2000): continue
        sheet(s, "011", t, w, l, None, None, CARBON, {"color": "سفید", "paint_type": "پلی‌استر"}, "رنگ سفید", i); i += 1
renames.append((s, "ورق رنگی ضخامت ۰٫۵ رنگ سفید", "ورق رنگی ۰٫۴ تا ۰٫۶ میل"))

# ورق استیل
s = "ورق-استیل-304-نگیر"; i = 10
for t, w, l in [(0.5, 1000, 2000), (0.6, 1000, 2000), (0.8, 1000, 2000), (1.2, 1000, 2000), (1.5, 1000, 2000), (2, 1000, 2000), (3, 1000, 2000),
                (1, 1250, 2500), (1.5, 1250, 2500)]:
    sheet(s, "023", t, w, l, "304 نگیر", "ASTM A240", 7.93, {"steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}, None, i); i += 1
renames.append((s, "ورق استیل ۳۰۴ نگیر ضخامت ۱", "ورق استیل ۳۰۴ نگیر"))

s = "ورق-استیل-430-بگیر"; i = 10
for t, w, l in [(0.5, 1000, 2000), (0.6, 1000, 2000), (1, 1000, 2000), (1.2, 1000, 2000), (1.5, 1000, 2000), (0.8, 1250, 2500), (1, 1250, 2500)]:
    sheet(s, "024", t, w, l, "430 بگیر", "ASTM A240", 7.75, {"steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}, None, i); i += 1
renames.append((s, "ورق استیل ۴۳۰ بگیر ضخامت ۰٫۸", "ورق استیل ۴۳۰ بگیر"))

# ---------------- Profiles ----------------
def boxes(s, code, spec, ex, grade="ST37", surface="سیاه", std="EN 10219"):
    i = 10
    for (a, b), ts in spec:
        for t in ts:
            if (a, b, t) in ex or (b, a, t) in ex: continue
            tube(s, code, a, b, t, CARBON, std, {"standard": std, "surface": surface, "steel_grade": grade, "weld_type": "درز جوش مستقیم"}, grade, surface, sort=i); i += 1

boxes("قوطی-پروفیل-40x40-ضخامت-2", "001",
      [((20, 20), [1.5, 2]), ((25, 25), [1.5, 2]), ((30, 30), [1.5, 2, 2.5]), ((35, 35), [1.5, 2, 2.5]), ((40, 40), [1.5, 2, 2.5, 3])],
      {(40, 40, 2), (40, 40, 2.5)})
renames.append(("قوطی-پروفیل-40x40-ضخامت-2", "قوطی پروفیل ۴۰×۴۰ ضخامت ۲", "قوطی پروفیل مربع ۲۰×۲۰ تا ۴۰×۴۰"))
boxes("قوطی-پروفیل-50x50-ضخامت-2", "021",
      [((50, 50), [2, 2.5, 3, 4]), ((60, 60), [2, 2.5, 3, 4]), ((70, 70), [2.5, 3, 4]), ((80, 80), [2.5, 3, 4, 5]), ((90, 90), [3, 4, 5]), ((100, 100), [3, 4, 5, 6])],
      {(50, 50, 2), (50, 50, 2.5)})
renames.append(("قوطی-پروفیل-50x50-ضخامت-2", "قوطی پروفیل ۵۰×۵۰ ضخامت ۲", "قوطی پروفیل مربع ۵۰×۵۰ تا ۱۰۰×۱۰۰"))
boxes("قوطی-پروفیل-80x40-ضخامت-3", "002",
      [((40, 20), [1.5, 2]), ((40, 30), [1.5, 2]), ((50, 30), [2, 2.5]), ((60, 30), [2, 2.5, 3]), ((60, 40), [2, 2.5, 3]),
       ((80, 40), [2, 2.5, 3, 4]), ((100, 50), [2.5, 3, 4, 5]), ((120, 60), [3, 4, 5])],
      {(80, 40, 3), (80, 40, 3.5)})
renames.append(("قوطی-پروفیل-80x40-ضخامت-3", "قوطی پروفیل ۸۰×۴۰ ضخامت ۳", "قوطی پروفیل مستطیل ۴۰×۲۰ تا ۱۲۰×۶۰"))

# پروفیل سبک (ورق روغنی)
s = "پروفیل-سبک-20x20-ضخامت-09"; i = 10
for (a, b), ts in [((10, 10), [0.7, 0.9]), ((12, 12), [0.7, 0.9, 1]), ((15, 15), [0.7, 0.9, 1]), ((20, 20), [0.7, 1, 1.25]),
                   ((20, 10), [0.7, 0.9]), ((25, 25), [0.9, 1, 1.25]), ((30, 30), [0.9, 1, 1.25]), ((40, 20), [0.9, 1, 1.25])]:
    for t in ts:
        tube(s, "032", a, b, t, CARBON, "EN 10219", {"standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"},
             "ST12", "روغن‌کاری‌شده", sort=i); i += 1
renames.append((s, "قوطی و پروفیل سبک ۲۰×۲۰ ضخامت ۰٫۹ (روغنی و مشکی)", "قوطی و پروفیل سبک ۱۰×۱۰ تا ۳۰×۳۰ (روغنی و مشکی)"))

# پروفیل استیل
def ss(s, code, grade, spec, ex):
    i = 10
    for (a, b), ts in spec:
        for t in ts:
            if (a, b, t) in ex: continue
            tube(s, code, a, b, t, 7.93, "ASTM A554", {"steel_grade": grade, "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"},
                 grade, None, sort=i, kind="ss"); i += 1
ss("پروفیل-استیل-304-نگیر", "028", "304 نگیر",
   [((20, 20), [1, 1.2]), ((25, 25), [1, 1.2, 1.5]), ((30, 30), [1, 1.2, 1.5]), ((40, 40), [1, 1.2]), ((50, 50), [1.2, 1.5]),
    ((40, 20), [1, 1.2]), ((60, 30), [1.2, 1.5]), ((80, 40), [1.2, 1.5])], {(40, 40, 1.5)})
renames.append(("پروفیل-استیل-304-نگیر", "پروفیل استیل ۳۰۴ نگیر (۲۰×۲۰ تا ۴۰×۴۰)", "پروفیل استیل ۳۰۴ نگیر (۲۰×۲۰ تا ۸۰×۴۰)"))
ss("پروفیل-استیل-201-اقتصادی", "029", "201",
   [((20, 20), [0.8]), ((25, 25), [0.8, 1]), ((30, 30), [0.8, 1]), ((40, 40), [0.8]), ((40, 20), [0.8, 1])], {(20, 20, 1)})
renames.append(("پروفیل-استیل-201-اقتصادی", "پروفیل استیل ۲۰۱ (سایز ۲۰×۲۰ و ۴۰×۴۰)", "پروفیل استیل ۲۰۱ (۲۰×۲۰ تا ۴۰×۴۰)"))
ss("پروفیل-استیل-316-ضداسید", "030", "316 نگیر ضداسید",
   [((20, 20), [1.5]), ((30, 30), [1.5, 2]), ((40, 40), [1.5]), ((50, 50), [1.5, 2])], {(40, 40, 2)})

# ---------------- checks ----------------
skus = [r["sku"] for r in rows]
assert len(skus) == len(set(skus)), "duplicate sku"
from collections import Counter
per = Counter(r["slug"] for r in rows)

# ---------------- SQL ----------------
out = []
out.append("""-- افزودن سایزهای استاندارد بازار (ورق و پروفیل) به‌صورت تنوع روی محصولات موجود.
-- فقط INSERT تنوع جدید؛ هیچ تنوع/محصول موجودی حذف یا قیمت‌گذاری نمی‌شود.
-- تنوع‌ها با slug محصول پیدا می‌شوند؛ اگر محصول نباشد (دیتابیس خالی/CI) چیزی درج نمی‌شود.
-- SKU تکراری نادیده گرفته می‌شود (ON CONFLICT DO NOTHING)، پس اجرای مجدد امن است.
-- وزن نظری: ورق = ضخامت×عرض×طول×چگالی؛ قوطی = ۲t(a+b−2t)×چگالی×طول (گوشه تیز).
-- چگالی: فولاد کربنی ۷٫۸۵، استیل ۳۰۴/۲۰۱/۳۱۶ ۷٫۹۳، استیل ۴۳۰ ۷٫۷۵ g/cm³.
-- همهٔ تنوع‌ها «استعلامی» (UNKNOWN) و بدون قیمت درج می‌شوند.
""")
for r in rows:
    vid = "std_" + r["sku"].lower().replace("-", "_")
    specs_json = json.dumps(r["specs"], ensure_ascii=False)
    width = "NULL" if r["w"] is None else en(r["w"])
    out.append(
        'INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm",'
        '"unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")\n'
        f'SELECT {q(vid)}, p."id", {q(r["sku"])}, {q(r["title"])}, {q(r["standard"]) if r["standard"] else "NULL"}, {q(r["dims"])}, '
        f'{en(r["t"])}, {en(r["l"])}, {width}, {r["weight"]:.3f}, {q(r["unit"])}, \'UNKNOWN\'::"AvailabilityStatus", \'QUOTE\'::"PriceMode", '
        f'false, false, true, {r["sort"]}, {q(specs_json)}::jsonb, NOW(), NOW()\n'
        f'FROM "Product" p WHERE p."slug" = {q(r["slug"])}\nON CONFLICT ("sku") DO NOTHING;\n')
out.append("""
-- مقادیر جدول مشخصات فنی برای همان تنوع‌ها، از روی فیلدهای مشخصات گروه همان محصول (فقط کلیدهای موجود در گروه).
INSERT INTO "VariantSpecValue" ("id","variantId","specFieldId","key","label","value","unit","sortOrder")
SELECT 'std_sv_' || md5(v."id" || sf."key"), v."id", sf."id", sf."key", sf."label", kv.value, sf."unit", sf."sortOrder"
FROM "ProductVariant" v
JOIN "Product" p ON p."id" = v."productId"
JOIN "SpecificationField" sf ON sf."categoryId" = p."categoryId"
JOIN LATERAL jsonb_each_text(v."specs"::jsonb) kv ON kv.key = sf."key"
WHERE v."id" LIKE 'std_ag_%'
ON CONFLICT ("variantId","key") DO NOTHING;
""")
out.append("-- نام محصولات میزبان به نام خانوادهٔ سایزها؛ فقط اگر نام فعلی همان نام قبلی باشد (ویرایش دستی پنل دست نمی‌خورد). نامک (URL) تغییر نمی‌کند.\n")
for slug, old, new in renames:
    out.append(f'UPDATE "Product" SET "name" = {q(new)}, "updatedAt" = NOW() WHERE "slug" = {q(slug)} AND "name" = {q(old)};\n')

sql = "\n".join(out)
open(sys.argv[1], "w", encoding="utf8").write(sql)
print("variants:", len(rows))
for k, v in per.items(): print(" ", v, k)
