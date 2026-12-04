-- 01 — فقط خواندن. هیچ نوشتنی روی دیتابیس و هیچ فایلی تولید نمی‌کند.
-- اجرا: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f 01-read-current.sql
\set ON_ERROR_STOP on
\pset pager off
BEGIN READ ONLY;

-- ۱) تطبیق URL ↔ رکورد و ثبت مقادیر فعلی چهار فیلد هدف
SELECT id, slug, "isActive", "metaTitle", "metaDescription",
       length("contentMd") AS content_len,
       md5("contentMd")    AS content_md5,
       "updatedAt"
FROM "LandingPage"
WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه')
ORDER BY slug;

-- ۲) کنترل تطبیق (باید ۱ باشد؛ slug یکتاست)
SELECT count(*) AS matched_landings
FROM "LandingPage" WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه');

-- ۳) دستهٔ ورق سیاه: در این مرحله دست‌نخورده می‌ماند، فقط ثبت وضعیت
SELECT id, slug, "isActive", "seoTitle", "updatedAt"
FROM "Category" WHERE slug = 'ورق-سیاه';

COMMIT;
