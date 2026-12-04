-- 05 — ROLLBACK دقیق از همان CSV پشتیبان (بدون تکیه بر Seed).
-- این فایل را مستقیم اجرا نکنید؛ از 05-rollback.sh استفاده کنید تا __CSV__
-- با مسیر واقعی فایل CSV خروجی مرحلهٔ 02 جایگزین شود:
--   bash 05-rollback.sh /var/backups/ahanagrin/seo-sheet-black-<STAMP>/landing-rows.csv
-- (psql در \copy متغیر :'var' را جایگذاری نمی‌کند، پس مسیر باید در متن فایل باشد.)
\set ON_ERROR_STOP on
\pset pager off

BEGIN;
CREATE TEMP TABLE rb_sheet_black (
  id text, slug text, "metaTitle" text, "metaDescription" text,
  "contentMd" text, content_md5 text, "updatedAt" timestamptz
);
\copy rb_sheet_black FROM '__CSV__' WITH (FORMAT csv, HEADER true)

DO $$
DECLARE n int;
BEGIN
  SELECT count(*) INTO n FROM rb_sheet_black;
  IF n <> 2 THEN RAISE EXCEPTION 'CSV باید ۲ رکورد داشته باشد، % دارد', n; END IF;
END $$;

UPDATE "LandingPage" l SET
  "metaTitle"       = rb."metaTitle",
  "metaDescription" = rb."metaDescription",
  "contentMd"       = rb."contentMd",
  "updatedAt"       = now()
FROM rb_sheet_black rb
WHERE l.id = rb.id;

DO $$
DECLARE bad int;
BEGIN
  SELECT count(*) INTO bad FROM "LandingPage" l JOIN rb_sheet_black rb ON rb.id = l.id
   WHERE md5(l."contentMd") <> rb.content_md5;
  IF bad > 0 THEN RAISE EXCEPTION '% رکورد پس از بازگشت با پشتیبان یکسان نیست', bad; END IF;
END $$;

COMMIT;
