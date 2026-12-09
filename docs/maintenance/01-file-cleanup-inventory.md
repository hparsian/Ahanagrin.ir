# فهرست پاک‌سازی و ممیزی فایل‌ها (File Cleanup Inventory)

این فهرست بر اساس محاسبهٔ **SHA-256 محتوای واقعی فایل‌ها** و جستجوی کامل ارجاعات در `src/`، `prisma/`، `next.config.ts`، `deploy/`، `.github/` و `scripts/` تهیه شده است.

---

## ۱. فایل‌های تکراری یا بی‌استفادهٔ حذف‌شده

| مسیر فایل | حجم (بایت) | SHA-256 (۱۲ کاراکتر اول) | دلیل حذف / مرجع مقایسه | ارجاع در کد | ریسک |
|---|---|---|---|---|---|
| `src/assets/images/cat_galvanized_coated_1794991993368.jpg` | 796,479 | `cf0782d97b14` | تکراری دقیق با `public/images/cat-galvanized.jpg` | ۰ | صفر |
| `src/assets/images/cat_hollow_profiles_1794991993099.jpg` | 700,989 | `358cc5cd0f1a` | تکراری دقیق با `public/images/cat-hollow-profiles.jpg` | ۰ | صفر |
| `src/assets/images/cat_steel_sheets_1794991993741.jpg` | 740,106 | `4dbd6694740f` | تکراری دقیق با `public/images/cat-steel-sheets.jpg` | ۰ | صفر |
| `src/assets/images/cat_structural_rebar_beam_1794991994005.jpg` | 901,443 | `183f439fc95f` | تکراری دقیق با `public/images/cat-structural.jpg` | ۰ | صفر |
| `src/assets/images/hero_steel_sections_1794991992448.jpg` | 941,799 | `2407b87b4d70` | تکراری دقیق با `public/images/hero-steel.jpg` | ۰ | صفر |
| `src/assets/images/ahan_agrin_moodboard_1794992963815.jpg` | 573,428 | `—` | فایل طراحی مودبورد بدون مصرف Runtime | ۰ | صفر |
| `public/assets/aistudio/AGRIN_Construction_Brand_Icon_Set-2_07d2134c.png` | 1,623,649 | `—` | تصویر طراحی عرضه‌شده در مسیر عمومی بدون استفاده | ۰ | صفر |
| `public/assets/aistudio/AGRIN_Construction_Icon_Suite-1_80b7a666.png` | 1,448,254 | `—` | تصویر طراحی عرضه‌شده در مسیر عمومی بدون استفاده | ۰ | صفر |
| `public/assets/aistudio/Screenshot_20261123_225134_Chrome_ee841b15.jpg` | 318,258 | `—` | اسکرین‌شات پیش‌نمایش در مسیر عمومی | ۰ | صفر |
| `public/assets/aistudio/Screenshot_20261123_225919_Chrome_6bb77bdc.jpg` | 406,654 | `—` | اسکرین‌شات پیش‌نمایش در مسیر عمومی | ۰ | صفر |
| `public/icons/construction.png` | 21,584 | `—` | آیکون قدیمی بلااستفاده | ۰ | صفر |
| `public/icons/consulting.png` | 19,940 | `—` | آیکون قدیمی بلااستفاده | ۰ | صفر |
| `public/icons/partnership.png` | 19,593 | `—` | آیکون قدیمی بلااستفاده | ۰ | صفر |
| `public/icons/project.png` | 17,692 | `—` | آیکون قدیمی بلااستفاده | ۰ | صفر |
| `public/icons/steel-frame.png` | 22,731 | `—` | آیکون قدیمی بلااستفاده | ۰ | صفر |
| `test-results/.last-run.json` | 45 | `—` | خروجی تولیدشدهٔ Playwright (نباید وارد Git شود) | ۰ | صفر |

**مجموع فضای آزادشده:** `8,552,644` بایت (حدود `8.16 MB` فایل اضافه و عمومی).

---

## ۲. فایل‌های دارای هش یکسان اما نگهداری‌شده (عمدی)

| مسیر ۱ | مسیر ۲ | SHA-256 | دلیل نگهداری هر دو |
|---|---|---|---|
| `public/icons/icon-512x512.png` (77,460 B) | `src/app/icon.png` (77,460 B) | `2ed0ec6b42fb` | `public/icons/icon-512x512.png` در `src/app/manifest.ts` و `src/lib/audit-upgrades.test.ts` مصرف می‌شود؛ `src/app/icon.png` آیکون استاندارد App Router در `<head>` است. |

---

## ۳. سخت‌سازی `.gitignore`

موارد زیر به `.gitignore` افزوده شد تا فایل‌های تولیدشده و موقت هرگز وارد مخزن نشوند:
- `test-results/`
- `playwright-report/`
- `blob-report/`
- `playwright/.cache/`
- `coverage/`
- `*.tsbuildinfo`
- `.eslintcache`
- `tmp/` و `.tmp/`
