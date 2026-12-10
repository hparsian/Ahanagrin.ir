# گزارش وضعیت پایه مخزن (Baseline Report)

**تاریخ تهیه:** ۱۴۰۵/۰۹/۱۸ (۲۰۲۶-۱۲-۰۹)  
**دامنه هدف:** `ahanagrin.ir` (مخزن `hparsian/Ahanagrin.ir`)  
**پشته فناوری:** Next.js `15.1.6` (App Router، `output: "standalone"`), React `19.0.0`, TypeScript `5.7.3`, Prisma `6.3.1` (PostgreSQL), Tailwind CSS `3.4.17`, Vitest `2.1.8`, Playwright `1.65.1`

---

## ۱. محیط اجرا و ابزارهای محلی

| مورد | مقدار مشاهده‌شده در محیط |
|---|---|
| سیستم‌عامل | Linux |
| نسخه Node.js | `v22.23.5` |
| نسخه npm | `10.9.9` |
| Lockfile | `package-lock.json` در مخزن موجود نیست (در CI نیز بدون قفل قطعی اجرا می‌شود) |
| متغیرهای محیطی محلی | `DATABASE_URL` تنظیم نشده است (حالت توسعه بدون پایگاه‌داده متصل) |
| پایگاه‌داده محلی | PostgreSQL در محیط محلی در دسترس نیست |

---

## ۲. وضعیت Git، شاخه‌ها و Workflowهای CI/CD (موارد مسدودشده / Blockers)

این محیط کپی واردشدهٔ کد (imported workspace) بدون پوشهٔ `.git` است؛ بنابراین موارد زیر مستقیماً قابل مشاهده یا اجرا نیستند و به‌عنوان **Blocker** ثبت می‌شوند:

- **Blocker-GIT-01 (وضعیت مخزن و تاریخچه Commit):** پوشهٔ `.git` در مسیر کاری وجود ندارد؛ امکان بررسی `git status`، شاخه‌های `main` و `staging`، آخرین Commitها، Tagها و ایجاد شاخهٔ `maintenance/repository-cleanup` از طریق این کانتینر وجود ندارد.
- **Blocker-VPS-01 (سرور عملیاتی و سرویس‌ها):** دسترسی SSH/SCP به VPS، سرویس `ahanagrin.service`، تنظیمات زندهٔ Nginx، دیسک آپلودها (`/var/lib/ahanagrin/uploads`) و پایگاه‌دادهٔ PostgreSQL تولید وجود ندارد (طبق محدودیت‌های مأموریت نیز دستکاری سرور مجاز نیست).
- **Blocker-PG-01 (تست یکپارچگی با PostgreSQL واقعی و Playwright E2E):** به‌دلیل نبود سرویس PostgreSQL زنده در محیط ایزوله، تست‌های end-to-end مبتنی بر دیتابیس واقعی و اجرای `prisma migrate status` روی دیتابیس واقعی قابل انجام نیست.

### فهرست Workflowهای موجود در `.github/workflows/`
- `build-release.yml` — ساخت بستهٔ انتشار لینوکس (`standalone`) و بارگذاری Artifact
- `build-linux.yml` — بررسی ساخت مستقل لینوکس (پیکربندی Node `24` و ساختار ناسازگار با `build-release.yml`)
- `deploy-staging.yml` — استقرار خودکار روی محیط `staging.ahanagrin.ir` و اجرای `scripts/smoke.mjs`
- `deploy-vps.yml` — استقرار روی سرور اصلی با بررسی staging gate و سلامت `/api/health`
- `daily-price-bot.yml` — فراخوانی زمان‌بندی‌شدهٔ ربات قیمت روز
- `e2e.yml` — اجرای تست‌های Playwright روی PostgreSQL در CI (با Node `22`)

---

## ۳. وضعیت پایهٔ کد، تست و ساخت (پیش از تغییرات اصلاحی)

| بررسی | نتیجه پایه | یادداشت |
|---|---|---|
| تعداد فایل‌های غیرتولیدی اولیه | ۲۵۱ فایل (`15,390,682` بایت) | شامل ۶ تصویر تکراری/بی‌استفاده در `src/assets/images/` و ۴ فایل AI Studio در `public/assets/aistudio/` |
| `npm run typecheck` | Pass | خطای تایپ ندارد |
| `npm run lint` | **ناقص (جعلی)** | به `tsc --noEmit` متصل بود و هیچ بررسی ESLint واقعی انجام نمی‌داد |
| `npm test` (Vitest) | Pass (۱۴ فایل، ۱۵۲ تست) | تماماً روی ماک یا توابع خالص بدون پوشش سناریوهای fail-closed، SSRF و ۳-منبع وزن‌دار |
| `npm run build` | Pass | هشدار امنیتی: `src/lib/db.ts` در production نیز هنگام خطای اتصال به `mock-prisma` سقوط می‌کرد |

---

## ۴. جمع‌بندی ریسک‌های اولیه شناسایی‌شده

1. **امنیت و پایداری دیتابیس در Production:** `src/lib/db.ts` و `src/app/api/health/route.ts` در نبود یا قطعی PostgreSQL به‌جای شکست امن (fail-closed و HTTP `503`) به حافظهٔ موقت `mock-prisma` با رمز پیش‌فرض سقوط می‌کردند و `/api/health` همچنان `200 OK` برمی‌گرداند.
2. **محدودیت نرخ (Rate Limit) Fail-Open و IP Spoofing:** در اکشن‌های احراز هویت، استعلام، جستجو و گزارش خطا هنگام خطای جدول `RateLimit` درخواست پذیرفته می‌شد و `getClientContext` به‌جای هدر قابل اعتماد پروکسی، چپ‌ترین مقدار `X-Forwarded-For` (قابل جعل توسط کلاینت) را می‌خواند.
3. **اکشن‌های پنل مدیریت و `NEXT_REDIRECT`:** چند اکشن در `src/app/actions/admin.ts` تابع `flash()` (که استثنای کنترل‌شدهٔ `NEXT_REDIRECT` را پرتاب می‌کند) درون بلوک `try/catch` صدا زده‌اند و خطای موفقیت به پیام خطا تبدیل می‌شود.
4. **ربات قیمت روز:** حداقل منبع روی `2` بود، میانگین ساده بدون وزن داشت، `ProductVariant` را هدف نمی‌گرفت، در برابر اختلاف ضخامت/ابعاد/کارخانه/واحد/مالیات محافظت کامل نداشت، در مسیر `fetchSourceHtml` حفاظت SSRF و محدودیت اندازه/تغییرمسیر نداشت، در Cron روش `GET` و `?token=` در URL مجاز بود، و با خطای شبکه یا اجرای دستی امکان خالی‌شدن صف `PENDING` یا فعال‌سازی ناخواستهٔ `pricesEnabled` وجود داشت.
5. **پاک‌سازی فایل‌ها و CI/CD:** فایل‌های تکراری بایت‌به‌بایت و تصاویر قدیمی پیش‌نمایش در مسیر عمومی باقی مانده بودند؛ همچنین اسکریپت `scripts/push-to-vps.sh` امکان استقرار مستقیم محلی به production بدون staging gate را فعال کرده بود.
