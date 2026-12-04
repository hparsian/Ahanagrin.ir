-- 04 — بررسی پس از انتشار (فقط خواندن).
\set ON_ERROR_STOP on
\pset pager off
BEGIN READ ONLY;
SELECT slug, "metaTitle", "metaDescription" FROM "LandingPage" WHERE slug IN ('قیمت-ورق-سیاه','خرید-ورق-سیاه') ORDER BY slug;

SELECT slug,
       position('| کارخانه (استان) |' in "contentMd") > 0 AS has_table,
       position('۱٫۵ تا ۱۵ میل (رول و شیت)' in "contentMd") = 0 AS old_bullet_removed,
       position('منبع ثانویه' in "contentMd") > 0 AS has_source_column,
       md5("contentMd") = '77c9e43e8dbcdd8f7903acaedac0dad4' AS content_md5_ok
FROM "LandingPage" WHERE slug = 'قیمت-ورق-سیاه';

SELECT id, slug, "seoTitle" FROM "Category" WHERE slug = 'ورق-سیاه';
COMMIT;
