-- یکسان‌سازی کلید و ترتیب فیلدهای مشخصات دو گروه «ورق عرشه فولادی» و «گل‌میخ و برش‌گیر»
-- با کاتالوگ مخزن، بدون ساخت یا حذف فیلد و بدون تغییر برچسب‌های زنده.
-- هدف: اجرای بعدی db:seed فیلد مشخصات جدید یا تکراری در این دو گروه نسازد و مشخصات
-- محصولات این دو گروه با کلیدهای همان فیلدها هم‌خوان بماند.
-- در دیتابیس خالی اثری ندارد. اگر کلید مقصد از قبل در همان گروه باشد، آن فیلد دست‌نخورده می‌ماند.

UPDATE "SpecificationField" sf
SET "key" = 'sheet_thickness', "unit" = 'میلی‌متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 1, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'ضخامت ورق'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'sheet_thickness' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'effective_width', "unit" = 'میلی‌متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 2, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'عرض مفید ورق'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'effective_width' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'profile_height', "unit" = 'میلی‌متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 3, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'ارتفاع گام'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'profile_height' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'rib_spacing', "unit" = 'میلی‌متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 4, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'فاصله گام‌ها'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'rib_spacing' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'coating_type', "unit" = NULL, "type" = 'TEXT'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 5, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'نوع پوشش'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'coating_type' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'sheet_length', "unit" = 'متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 6, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'طول ورق'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'sheet_length' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'steel_grade', "unit" = NULL, "type" = 'TEXT'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 7, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'ورق-عرشه-فولادی' AND sf."label" = 'گرید فولاد'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'steel_grade' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'stud_diameter', "unit" = 'میلی‌متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 1, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'گل-میخ-و-برش-گیر' AND sf."label" = 'قطر گل‌میخ'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'stud_diameter' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'stud_length', "unit" = 'میلی‌متر', "type" = 'NUMBER'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 2, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'گل-میخ-و-برش-گیر' AND sf."label" = 'طول گل‌میخ'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'stud_length' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'material', "unit" = NULL, "type" = 'TEXT'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 3, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'گل-میخ-و-برش-گیر' AND sf."label" = 'جنس'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'material' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'standard', "unit" = NULL, "type" = 'TEXT'::"SpecFieldType",
    "options" = ARRAY[]::TEXT[], "sortOrder" = 4, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'گل-میخ-و-برش-گیر' AND sf."label" = 'استاندارد تولید'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'standard' AND x."id" <> sf."id");

UPDATE "SpecificationField" sf
SET "key" = 'welding_method', "unit" = NULL, "type" = 'SELECT'::"SpecFieldType",
    "options" = ARRAY['جوش قوس الکتریکی استاد ولدینگ', 'نیازمند بررسی پروژه'], "sortOrder" = 5, "showInCard" = true, "updatedAt" = NOW()
FROM "Category" c
WHERE sf."categoryId" = c."id" AND c."slug" = 'گل-میخ-و-برش-گیر' AND sf."label" = 'روش جوش'
  AND NOT EXISTS (SELECT 1 FROM "SpecificationField" x WHERE x."categoryId" = c."id" AND x."key" = 'welding_method' AND x."id" <> sf."id");

-- هم‌خوان‌سازی مقادیر مشخصات محصولات با کلیدهای جدید همان فیلدها
UPDATE "Product" p
SET "specs" = sub.specs
FROM (
  SELECT jsonb_object_agg(
    sf."key",
    CASE sf."label"
      WHEN 'ضخامت ورق' THEN 'طبق سفارش و برگه فنی سازنده'
      WHEN 'عرض مفید ورق' THEN 'طبق نقشه مقطع و برگه فنی سازنده'
      WHEN 'ارتفاع گام' THEN 'طبق نقشه مقطع و برگه فنی سازنده'
      WHEN 'فاصله گام‌ها' THEN 'طبق نقشه مقطع و برگه فنی سازنده'
      WHEN 'نوع پوشش' THEN 'گالوانیزه؛ جرم پوشش طبق سفارش و گواهی ورق پایه'
      WHEN 'طول ورق' THEN 'طبق سفارش و طول شیت موردنیاز'
      WHEN 'گرید فولاد' THEN 'طبق گواهی ورق پایه و سفارش'
    END
  ) AS specs
  FROM "SpecificationField" sf
  JOIN "Category" c ON c."id" = sf."categoryId"
  WHERE c."slug" = 'ورق-عرشه-فولادی'
    AND sf."label" IN ('ضخامت ورق', 'عرض مفید ورق', 'ارتفاع گام', 'فاصله گام‌ها', 'نوع پوشش', 'طول ورق', 'گرید فولاد')
) sub
WHERE p."slug" = 'ورق-عرشه-فولادی'
  AND sub.specs IS NOT NULL;

UPDATE "Product" p
SET "specs" = sub.specs
FROM (
  SELECT jsonb_object_agg(
    sf."key",
    CASE sf."label"
      WHEN 'قطر گل‌میخ' THEN 'طبق سفارش و برگه فنی سازنده'
      WHEN 'طول گل‌میخ' THEN 'طبق سفارش و برگه فنی سازنده'
      WHEN 'جنس' THEN 'طبق برگه فنی سازنده'
      WHEN 'استاندارد تولید' THEN 'ISO 13918:2017؛ انطباق نیازمند مدارک آزمون سازنده'
      WHEN 'روش جوش' THEN 'جوش قوسی استادولدینگ؛ مطابق WPS و مشخصات پروژه'
    END
  ) AS specs
  FROM "SpecificationField" sf
  JOIN "Category" c ON c."id" = sf."categoryId"
  WHERE c."slug" = 'گل-میخ-و-برش-گیر'
    AND sf."label" IN ('قطر گل‌میخ', 'طول گل‌میخ', 'جنس', 'استاندارد تولید', 'روش جوش')
) sub
WHERE p."slug" = 'گل-میخ-عرشه-فولادی'
  AND sub.specs IS NOT NULL;
