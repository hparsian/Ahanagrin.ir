# بستهٔ آماده‌سازی انتشار — اصلاحات SEO ورق سیاه

برنچ: `seo/sheet-black-step0` · کامیت: `a91a4a4` · تاریخ آماده‌سازی: ۲۰۲۶-۱۲-۰۴

این پوشه **فقط آماده‌سازی** است. هیچ UPDATE‌ای روی دیتابیس Production از این محیط اجرا نشده و امکان اجرای آن هم نبود (نه `DATABASE_URL`، نه `psql`/`pg_dump`). هر فایل باید روی VPS با دسترسی دیتابیس اجرا شود.

## تطبیق URL ↔ رکورد

| URL | منبع داده | رکورد | فیلدهای هدف |
| --- | --- | --- | --- |
| `https://ahanagrin.ir/قیمت-ورق-سیاه` | `LandingPage` | `slug = 'قیمت-ورق-سیاه'` | `metaTitle`، `metaDescription`، `contentMd` |
| `https://ahanagrin.ir/خرید-ورق-سیاه` | `LandingPage` | `slug = 'خرید-ورق-سیاه'` | `metaTitle` |
| `https://ahanagrin.ir/products/category/ورق-سیاه` | `Category` + `Product` | `slug = 'ورق-سیاه'` | **بدون تغییر** (فقط ثبت وضعیت در مرحلهٔ ۰۱) |

`LandingPage.slug` یکتاست (`@unique`) و مسیرها با `prisma.landingPage.findFirst({ where: { slug, isActive: true } })` خوانده می‌شوند؛ پس شناسهٔ رکوردها (cuid) فقط با SELECT مرحلهٔ ۰۱ مشخص می‌شود و در UPDATE از `slug` استفاده شده تا به id وابسته نباشد.

## ترتیب اجرا

```bash
cd /var/www/ahanagrin/app/deploy/seo-sheet-black   # یا مسیر کپی این پوشه روی سرور
export DATABASE_URL="$(grep -m1 '^DATABASE_URL=' /var/www/ahanagrin/shared/.env | cut -d= -f2-)"

# ۱) خواندن و تطبیق + استخراج مقادیر فعلی (بدون نوشتن)
psql "${DATABASE_URL%%\?*}" -v ON_ERROR_STOP=1 -f 01-read-current.sql

# ۲) پشتیبان واقعی (dump کامل + dump جدول + CSV دو رکورد + SHA256)
bash 02-backup.sh

# ۳) ← اینجا توقف. ارسال گزارش پشتیبان و CSV برای تأیید نهایی.

# ۴) فقط پس از تأیید:
psql "${DATABASE_URL%%\?*}" -v ON_ERROR_STOP=1 -f 03-update.sql
psql "${DATABASE_URL%%\?*}" -v ON_ERROR_STOP=1 -f 04-verify.sql

# در صورت مشکل:
bash 05-rollback.sh /var/backups/ahanagrin/seo-sheet-black-<STAMP>/landing-rows.csv
```

## فایل‌ها

| فایل | نقش |
| --- | --- |
| `01-read-current.sql` | فقط `READ ONLY`: شناسه، طول و md5 مقادیر فعلی، کنترل تعداد رکورد، وضعیت دسته، خروجی CSV مقادیر فعلی |
| `02-backup.sh` | `pg_dump -Fc` کل دیتابیس + جدول `LandingPage` + CSV دو رکورد + `pg_restore -l` و `sha256sum`؛ در هر خطا با کد غیرصفر خارج می‌شود |
| `03-update.sql` | تراکنش با `FOR UPDATE`، کنترل «دقیقاً ۲ رکورد»، دو UPDATE، و تأیید درون‌تراکنشی (md5 محتوا و برابری عنوان‌ها)؛ هر ناسازگاری = `RAISE EXCEPTION` = بازگشت خودکار |
| `04-verify.sql` | بررسی پس از انتشار: عنوان‌ها، وجود جدول کارخانه‌ها، حذف بولت قدیمی، وجود ستون «سطح منبع»، md5 محتوا |
| `05-rollback.sql` + `05-rollback.sh` | بازگشت دقیق از همان CSV پشتیبان (نه از Seed)، با تأیید md5 پس از بازگشت |
| `content-price-voq-siah.md` | بدنهٔ نهایی `contentMd` صفحهٔ قیمت برای بازبینی انسانی · md5 = `77c9e43e8dbcdd8f7903acaedac0dad4` |

## نکته‌های عملیاتی

- `\copy` در psql متغیر `:'var'` را جایگذاری نمی‌کند؛ به همین دلیل `05-rollback.sql` مسیر را از `__CSV__` می‌گیرد و `05-rollback.sh` آن را با `sed` جایگزین می‌کند.
- `db:seed` اجرا **نمی‌شود**: در `prisma/seed.ts` این عملیات برای هر صفحه `update: data` دارد، یعنی کل فیلدها را با Seed بازنویسی می‌کند و هر ویرایش دستی پنل ادمین را از بین می‌برد. به همین دلیل مقدار فعلی Production باید از مرحلهٔ ۰۱ خوانده شود، نه از Seed فرض شود.
- `updatedAt` در Prisma سطح اپلیکیشن است و تریگر دیتابیس ندارد؛ در SQL صریحاً `now()` ست می‌شود.
- پشتیبان‌ها در `/var/backups/ahanagrin/` (همان مسیر مرسوم `deploy/deploy-vps.sh`) نوشته می‌شوند.

## اعتبارسنجی انجام‌شده

هر پنج فایل روی یک PostgreSQL ۱۶٫۲ محلی (خوشهٔ موقت، دیتابیس آزمایشی با همان DDL و مقادیر **قبل از تغییر**) واقعاً اجرا شد:

- `01` → ۲ رکورد، `matched_landings = 2`، CSV با ۲ سطر
- `02` → dump کامل + dump جدول + CSV، TOC خوانده شد، `SHA256SUMS` ساخته شد
- `03` → `UPDATE 1` + `UPDATE 1` + `COMMIT`، طول محتوا ۲۴۲۰ → ۳۳۶۵
- `04` → `has_table = t`، `old_bullet_removed = t`، `has_source_column = t`، `content_md5_ok = t`
- `05` → md5 محتوا و عنوان‌ها دقیقاً به مقادیر قبل برگشتند (`4209a006…` و `1d27c29c…`)

هنوز روی دیتابیس واقعی اجرا نشده است.
