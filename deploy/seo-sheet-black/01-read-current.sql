-- 01 — فقط خواندن. این فایل هیچ نوشتنی روی دیتابیس انجام نمی‌دهد.
-- اجرا: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f 01-read-current.sql
\set ON_ERROR_STOP on
\pset pager off
BEGIN READ ONLY;

-- ۱) تطبیق URL ↔ رکورد: هر سه URL به دو رکورد LandingPage و یک رکورد Category وصل می‌شوند
SELECT slug, id, "isActive", "updatedAt",
       length("metaTitle")       AS meta_title_len,
       length("metaDescription") AS meta_desc_len,
       length("contentMd")       AS content_len,
       md5("metaTitle")          AS meta_title_md5,
       md5("metaDescription")    AS meta_desc_md5,
       md5("contentMd")          AS content_md5
FROM "LandingPage"
WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه')
ORDER BY slug;

-- ۲) هیچ رکورد دیگری نباید با این اسلاگ‌ها هم‌پوشانی داشته باشد (باید ۲ باشد)
SELECT count(*) AS matched_landings FROM "LandingPage" WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه');

-- ۳) دستهٔ ورق سیاه (در این مرحله دست‌نخورده می‌ماند؛ فقط ثبت وضعیت)
SELECT id, slug, "isActive", length("seoTitle") AS seo_title_len, "seoTitle", "updatedAt"
FROM "Category" WHERE slug = 'ورق-سیاه';

-- ۴) خروجی پشتیبانِ خوانا از مقادیر فعلیِ چهار فیلد (مبنای ROLLBACK)
--    مسیر فایل را قبل از اجرا اصلاح کنید.
\copy (SELECT id, slug, "metaTitle", "metaDescription", "contentMd", md5("contentMd") AS content_md5, "updatedAt" FROM "LandingPage" WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه') ORDER BY slug) TO 'landing-rows.csv' WITH (FORMAT csv, HEADER true)

COMMIT;
