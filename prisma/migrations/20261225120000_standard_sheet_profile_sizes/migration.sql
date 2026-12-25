-- افزودن سایزهای استاندارد بازار (ورق و پروفیل) به‌صورت تنوع روی محصولات موجود.
-- فقط INSERT تنوع جدید؛ هیچ تنوع/محصول موجودی حذف یا قیمت‌گذاری نمی‌شود.
-- تنوع‌ها با slug محصول پیدا می‌شوند؛ اگر محصول نباشد (دیتابیس خالی/CI) چیزی درج نمی‌شود.
-- SKU تکراری نادیده گرفته می‌شود (ON CONFLICT DO NOTHING)، پس اجرای مجدد امن است.
-- وزن نظری: ورق = ضخامت×عرض×طول×چگالی؛ قوطی = ۲t(a+b−2t)×چگالی×طول (گوشه تیز).
-- چگالی: فولاد کربنی ۷٫۸۵، استیل ۳۰۴/۲۰۱/۳۱۶ ۷٫۹۳، استیل ۴۳۰ ۷٫۷۵ g/cm³.
-- همهٔ تنوع‌ها «استعلامی» (UNKNOWN) و بدون قیمت درج می‌شوند.

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t15_1000x2000', p."id", 'AG-005-T15-1000x2000', 'ضخامت 1.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.5, 2000, 1000, 23.550, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "1.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t2_1000x2000', p."id", 'AG-005-T2-1000x2000', 'ضخامت 2 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۰۰۰×۲۰۰۰ میلی‌متر', 2, 2000, 1000, 31.400, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "2", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t2_1500x6000', p."id", 'AG-005-T2-1500x6000', 'ضخامت 2 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 2, 6000, 1500, 141.300, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "2", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t25_1000x2000', p."id", 'AG-005-T25-1000x2000', 'ضخامت 2.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۰۰۰×۲۰۰۰ میلی‌متر', 2.5, 2000, 1000, 39.250, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "2.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t25_1250x2500', p."id", 'AG-005-T25-1250x2500', 'ضخامت 2.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۲۵۰×۲۵۰۰ میلی‌متر', 2.5, 2500, 1250, 61.328, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "2.5", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t25_1500x6000', p."id", 'AG-005-T25-1500x6000', 'ضخامت 2.5 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 2.5, 6000, 1500, 176.625, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "2.5", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t3_1000x2000', p."id", 'AG-005-T3-1000x2000', 'ضخامت 3 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۰۰۰×۲۰۰۰ میلی‌متر', 3, 2000, 1000, 47.100, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "3", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t3_1250x2500', p."id", 'AG-005-T3-1250x2500', 'ضخامت 3 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۲۵۰×۲۵۰۰ میلی‌متر', 3, 2500, 1250, 73.594, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"thickness": "3", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t3_1500x6000', p."id", 'AG-005-T3-1500x6000', 'ضخامت 3 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 3, 6000, 1500, 211.950, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"thickness": "3", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t4_1250x2500', p."id", 'AG-005-T4-1250x2500', 'ضخامت 4 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۲۵۰×۲۵۰۰ میلی‌متر', 4, 2500, 1250, 98.125, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"thickness": "4", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t4_1500x6000', p."id", 'AG-005-T4-1500x6000', 'ضخامت 4 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 4, 6000, 1500, 282.600, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"thickness": "4", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t5_1250x2500', p."id", 'AG-005-T5-1250x2500', 'ضخامت 5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۲۵۰×۲۵۰۰ میلی‌متر', 5, 2500, 1250, 122.656, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"thickness": "5", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_005_t5_1500x6000', p."id", 'AG-005-T5-1500x6000', 'ضخامت 5 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 5, 6000, 1500, 353.250, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"thickness": "5", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-2-عرض-1250'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_006_t6_2000x6000', p."id", 'AG-006-T6-2000x6000', 'ضخامت 6 میلی‌متر · ۲۰۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۲۰۰۰×۶۰۰۰ میلی‌متر', 6, 6000, 2000, 565.200, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "6", "sheet_width": "2000", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-6'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_006_t8_1500x6000', p."id", 'AG-006-T8-1500x6000', 'ضخامت 8 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 8, 6000, 1500, 565.200, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "8", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-6'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_006_t8_2000x6000', p."id", 'AG-006-T8-2000x6000', 'ضخامت 8 میلی‌متر · ۲۰۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۲۰۰۰×۶۰۰۰ میلی‌متر', 8, 6000, 2000, 753.600, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "8", "sheet_width": "2000", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-6'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t12_1500x6000', p."id", 'AG-020-T12-1500x6000', 'ضخامت 12 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 12, 6000, 1500, 847.800, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "12", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t15_1500x6000', p."id", 'AG-020-T15-1500x6000', 'ضخامت 15 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 15, 6000, 1500, 1059.750, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "15", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t20_1500x6000', p."id", 'AG-020-T20-1500x6000', 'ضخامت 20 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 20, 6000, 1500, 1413.000, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "20", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t25_1500x6000', p."id", 'AG-020-T25-1500x6000', 'ضخامت 25 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 25, 6000, 1500, 1766.250, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "25", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t30_1500x6000', p."id", 'AG-020-T30-1500x6000', 'ضخامت 30 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 30, 6000, 1500, 2119.500, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "30", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t35_1500x6000', p."id", 'AG-020-T35-1500x6000', 'ضخامت 35 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 35, 6000, 1500, 2472.750, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "35", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t40_1500x6000', p."id", 'AG-020-T40-1500x6000', 'ضخامت 40 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 40, 6000, 1500, 2826.000, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "40", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t50_1500x6000', p."id", 'AG-020-T50-1500x6000', 'ضخامت 50 میلی‌متر · ۱۵۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۱۵۰۰×۶۰۰۰ میلی‌متر', 50, 6000, 1500, 3532.500, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"thickness": "50", "sheet_width": "1500", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t10_2000x6000', p."id", 'AG-020-T10-2000x6000', 'ضخامت 10 میلی‌متر · ۲۰۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۲۰۰۰×۶۰۰۰ میلی‌متر', 10, 6000, 2000, 942.000, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"thickness": "10", "sheet_width": "2000", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t12_2000x6000', p."id", 'AG-020-T12-2000x6000', 'ضخامت 12 میلی‌متر · ۲۰۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۲۰۰۰×۶۰۰۰ میلی‌متر', 12, 6000, 2000, 1130.400, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"thickness": "12", "sheet_width": "2000", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t15_2000x6000', p."id", 'AG-020-T15-2000x6000', 'ضخامت 15 میلی‌متر · ۲۰۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۲۰۰۰×۶۰۰۰ میلی‌متر', 15, 6000, 2000, 1413.000, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"thickness": "15", "sheet_width": "2000", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_020_t20_2000x6000', p."id", 'AG-020-T20-2000x6000', 'ضخامت 20 میلی‌متر · ۲۰۰۰×۶۰۰۰ · گرید ST37 · سیاه (نورد گرم) · DIN 17100', 'DIN 17100', '۲۰۰۰×۶۰۰۰ میلی‌متر', 20, 6000, 2000, 1884.000, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"thickness": "20", "sheet_width": "2000", "sheet_length": "6000", "steel_grade": "ST37", "standard": "DIN 17100", "surface": "سیاه (نورد گرم)"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-سیاه-ضخامت-10'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t04_1000x2000', p."id", 'AG-007-T04-1000x2000', 'ضخامت 0.4 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.4, 2000, 1000, 6.280, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "0.4", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t04_1250x2500', p."id", 'AG-007-T04-1250x2500', 'ضخامت 0.4 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.4, 2500, 1250, 9.812, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "0.4", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t05_1000x2000', p."id", 'AG-007-T05-1000x2000', 'ضخامت 0.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.5, 2000, 1000, 7.850, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "0.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t05_1250x2500', p."id", 'AG-007-T05-1250x2500', 'ضخامت 0.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.5, 2500, 1250, 12.266, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "0.5", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t06_1000x2000', p."id", 'AG-007-T06-1000x2000', 'ضخامت 0.6 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.6, 2000, 1000, 9.420, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "0.6", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t06_1250x2500', p."id", 'AG-007-T06-1250x2500', 'ضخامت 0.6 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.6, 2500, 1250, 14.719, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "0.6", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t07_1000x2000', p."id", 'AG-007-T07-1000x2000', 'ضخامت 0.7 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.7, 2000, 1000, 10.990, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "0.7", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t07_1250x2500', p."id", 'AG-007-T07-1250x2500', 'ضخامت 0.7 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.7, 2500, 1250, 17.172, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"thickness": "0.7", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t08_1000x2000', p."id", 'AG-007-T08-1000x2000', 'ضخامت 0.8 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.8, 2000, 1000, 12.560, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"thickness": "0.8", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t08_1250x2500', p."id", 'AG-007-T08-1250x2500', 'ضخامت 0.8 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.8, 2500, 1250, 19.625, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"thickness": "0.8", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t09_1000x2000', p."id", 'AG-007-T09-1000x2000', 'ضخامت 0.9 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.9, 2000, 1000, 14.130, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"thickness": "0.9", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t09_1250x2500', p."id", 'AG-007-T09-1250x2500', 'ضخامت 0.9 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.9, 2500, 1250, 22.078, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"thickness": "0.9", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t1_1000x2000', p."id", 'AG-007-T1-1000x2000', 'ضخامت 1 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1, 2000, 1000, 15.700, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"thickness": "1", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t125_1000x2000', p."id", 'AG-007-T125-1000x2000', 'ضخامت 1.25 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.25, 2000, 1000, 19.625, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 23, '{"thickness": "1.25", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_007_t125_1250x2500', p."id", 'AG-007-T125-1250x2500', 'ضخامت 1.25 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1.25, 2500, 1250, 30.664, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 24, '{"thickness": "1.25", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t15_1000x2000', p."id", 'AG-008-T15-1000x2000', 'ضخامت 1.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.5, 2000, 1000, 23.550, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "1.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t15_1250x2500', p."id", 'AG-008-T15-1250x2500', 'ضخامت 1.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1.5, 2500, 1250, 36.797, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "1.5", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t2_1250x2500', p."id", 'AG-008-T2-1250x2500', 'ضخامت 2 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 2, 2500, 1250, 49.062, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "2", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t25_1000x2000', p."id", 'AG-008-T25-1000x2000', 'ضخامت 2.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 2.5, 2000, 1000, 39.250, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "2.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t25_1250x2500', p."id", 'AG-008-T25-1250x2500', 'ضخامت 2.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 2.5, 2500, 1250, 61.328, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "2.5", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t3_1000x2000', p."id", 'AG-008-T3-1000x2000', 'ضخامت 3 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۰۰۰×۲۰۰۰ میلی‌متر', 3, 2000, 1000, 47.100, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "3", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_008_t3_1250x2500', p."id", 'AG-008-T3-1250x2500', 'ضخامت 3 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید ST12 · EN 10130', 'EN 10130', '۱۲۵۰×۲۵۰۰ میلی‌متر', 3, 2500, 1250, 73.594, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "3", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "ST12", "standard": "EN 10130", "oiled": "بله"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-روغنی-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t03_1000x2000', p."id", 'AG-009-T03-1000x2000', 'ضخامت 0.3 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.3, 2000, 1000, 4.710, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "0.3", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t03_1250x2500', p."id", 'AG-009-T03-1250x2500', 'ضخامت 0.3 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.3, 2500, 1250, 7.359, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "0.3", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t035_1000x2000', p."id", 'AG-009-T035-1000x2000', 'ضخامت 0.35 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.35, 2000, 1000, 5.495, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "0.35", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t035_1250x2500', p."id", 'AG-009-T035-1250x2500', 'ضخامت 0.35 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.35, 2500, 1250, 8.586, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "0.35", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t04_1000x2000', p."id", 'AG-009-T04-1000x2000', 'ضخامت 0.4 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.4, 2000, 1000, 6.280, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "0.4", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t04_1250x2500', p."id", 'AG-009-T04-1250x2500', 'ضخامت 0.4 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.4, 2500, 1250, 9.812, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "0.4", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t045_1000x2000', p."id", 'AG-009-T045-1000x2000', 'ضخامت 0.45 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.45, 2000, 1000, 7.065, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "0.45", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t045_1250x2500', p."id", 'AG-009-T045-1250x2500', 'ضخامت 0.45 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.45, 2500, 1250, 11.039, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"thickness": "0.45", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t05_1250x2500', p."id", 'AG-009-T05-1250x2500', 'ضخامت 0.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.5, 2500, 1250, 12.266, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"thickness": "0.5", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t06_1000x2000', p."id", 'AG-009-T06-1000x2000', 'ضخامت 0.6 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.6, 2000, 1000, 9.420, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"thickness": "0.6", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t06_1250x2500', p."id", 'AG-009-T06-1250x2500', 'ضخامت 0.6 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.6, 2500, 1250, 14.719, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"thickness": "0.6", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t07_1000x2000', p."id", 'AG-009-T07-1000x2000', 'ضخامت 0.7 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.7, 2000, 1000, 10.990, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"thickness": "0.7", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_009_t07_1250x2500', p."id", 'AG-009-T07-1250x2500', 'ضخامت 0.7 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.7, 2500, 1250, 17.172, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"thickness": "0.7", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-05'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t08_1000x2000', p."id", 'AG-010-T08-1000x2000', 'ضخامت 0.8 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.8, 2000, 1000, 12.560, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "0.8", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t08_1250x2500', p."id", 'AG-010-T08-1250x2500', 'ضخامت 0.8 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.8, 2500, 1250, 19.625, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "0.8", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t09_1000x2000', p."id", 'AG-010-T09-1000x2000', 'ضخامت 0.9 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.9, 2000, 1000, 14.130, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "0.9", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t09_1250x2500', p."id", 'AG-010-T09-1250x2500', 'ضخامت 0.9 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.9, 2500, 1250, 22.078, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "0.9", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t1_1000x2000', p."id", 'AG-010-T1-1000x2000', 'ضخامت 1 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1, 2000, 1000, 15.700, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "1", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t125_1000x2000', p."id", 'AG-010-T125-1000x2000', 'ضخامت 1.25 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.25, 2000, 1000, 19.625, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "1.25", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t125_1250x2500', p."id", 'AG-010-T125-1250x2500', 'ضخامت 1.25 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1.25, 2500, 1250, 30.664, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "1.25", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t15_1000x2000', p."id", 'AG-010-T15-1000x2000', 'ضخامت 1.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.5, 2000, 1000, 23.550, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"thickness": "1.5", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t15_1250x2500', p."id", 'AG-010-T15-1250x2500', 'ضخامت 1.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1.5, 2500, 1250, 36.797, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"thickness": "1.5", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t2_1000x2000', p."id", 'AG-010-T2-1000x2000', 'ضخامت 2 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۰۰۰×۲۰۰۰ میلی‌متر', 2, 2000, 1000, 31.400, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"thickness": "2", "sheet_width": "1000", "sheet_length": "2000", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_010_t2_1250x2500', p."id", 'AG-010-T2-1250x2500', 'ضخامت 2 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گالوانیزه گرم · EN 10346', 'EN 10346', '۱۲۵۰×۲۵۰۰ میلی‌متر', 2, 2500, 1250, 49.062, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"thickness": "2", "sheet_width": "1250", "sheet_length": "2500", "standard": "EN 10346", "coating_type": "گالوانیزه گرم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-گالوانیزه-ضخامت-1'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t04_1000x2000', p."id", 'AG-011-T04-1000x2000', 'ضخامت 0.4 میلی‌متر · ۱۰۰۰×۲۰۰۰ · رنگ سفید', NULL, '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.4, 2000, 1000, 6.280, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "0.4", "sheet_width": "1000", "sheet_length": "2000", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t04_1250x2500', p."id", 'AG-011-T04-1250x2500', 'ضخامت 0.4 میلی‌متر · ۱۲۵۰×۲۵۰۰ · رنگ سفید', NULL, '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.4, 2500, 1250, 9.812, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "0.4", "sheet_width": "1250", "sheet_length": "2500", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t045_1000x2000', p."id", 'AG-011-T045-1000x2000', 'ضخامت 0.45 میلی‌متر · ۱۰۰۰×۲۰۰۰ · رنگ سفید', NULL, '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.45, 2000, 1000, 7.065, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "0.45", "sheet_width": "1000", "sheet_length": "2000", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t045_1250x2500', p."id", 'AG-011-T045-1250x2500', 'ضخامت 0.45 میلی‌متر · ۱۲۵۰×۲۵۰۰ · رنگ سفید', NULL, '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.45, 2500, 1250, 11.039, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "0.45", "sheet_width": "1250", "sheet_length": "2500", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t05_1250x2500', p."id", 'AG-011-T05-1250x2500', 'ضخامت 0.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · رنگ سفید', NULL, '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.5, 2500, 1250, 12.266, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "0.5", "sheet_width": "1250", "sheet_length": "2500", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t06_1000x2000', p."id", 'AG-011-T06-1000x2000', 'ضخامت 0.6 میلی‌متر · ۱۰۰۰×۲۰۰۰ · رنگ سفید', NULL, '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.6, 2000, 1000, 9.420, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "0.6", "sheet_width": "1000", "sheet_length": "2000", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_011_t06_1250x2500', p."id", 'AG-011-T06-1250x2500', 'ضخامت 0.6 میلی‌متر · ۱۲۵۰×۲۵۰۰ · رنگ سفید', NULL, '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.6, 2500, 1250, 14.719, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "0.6", "sheet_width": "1250", "sheet_length": "2500", "color": "سفید", "paint_type": "پلی‌استر"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-رنگی-ضخامت-05-سفید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t05_1000x2000', p."id", 'AG-023-T05-1000x2000', 'ضخامت 0.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.5, 2000, 1000, 7.930, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "0.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t06_1000x2000', p."id", 'AG-023-T06-1000x2000', 'ضخامت 0.6 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.6, 2000, 1000, 9.516, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "0.6", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t08_1000x2000', p."id", 'AG-023-T08-1000x2000', 'ضخامت 0.8 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.8, 2000, 1000, 12.688, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "0.8", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t12_1000x2000', p."id", 'AG-023-T12-1000x2000', 'ضخامت 1.2 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.2, 2000, 1000, 19.032, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "1.2", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t15_1000x2000', p."id", 'AG-023-T15-1000x2000', 'ضخامت 1.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.5, 2000, 1000, 23.790, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "1.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t2_1000x2000', p."id", 'AG-023-T2-1000x2000', 'ضخامت 2 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 2, 2000, 1000, 31.720, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "2", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t3_1000x2000', p."id", 'AG-023-T3-1000x2000', 'ضخامت 3 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 3, 2000, 1000, 47.580, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "3", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t1_1250x2500', p."id", 'AG-023-T1-1250x2500', 'ضخامت 1 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1, 2500, 1250, 24.781, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"thickness": "1", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_023_t15_1250x2500', p."id", 'AG-023-T15-1250x2500', 'ضخامت 1.5 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید 304 نگیر · ASTM A240', 'ASTM A240', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1.5, 2500, 1250, 37.172, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"thickness": "1.5", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "304 نگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t05_1000x2000', p."id", 'AG-024-T05-1000x2000', 'ضخامت 0.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.5, 2000, 1000, 7.750, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"thickness": "0.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t06_1000x2000', p."id", 'AG-024-T06-1000x2000', 'ضخامت 0.6 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 0.6, 2000, 1000, 9.300, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"thickness": "0.6", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t1_1000x2000', p."id", 'AG-024-T1-1000x2000', 'ضخامت 1 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1, 2000, 1000, 15.500, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"thickness": "1", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t12_1000x2000', p."id", 'AG-024-T12-1000x2000', 'ضخامت 1.2 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.2, 2000, 1000, 18.600, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"thickness": "1.2", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t15_1000x2000', p."id", 'AG-024-T15-1000x2000', 'ضخامت 1.5 میلی‌متر · ۱۰۰۰×۲۰۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۰۰۰×۲۰۰۰ میلی‌متر', 1.5, 2000, 1000, 23.250, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"thickness": "1.5", "sheet_width": "1000", "sheet_length": "2000", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t08_1250x2500', p."id", 'AG-024-T08-1250x2500', 'ضخامت 0.8 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۲۵۰×۲۵۰۰ میلی‌متر', 0.8, 2500, 1250, 19.375, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"thickness": "0.8", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_024_t1_1250x2500', p."id", 'AG-024-T1-1250x2500', 'ضخامت 1 میلی‌متر · ۱۲۵۰×۲۵۰۰ · گرید 430 بگیر · ASTM A240', 'ASTM A240', '۱۲۵۰×۲۵۰۰ میلی‌متر', 1, 2500, 1250, 24.219, 'برگ', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"thickness": "1", "sheet_width": "1250", "sheet_length": "2500", "steel_grade": "430 بگیر", "surface_finish": "مات (2B)", "standard": "ASTM A240"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'ورق-استیل-430-بگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_20x20_t15', p."id", 'AG-001-20x20-T15', '۲۰×۲۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۲۰×۲۰ میلی‌متر', 1.5, 6000, NULL, 5.228, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۲۰×۲۰", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_20x20_t2', p."id", 'AG-001-20x20-T2', '۲۰×۲۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۲۰×۲۰ میلی‌متر', 2, 6000, NULL, 6.782, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۲۰×۲۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_25x25_t15', p."id", 'AG-001-25x25-T15', '۲۵×۲۵ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۲۵×۲۵ میلی‌متر', 1.5, 6000, NULL, 6.641, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۲۵×۲۵", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_25x25_t2', p."id", 'AG-001-25x25-T2', '۲۵×۲۵ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۲۵×۲۵ میلی‌متر', 2, 6000, NULL, 8.666, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۲۵×۲۵", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_30x30_t15', p."id", 'AG-001-30x30-T15', '۳۰×۳۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۳۰×۳۰ میلی‌متر', 1.5, 6000, NULL, 8.054, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۳۰×۳۰", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_30x30_t2', p."id", 'AG-001-30x30-T2', '۳۰×۳۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۳۰×۳۰ میلی‌متر', 2, 6000, NULL, 10.550, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۳۰×۳۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_30x30_t25', p."id", 'AG-001-30x30-T25', '۳۰×۳۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۳۰×۳۰ میلی‌متر', 2.5, 6000, NULL, 12.953, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"section_size": "۳۰×۳۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_35x35_t15', p."id", 'AG-001-35x35-T15', '۳۵×۳۵ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۳۵×۳۵ میلی‌متر', 1.5, 6000, NULL, 9.467, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"section_size": "۳۵×۳۵", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_35x35_t2', p."id", 'AG-001-35x35-T2', '۳۵×۳۵ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۳۵×۳۵ میلی‌متر', 2, 6000, NULL, 12.434, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"section_size": "۳۵×۳۵", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_35x35_t25', p."id", 'AG-001-35x35-T25', '۳۵×۳۵ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۳۵×۳۵ میلی‌متر', 2.5, 6000, NULL, 15.307, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"section_size": "۳۵×۳۵", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_40x40_t15', p."id", 'AG-001-40x40-T15', '۴۰×۴۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۴۰×۴۰ میلی‌متر', 1.5, 6000, NULL, 10.880, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"section_size": "۴۰×۴۰", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_001_40x40_t3', p."id", 'AG-001-40x40-T3', '۴۰×۴۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۴۰×۴۰ میلی‌متر', 3, 6000, NULL, 20.912, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"section_size": "۴۰×۴۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-40x40-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_50x50_t3', p."id", 'AG-021-50x50-T3', '۵۰×۵۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۵۰×۵۰ میلی‌متر', 3, 6000, NULL, 26.564, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۵۰×۵۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_50x50_t4', p."id", 'AG-021-50x50-T4', '۵۰×۵۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۵۰×۵۰ میلی‌متر', 4, 6000, NULL, 34.666, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۵۰×۵۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_60x60_t2', p."id", 'AG-021-60x60-T2', '۶۰×۶۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۶۰ میلی‌متر', 2, 6000, NULL, 21.854, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۶۰×۶۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_60x60_t25', p."id", 'AG-021-60x60-T25', '۶۰×۶۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۶۰ میلی‌متر', 2.5, 6000, NULL, 27.082, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۶۰×۶۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_60x60_t3', p."id", 'AG-021-60x60-T3', '۶۰×۶۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۶۰ میلی‌متر', 3, 6000, NULL, 32.216, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۶۰×۶۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_60x60_t4', p."id", 'AG-021-60x60-T4', '۶۰×۶۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۶۰ میلی‌متر', 4, 6000, NULL, 42.202, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۶۰×۶۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_70x70_t25', p."id", 'AG-021-70x70-T25', '۷۰×۷۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۷۰×۷۰ میلی‌متر', 2.5, 6000, NULL, 31.793, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"section_size": "۷۰×۷۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_70x70_t3', p."id", 'AG-021-70x70-T3', '۷۰×۷۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۷۰×۷۰ میلی‌متر', 3, 6000, NULL, 37.868, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"section_size": "۷۰×۷۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_70x70_t4', p."id", 'AG-021-70x70-T4', '۷۰×۷۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۷۰×۷۰ میلی‌متر', 4, 6000, NULL, 49.738, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"section_size": "۷۰×۷۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_80x80_t25', p."id", 'AG-021-80x80-T25', '۸۰×۸۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۸۰ میلی‌متر', 2.5, 6000, NULL, 36.502, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"section_size": "۸۰×۸۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_80x80_t3', p."id", 'AG-021-80x80-T3', '۸۰×۸۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۸۰ میلی‌متر', 3, 6000, NULL, 43.520, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"section_size": "۸۰×۸۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_80x80_t4', p."id", 'AG-021-80x80-T4', '۸۰×۸۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۸۰ میلی‌متر', 4, 6000, NULL, 57.274, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"section_size": "۸۰×۸۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_80x80_t5', p."id", 'AG-021-80x80-T5', '۸۰×۸۰ میلی‌متر · ضخامت 5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۸۰ میلی‌متر', 5, 6000, NULL, 70.650, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"section_size": "۸۰×۸۰", "wall_thickness": "5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_90x90_t3', p."id", 'AG-021-90x90-T3', '۹۰×۹۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۹۰×۹۰ میلی‌متر', 3, 6000, NULL, 49.172, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 23, '{"section_size": "۹۰×۹۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_90x90_t4', p."id", 'AG-021-90x90-T4', '۹۰×۹۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۹۰×۹۰ میلی‌متر', 4, 6000, NULL, 64.810, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 24, '{"section_size": "۹۰×۹۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_90x90_t5', p."id", 'AG-021-90x90-T5', '۹۰×۹۰ میلی‌متر · ضخامت 5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۹۰×۹۰ میلی‌متر', 5, 6000, NULL, 80.070, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 25, '{"section_size": "۹۰×۹۰", "wall_thickness": "5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_100x100_t3', p."id", 'AG-021-100x100-T3', '۱۰۰×۱۰۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۱۰۰ میلی‌متر', 3, 6000, NULL, 54.824, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 26, '{"section_size": "۱۰۰×۱۰۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_100x100_t4', p."id", 'AG-021-100x100-T4', '۱۰۰×۱۰۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۱۰۰ میلی‌متر', 4, 6000, NULL, 72.346, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 27, '{"section_size": "۱۰۰×۱۰۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_100x100_t5', p."id", 'AG-021-100x100-T5', '۱۰۰×۱۰۰ میلی‌متر · ضخامت 5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۱۰۰ میلی‌متر', 5, 6000, NULL, 89.490, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 28, '{"section_size": "۱۰۰×۱۰۰", "wall_thickness": "5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_021_100x100_t6', p."id", 'AG-021-100x100-T6', '۱۰۰×۱۰۰ میلی‌متر · ضخامت 6 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۱۰۰ میلی‌متر', 6, 6000, NULL, 106.258, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 29, '{"section_size": "۱۰۰×۱۰۰", "wall_thickness": "6", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-50x50-ضخامت-2'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_40x20_t15', p."id", 'AG-002-40x20-T15', '۴۰×۲۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۴۰×۲۰ میلی‌متر', 1.5, 6000, NULL, 8.054, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۴۰×۲۰", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_40x20_t2', p."id", 'AG-002-40x20-T2', '۴۰×۲۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۴۰×۲۰ میلی‌متر', 2, 6000, NULL, 10.550, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۴۰×۲۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_40x30_t15', p."id", 'AG-002-40x30-T15', '۴۰×۳۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۴۰×۳۰ میلی‌متر', 1.5, 6000, NULL, 9.467, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۴۰×۳۰", "wall_thickness": "1.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_40x30_t2', p."id", 'AG-002-40x30-T2', '۴۰×۳۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۴۰×۳۰ میلی‌متر', 2, 6000, NULL, 12.434, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۴۰×۳۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_50x30_t2', p."id", 'AG-002-50x30-T2', '۵۰×۳۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۵۰×۳۰ میلی‌متر', 2, 6000, NULL, 14.318, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۵۰×۳۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_50x30_t25', p."id", 'AG-002-50x30-T25', '۵۰×۳۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۵۰×۳۰ میلی‌متر', 2.5, 6000, NULL, 17.663, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۵۰×۳۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_60x30_t2', p."id", 'AG-002-60x30-T2', '۶۰×۳۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۳۰ میلی‌متر', 2, 6000, NULL, 16.202, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"section_size": "۶۰×۳۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_60x30_t25', p."id", 'AG-002-60x30-T25', '۶۰×۳۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۳۰ میلی‌متر', 2.5, 6000, NULL, 20.017, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"section_size": "۶۰×۳۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_60x30_t3', p."id", 'AG-002-60x30-T3', '۶۰×۳۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۳۰ میلی‌متر', 3, 6000, NULL, 23.738, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"section_size": "۶۰×۳۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_60x40_t2', p."id", 'AG-002-60x40-T2', '۶۰×۴۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۴۰ میلی‌متر', 2, 6000, NULL, 18.086, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"section_size": "۶۰×۴۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_60x40_t25', p."id", 'AG-002-60x40-T25', '۶۰×۴۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۴۰ میلی‌متر', 2.5, 6000, NULL, 22.372, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"section_size": "۶۰×۴۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_60x40_t3', p."id", 'AG-002-60x40-T3', '۶۰×۴۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۶۰×۴۰ میلی‌متر', 3, 6000, NULL, 26.564, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"section_size": "۶۰×۴۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_80x40_t2', p."id", 'AG-002-80x40-T2', '۸۰×۴۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۴۰ میلی‌متر', 2, 6000, NULL, 21.854, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"section_size": "۸۰×۴۰", "wall_thickness": "2", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_80x40_t25', p."id", 'AG-002-80x40-T25', '۸۰×۴۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۴۰ میلی‌متر', 2.5, 6000, NULL, 27.082, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 23, '{"section_size": "۸۰×۴۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_80x40_t4', p."id", 'AG-002-80x40-T4', '۸۰×۴۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۸۰×۴۰ میلی‌متر', 4, 6000, NULL, 42.202, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 24, '{"section_size": "۸۰×۴۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_100x50_t25', p."id", 'AG-002-100x50-T25', '۱۰۰×۵۰ میلی‌متر · ضخامت 2.5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۵۰ میلی‌متر', 2.5, 6000, NULL, 34.148, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 25, '{"section_size": "۱۰۰×۵۰", "wall_thickness": "2.5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_100x50_t3', p."id", 'AG-002-100x50-T3', '۱۰۰×۵۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۵۰ میلی‌متر', 3, 6000, NULL, 40.694, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 26, '{"section_size": "۱۰۰×۵۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_100x50_t4', p."id", 'AG-002-100x50-T4', '۱۰۰×۵۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۵۰ میلی‌متر', 4, 6000, NULL, 53.506, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 27, '{"section_size": "۱۰۰×۵۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_100x50_t5', p."id", 'AG-002-100x50-T5', '۱۰۰×۵۰ میلی‌متر · ضخامت 5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۰۰×۵۰ میلی‌متر', 5, 6000, NULL, 65.940, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 28, '{"section_size": "۱۰۰×۵۰", "wall_thickness": "5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_120x60_t3', p."id", 'AG-002-120x60-T3', '۱۲۰×۶۰ میلی‌متر · ضخامت 3 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۲۰×۶۰ میلی‌متر', 3, 6000, NULL, 49.172, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 29, '{"section_size": "۱۲۰×۶۰", "wall_thickness": "3", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_120x60_t4', p."id", 'AG-002-120x60-T4', '۱۲۰×۶۰ میلی‌متر · ضخامت 4 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۲۰×۶۰ میلی‌متر', 4, 6000, NULL, 64.810, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 30, '{"section_size": "۱۲۰×۶۰", "wall_thickness": "4", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_002_120x60_t5', p."id", 'AG-002-120x60-T5', '۱۲۰×۶۰ میلی‌متر · ضخامت 5 میلی‌متر · شاخه 6 متری · گرید ST37 · سیاه · EN 10219', 'EN 10219', '۱۲۰×۶۰ میلی‌متر', 5, 6000, NULL, 80.070, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 31, '{"section_size": "۱۲۰×۶۰", "wall_thickness": "5", "bar_length": "6", "standard": "EN 10219", "surface": "سیاه", "steel_grade": "ST37", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'قوطی-پروفیل-80x40-ضخامت-3'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_10x10_t07', p."id", 'AG-032-10x10-T07', '۱۰×۱۰ میلی‌متر · ضخامت 0.7 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۰×۱۰ میلی‌متر', 0.7, 6000, NULL, 1.226, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۱۰×۱۰", "wall_thickness": "0.7", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_10x10_t09', p."id", 'AG-032-10x10-T09', '۱۰×۱۰ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۰×۱۰ میلی‌متر', 0.9, 6000, NULL, 1.543, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۱۰×۱۰", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_12x12_t07', p."id", 'AG-032-12x12-T07', '۱۲×۱۲ میلی‌متر · ضخامت 0.7 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۲×۱۲ میلی‌متر', 0.7, 6000, NULL, 1.490, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۱۲×۱۲", "wall_thickness": "0.7", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_12x12_t09', p."id", 'AG-032-12x12-T09', '۱۲×۱۲ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۲×۱۲ میلی‌متر', 0.9, 6000, NULL, 1.882, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۱۲×۱۲", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_12x12_t1', p."id", 'AG-032-12x12-T1', '۱۲×۱۲ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۲×۱۲ میلی‌متر', 1, 6000, NULL, 2.072, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۱۲×۱۲", "wall_thickness": "1", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_15x15_t07', p."id", 'AG-032-15x15-T07', '۱۵×۱۵ میلی‌متر · ضخامت 0.7 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۵×۱۵ میلی‌متر', 0.7, 6000, NULL, 1.886, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۱۵×۱۵", "wall_thickness": "0.7", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_15x15_t09', p."id", 'AG-032-15x15-T09', '۱۵×۱۵ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۵×۱۵ میلی‌متر', 0.9, 6000, NULL, 2.391, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"section_size": "۱۵×۱۵", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_15x15_t1', p."id", 'AG-032-15x15-T1', '۱۵×۱۵ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۱۵×۱۵ میلی‌متر', 1, 6000, NULL, 2.638, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"section_size": "۱۵×۱۵", "wall_thickness": "1", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_20x20_t07', p."id", 'AG-032-20x20-T07', '۲۰×۲۰ میلی‌متر · ضخامت 0.7 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۰×۲۰ میلی‌متر', 0.7, 6000, NULL, 2.545, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"section_size": "۲۰×۲۰", "wall_thickness": "0.7", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_20x20_t1', p."id", 'AG-032-20x20-T1', '۲۰×۲۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۰×۲۰ میلی‌متر', 1, 6000, NULL, 3.580, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"section_size": "۲۰×۲۰", "wall_thickness": "1", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_20x20_t125', p."id", 'AG-032-20x20-T125', '۲۰×۲۰ میلی‌متر · ضخامت 1.25 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۰×۲۰ میلی‌متر', 1.25, 6000, NULL, 4.416, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"section_size": "۲۰×۲۰", "wall_thickness": "1.25", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_20x10_t07', p."id", 'AG-032-20x10-T07', '۲۰×۱۰ میلی‌متر · ضخامت 0.7 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۰×۱۰ میلی‌متر', 0.7, 6000, NULL, 1.886, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"section_size": "۲۰×۱۰", "wall_thickness": "0.7", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_20x10_t09', p."id", 'AG-032-20x10-T09', '۲۰×۱۰ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۰×۱۰ میلی‌متر', 0.9, 6000, NULL, 2.391, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"section_size": "۲۰×۱۰", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_25x25_t09', p."id", 'AG-032-25x25-T09', '۲۵×۲۵ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۵×۲۵ میلی‌متر', 0.9, 6000, NULL, 4.086, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 23, '{"section_size": "۲۵×۲۵", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_25x25_t1', p."id", 'AG-032-25x25-T1', '۲۵×۲۵ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۵×۲۵ میلی‌متر', 1, 6000, NULL, 4.522, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 24, '{"section_size": "۲۵×۲۵", "wall_thickness": "1", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_25x25_t125', p."id", 'AG-032-25x25-T125', '۲۵×۲۵ میلی‌متر · ضخامت 1.25 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۲۵×۲۵ میلی‌متر', 1.25, 6000, NULL, 5.593, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 25, '{"section_size": "۲۵×۲۵", "wall_thickness": "1.25", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_30x30_t09', p."id", 'AG-032-30x30-T09', '۳۰×۳۰ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۳۰×۳۰ میلی‌متر', 0.9, 6000, NULL, 4.934, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 26, '{"section_size": "۳۰×۳۰", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_30x30_t1', p."id", 'AG-032-30x30-T1', '۳۰×۳۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۳۰×۳۰ میلی‌متر', 1, 6000, NULL, 5.464, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 27, '{"section_size": "۳۰×۳۰", "wall_thickness": "1", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_30x30_t125', p."id", 'AG-032-30x30-T125', '۳۰×۳۰ میلی‌متر · ضخامت 1.25 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۳۰×۳۰ میلی‌متر', 1.25, 6000, NULL, 6.771, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 28, '{"section_size": "۳۰×۳۰", "wall_thickness": "1.25", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_40x20_t09', p."id", 'AG-032-40x20-T09', '۴۰×۲۰ میلی‌متر · ضخامت 0.9 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۴۰×۲۰ میلی‌متر', 0.9, 6000, NULL, 4.934, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 29, '{"section_size": "۴۰×۲۰", "wall_thickness": "0.9", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_40x20_t1', p."id", 'AG-032-40x20-T1', '۴۰×۲۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۴۰×۲۰ میلی‌متر', 1, 6000, NULL, 5.464, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 30, '{"section_size": "۴۰×۲۰", "wall_thickness": "1", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_032_40x20_t125', p."id", 'AG-032-40x20-T125', '۴۰×۲۰ میلی‌متر · ضخامت 1.25 میلی‌متر · شاخه 6 متری · گرید ST12 · روغن‌کاری‌شده · EN 10219', 'EN 10219', '۴۰×۲۰ میلی‌متر', 1.25, 6000, NULL, 6.771, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 31, '{"section_size": "۴۰×۲۰", "wall_thickness": "1.25", "bar_length": "6", "standard": "EN 10219", "surface": "روغن‌کاری‌شده", "steel_grade": "ST12", "weld_type": "درز جوش مستقیم"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-سبک-20x20-ضخامت-09'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_20x20_t1', p."id", 'AG-028-20x20-T1', '۲۰×۲۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۲۰×۲۰ میلی‌متر', 1, 6000, NULL, 3.616, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۲۰×۲۰", "wall_thickness": "1", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_20x20_t12', p."id", 'AG-028-20x20-T12', '۲۰×۲۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۲۰×۲۰ میلی‌متر', 1.2, 6000, NULL, 4.294, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۲۰×۲۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_25x25_t1', p."id", 'AG-028-25x25-T1', '۲۵×۲۵ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۲۵×۲۵ میلی‌متر', 1, 6000, NULL, 4.568, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۲۵×۲۵", "wall_thickness": "1", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_25x25_t12', p."id", 'AG-028-25x25-T12', '۲۵×۲۵ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۲۵×۲۵ میلی‌متر', 1.2, 6000, NULL, 5.436, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۲۵×۲۵", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_25x25_t15', p."id", 'AG-028-25x25-T15', '۲۵×۲۵ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۲۵×۲۵ میلی‌متر', 1.5, 6000, NULL, 6.709, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۲۵×۲۵", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_30x30_t1', p."id", 'AG-028-30x30-T1', '۳۰×۳۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 1, 6000, NULL, 5.519, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۳۰×۳۰", "wall_thickness": "1", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_30x30_t12', p."id", 'AG-028-30x30-T12', '۳۰×۳۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 1.2, 6000, NULL, 6.577, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"section_size": "۳۰×۳۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_30x30_t15', p."id", 'AG-028-30x30-T15', '۳۰×۳۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 1.5, 6000, NULL, 8.136, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"section_size": "۳۰×۳۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_40x40_t1', p."id", 'AG-028-40x40-T1', '۴۰×۴۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۴۰×۴۰ میلی‌متر', 1, 6000, NULL, 7.422, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 18, '{"section_size": "۴۰×۴۰", "wall_thickness": "1", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_40x40_t12', p."id", 'AG-028-40x40-T12', '۴۰×۴۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۴۰×۴۰ میلی‌متر', 1.2, 6000, NULL, 8.861, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 19, '{"section_size": "۴۰×۴۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_50x50_t12', p."id", 'AG-028-50x50-T12', '۵۰×۵۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۵۰×۵۰ میلی‌متر', 1.2, 6000, NULL, 11.145, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 20, '{"section_size": "۵۰×۵۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_50x50_t15', p."id", 'AG-028-50x50-T15', '۵۰×۵۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۵۰×۵۰ میلی‌متر', 1.5, 6000, NULL, 13.846, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 21, '{"section_size": "۵۰×۵۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_40x20_t1', p."id", 'AG-028-40x20-T1', '۴۰×۲۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۴۰×۲۰ میلی‌متر', 1, 6000, NULL, 5.519, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 22, '{"section_size": "۴۰×۲۰", "wall_thickness": "1", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_40x20_t12', p."id", 'AG-028-40x20-T12', '۴۰×۲۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۴۰×۲۰ میلی‌متر', 1.2, 6000, NULL, 6.577, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 23, '{"section_size": "۴۰×۲۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_60x30_t12', p."id", 'AG-028-60x30-T12', '۶۰×۳۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۶۰×۳۰ میلی‌متر', 1.2, 6000, NULL, 10.003, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 24, '{"section_size": "۶۰×۳۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_60x30_t15', p."id", 'AG-028-60x30-T15', '۶۰×۳۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۶۰×۳۰ میلی‌متر', 1.5, 6000, NULL, 12.418, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 25, '{"section_size": "۶۰×۳۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_80x40_t12', p."id", 'AG-028-80x40-T12', '۸۰×۴۰ میلی‌متر · ضخامت 1.2 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۸۰×۴۰ میلی‌متر', 1.2, 6000, NULL, 13.429, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 26, '{"section_size": "۸۰×۴۰", "wall_thickness": "1.2", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_028_80x40_t15', p."id", 'AG-028-80x40-T15', '۸۰×۴۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 304 نگیر · ASTM A554', 'ASTM A554', '۸۰×۴۰ میلی‌متر', 1.5, 6000, NULL, 16.701, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 27, '{"section_size": "۸۰×۴۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "304 نگیر", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-304-نگیر'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_20x20_t08', p."id", 'AG-029-20x20-T08', '۲۰×۲۰ میلی‌متر · ضخامت 0.8 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۲۰×۲۰ میلی‌متر', 0.8, 6000, NULL, 2.923, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۲۰×۲۰", "wall_thickness": "0.8", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_25x25_t08', p."id", 'AG-029-25x25-T08', '۲۵×۲۵ میلی‌متر · ضخامت 0.8 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۲۵×۲۵ میلی‌متر', 0.8, 6000, NULL, 3.685, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۲۵×۲۵", "wall_thickness": "0.8", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_25x25_t1', p."id", 'AG-029-25x25-T1', '۲۵×۲۵ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۲۵×۲۵ میلی‌متر', 1, 6000, NULL, 4.568, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۲۵×۲۵", "wall_thickness": "1", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_30x30_t08', p."id", 'AG-029-30x30-T08', '۳۰×۳۰ میلی‌متر · ضخامت 0.8 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 0.8, 6000, NULL, 4.446, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۳۰×۳۰", "wall_thickness": "0.8", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_30x30_t1', p."id", 'AG-029-30x30-T1', '۳۰×۳۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 1, 6000, NULL, 5.519, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۳۰×۳۰", "wall_thickness": "1", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_40x40_t08', p."id", 'AG-029-40x40-T08', '۴۰×۴۰ میلی‌متر · ضخامت 0.8 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۴۰×۴۰ میلی‌متر', 0.8, 6000, NULL, 5.968, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۴۰×۴۰", "wall_thickness": "0.8", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_40x20_t08', p."id", 'AG-029-40x20-T08', '۴۰×۲۰ میلی‌متر · ضخامت 0.8 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۴۰×۲۰ میلی‌متر', 0.8, 6000, NULL, 4.446, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 16, '{"section_size": "۴۰×۲۰", "wall_thickness": "0.8", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_029_40x20_t1', p."id", 'AG-029-40x20-T1', '۴۰×۲۰ میلی‌متر · ضخامت 1 میلی‌متر · شاخه 6 متری · گرید 201 · ASTM A554', 'ASTM A554', '۴۰×۲۰ میلی‌متر', 1, 6000, NULL, 5.519, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 17, '{"section_size": "۴۰×۲۰", "wall_thickness": "1", "bar_length": "6", "steel_grade": "201", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-201-اقتصادی'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_030_20x20_t15', p."id", 'AG-030-20x20-T15', '۲۰×۲۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 316 نگیر ضداسید · ASTM A554', 'ASTM A554', '۲۰×۲۰ میلی‌متر', 1.5, 6000, NULL, 5.281, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 10, '{"section_size": "۲۰×۲۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "316 نگیر ضداسید", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-316-ضداسید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_030_30x30_t15', p."id", 'AG-030-30x30-T15', '۳۰×۳۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 316 نگیر ضداسید · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 1.5, 6000, NULL, 8.136, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 11, '{"section_size": "۳۰×۳۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "316 نگیر ضداسید", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-316-ضداسید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_030_30x30_t2', p."id", 'AG-030-30x30-T2', '۳۰×۳۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید 316 نگیر ضداسید · ASTM A554', 'ASTM A554', '۳۰×۳۰ میلی‌متر', 2, 6000, NULL, 10.658, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 12, '{"section_size": "۳۰×۳۰", "wall_thickness": "2", "bar_length": "6", "steel_grade": "316 نگیر ضداسید", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-316-ضداسید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_030_40x40_t15', p."id", 'AG-030-40x40-T15', '۴۰×۴۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 316 نگیر ضداسید · ASTM A554', 'ASTM A554', '۴۰×۴۰ میلی‌متر', 1.5, 6000, NULL, 10.991, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 13, '{"section_size": "۴۰×۴۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "316 نگیر ضداسید", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-316-ضداسید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_030_50x50_t15', p."id", 'AG-030-50x50-T15', '۵۰×۵۰ میلی‌متر · ضخامت 1.5 میلی‌متر · شاخه 6 متری · گرید 316 نگیر ضداسید · ASTM A554', 'ASTM A554', '۵۰×۵۰ میلی‌متر', 1.5, 6000, NULL, 13.846, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 14, '{"section_size": "۵۰×۵۰", "wall_thickness": "1.5", "bar_length": "6", "steel_grade": "316 نگیر ضداسید", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-316-ضداسید'
ON CONFLICT ("sku") DO NOTHING;

INSERT INTO "ProductVariant" ("id","productId","sku","displayTitle","standard","dimensions","thicknessMm","lengthMm","widthMm","unitWeightKg","unitOfSale","availability","priceMode","pricePublished","isDefault","isActive","sortOrder","specs","createdAt","updatedAt")
SELECT 'std_ag_030_50x50_t2', p."id", 'AG-030-50x50-T2', '۵۰×۵۰ میلی‌متر · ضخامت 2 میلی‌متر · شاخه 6 متری · گرید 316 نگیر ضداسید · ASTM A554', 'ASTM A554', '۵۰×۵۰ میلی‌متر', 2, 6000, NULL, 18.271, 'شاخه', 'UNKNOWN'::"AvailabilityStatus", 'QUOTE'::"PriceMode", false, false, true, 15, '{"section_size": "۵۰×۵۰", "wall_thickness": "2", "bar_length": "6", "steel_grade": "316 نگیر ضداسید", "surface_finish": "مات صنعتی (2B)", "standard": "ASTM A554"}'::jsonb, NOW(), NOW()
FROM "Product" p WHERE p."slug" = 'پروفیل-استیل-316-ضداسید'
ON CONFLICT ("sku") DO NOTHING;


-- مقادیر جدول مشخصات فنی برای همان تنوع‌ها، از روی فیلدهای مشخصات گروه همان محصول (فقط کلیدهای موجود در گروه).
INSERT INTO "VariantSpecValue" ("id","variantId","specFieldId","key","label","value","unit","sortOrder")
SELECT 'std_sv_' || md5(v."id" || sf."key"), v."id", sf."id", sf."key", sf."label", kv.value, sf."unit", sf."sortOrder"
FROM "ProductVariant" v
JOIN "Product" p ON p."id" = v."productId"
JOIN "SpecificationField" sf ON sf."categoryId" = p."categoryId"
JOIN LATERAL jsonb_each_text(v."specs"::jsonb) kv ON kv.key = sf."key"
WHERE v."id" LIKE 'std_ag_%'
ON CONFLICT ("variantId","key") DO NOTHING;

-- نام محصولات میزبان به نام خانوادهٔ سایزها؛ فقط اگر نام فعلی همان نام قبلی باشد (ویرایش دستی پنل دست نمی‌خورد). نامک (URL) تغییر نمی‌کند.

UPDATE "Product" SET "name" = 'ورق سیاه ۱٫۵ تا ۵ میل (عرض ۱۰۰۰، ۱۲۵۰ و ۱۵۰۰)', "updatedAt" = NOW() WHERE "slug" = 'ورق-سیاه-ضخامت-2-عرض-1250' AND "name" = 'ورق سیاه ضخامت ۲ عرض ۱۲۵۰';

UPDATE "Product" SET "name" = 'ورق سیاه ۶ و ۸ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-سیاه-ضخامت-6' AND "name" = 'ورق سیاه ضخامت ۶';

UPDATE "Product" SET "name" = 'ورق سیاه ضخیم ۱۰ تا ۵۰ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-سیاه-ضخامت-10' AND "name" = 'ورق سیاه ضخامت ۱۰';

UPDATE "Product" SET "name" = 'ورق روغنی ۰٫۴ تا ۱٫۲۵ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-روغنی-ضخامت-1' AND "name" = 'ورق روغنی ضخامت ۱';

UPDATE "Product" SET "name" = 'ورق روغنی ۱٫۵ تا ۳ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-روغنی-ضخامت-2' AND "name" = 'ورق روغنی ضخامت ۲';

UPDATE "Product" SET "name" = 'ورق گالوانیزه ۰٫۳ تا ۰٫۷ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-گالوانیزه-ضخامت-05' AND "name" = 'ورق گالوانیزه ضخامت ۰٫۵';

UPDATE "Product" SET "name" = 'ورق گالوانیزه ۰٫۸ تا ۲ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-گالوانیزه-ضخامت-1' AND "name" = 'ورق گالوانیزه ضخامت ۱';

UPDATE "Product" SET "name" = 'ورق رنگی ۰٫۴ تا ۰٫۶ میل', "updatedAt" = NOW() WHERE "slug" = 'ورق-رنگی-ضخامت-05-سفید' AND "name" = 'ورق رنگی ضخامت ۰٫۵ رنگ سفید';

UPDATE "Product" SET "name" = 'ورق استیل ۳۰۴ نگیر', "updatedAt" = NOW() WHERE "slug" = 'ورق-استیل-304-نگیر' AND "name" = 'ورق استیل ۳۰۴ نگیر ضخامت ۱';

UPDATE "Product" SET "name" = 'ورق استیل ۴۳۰ بگیر', "updatedAt" = NOW() WHERE "slug" = 'ورق-استیل-430-بگیر' AND "name" = 'ورق استیل ۴۳۰ بگیر ضخامت ۰٫۸';

UPDATE "Product" SET "name" = 'قوطی پروفیل مربع ۲۰×۲۰ تا ۴۰×۴۰', "updatedAt" = NOW() WHERE "slug" = 'قوطی-پروفیل-40x40-ضخامت-2' AND "name" = 'قوطی پروفیل ۴۰×۴۰ ضخامت ۲';

UPDATE "Product" SET "name" = 'قوطی پروفیل مربع ۵۰×۵۰ تا ۱۰۰×۱۰۰', "updatedAt" = NOW() WHERE "slug" = 'قوطی-پروفیل-50x50-ضخامت-2' AND "name" = 'قوطی پروفیل ۵۰×۵۰ ضخامت ۲';

UPDATE "Product" SET "name" = 'قوطی پروفیل مستطیل ۴۰×۲۰ تا ۱۲۰×۶۰', "updatedAt" = NOW() WHERE "slug" = 'قوطی-پروفیل-80x40-ضخامت-3' AND "name" = 'قوطی پروفیل ۸۰×۴۰ ضخامت ۳';

UPDATE "Product" SET "name" = 'قوطی و پروفیل سبک ۱۰×۱۰ تا ۳۰×۳۰ (روغنی و مشکی)', "updatedAt" = NOW() WHERE "slug" = 'پروفیل-سبک-20x20-ضخامت-09' AND "name" = 'قوطی و پروفیل سبک ۲۰×۲۰ ضخامت ۰٫۹ (روغنی و مشکی)';

UPDATE "Product" SET "name" = 'پروفیل استیل ۳۰۴ نگیر (۲۰×۲۰ تا ۸۰×۴۰)', "updatedAt" = NOW() WHERE "slug" = 'پروفیل-استیل-304-نگیر' AND "name" = 'پروفیل استیل ۳۰۴ نگیر (۲۰×۲۰ تا ۴۰×۴۰)';

UPDATE "Product" SET "name" = 'پروفیل استیل ۲۰۱ (۲۰×۲۰ تا ۴۰×۴۰)', "updatedAt" = NOW() WHERE "slug" = 'پروفیل-استیل-201-اقتصادی' AND "name" = 'پروفیل استیل ۲۰۱ (سایز ۲۰×۲۰ و ۴۰×۴۰)';
