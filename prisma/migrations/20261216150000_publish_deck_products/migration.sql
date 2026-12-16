-- افزودن دو محصول «ورق عرشه فولادی» و «گل‌میخ عرشه فولادی» به گروه‌های موجود در سایت زنده
-- به‌همراه گالری تصاویر، مشخصات فنی هم‌خوان با فیلدهای همان گروه و متن‌های بازبینی‌شده.
-- این اسکریپت فقط وقتی گروه مقصد وجود داشته باشد ردیف می‌سازد و دوباره‌اجرا بی‌اثر است.
-- هیچ تنوع، SKU، قیمت یا ادعای موجودی ساخته نمی‌شود.

-- عنوان و توضیح متای گروه ورق عرشه باید با محصول همنام تداخل نداشته باشد.
UPDATE "Category"
SET
  "seoTitle" = 'ورق عرشه فولادی گالوانیزه | مشخصات و استعلام قیمت',
  "seoDescription" = 'گروه ورق عرشه فولادی گالوانیزه برای سقف کامپوزیت؛ بررسی ضخامت، ارتفاع گام، عرض مفید، استانداردهای ANSI/SDI SD-2022 و EN 10346 و استعلام قیمت.',
  "updatedAt" = NOW()
WHERE "slug" = 'ورق-عرشه-فولادی';

INSERT INTO "Product" (
  "id", "slug", "name", "categoryId", "description", "application", "standard", "dimensions",
  "unitOfSale", "availability", "priceMode", "specs", "seoTitle", "seoDescription",
  "tags", "featured", "isActive", "sortOrder", "createdAt", "updatedAt"
)
SELECT
  'cmdeckfoladi0001',
  'ورق-عرشه-فولادی',
  'ورق عرشه فولادی گالوانیزه (سقف کامپوزیت)',
  c."id",
  'ورق عرشه فولادی (Steel Deck) ورق فولادی سردشکل‌دهی‌شده‌ای است که در سقف‌های مرکب فولاد و بتن می‌تواند به‌عنوان قالب ماندگار و، در صورت طراحی و احراز شرایط، به‌عنوان آرماتور کششی مثبت عمل کند. هندسه پروفیل، ضخامت، دهانه، بارهای اجرایی و نهایی و جزئیات اتصال باید در محاسبات مهندس سازه کنترل شوند.

**استانداردهای مرجع را باید از هم تفکیک کرد:** ANSI/SDI SD-2022 به‌همراه Supplement 1 مرجع طراحی عرشه‌های فولادی برای کاربردهای سقف و کف است؛ این استاندارد به‌تنهایی گواهی انطباق یک ورق یا پروفیل تجاری خاص نیست. برای ورق گالوانیزه پایه، EN 10346:2026 شرایط تحویل ورق‌های فولادی پوشش‌دار پیوسته به روش غوطه‌وری گرم را مشخص می‌کند و ASTM A653/A653M-25a نیز مشخصات ورق فولادی پوشش‌دار روی یا آلیاژ روی-آهن به روش گرم را پوشش می‌دهد. این دو مرجع به ورق پایه و پوشش مربوط‌اند، نه به‌تنهایی به ظرفیت سازه‌ای پروفیل عرشه.

در استعلام و خرید ورق عرشه فولادی، ضخامت اسمی و ضخامت ورق پایه، گرید فولاد، جرم پوشش روی، عرض خام و عرض مفید، ارتفاع و گام پروفیل، طول برش، وزن واحد سطح و مدارک کنترل کیفیت را در برگه فنی همان سازنده بررسی کنید. مقادیر هندسی و وزن میان خطوط فرمینگ متفاوت‌اند؛ بنابراین عدد ثابتی را نمی‌توان بدون نقشه مقطع و برگه سازنده به همه ورق‌های عرشه تعمیم داد.

ورق عرشه فولادی در کنار [گل‌میخ عرشه فولادی و برش‌گیر](/products/گل-میخ-عرشه-فولادی)، آرماتور و بتن در سیستم سقف مرکب به کار می‌رود. برای استعلام قیمت، نقشه یا مشخصات مقطع، ضخامت درخواستی، متراژ، طول شیت و محل پروژه را ارسال کنید. استاندارد یا گرید اعلامی در پیش‌فاکتور باید با گواهی ورق پایه و مشخصات سازنده تطبیق داده شود.

مراجع: [ANSI/SDI SD-2022 + Supplement 1](https://sdi.org/publications/publications/sdi-standards/ansi-sdi-sd-2022-standard-for-steel-deck-w-s1/) · [EN 10346:2026](https://knowledge.bsigroup.com/products/continuously-hot-dip-coated-steel-flat-products-for-cold-forming-technical-delivery-conditions-1) · [ASTM A653/A653M-25a](https://store.astm.org/a0653_a0653m-25a.html)',
  '- اجرای سقف کامپوزیت اسکلت‌های فلزی و بتنی
- ساختمان‌های بلندمرتبه، برج‌های اداری و تجاری
- پارکینگ‌های طبقاتی و نیم‌طبقه‌های صنعتی
- سوله‌های چندطبقه و پروژه‌های نیازمند اجرای سریع سقف',
  'ANSI/SDI SD-2022 به‌همراه Supplement 1 (مرجع طراحی عرشه سقف و کف)؛ EN 10346:2026 یا ASTM A653/A653M-25a (ورق پایه، طبق سفارش)',
  'ابعاد، ضخامت، ارتفاع و گام پروفیل و عرض مفید طبق سفارش و نقشه فرمینگ',
  'متر مربع',
  'UNKNOWN',
  'QUOTE',
  '{}'::jsonb,
  'ورق عرشه فولادی | استاندارد، مشخصات و قیمت',
  'استاندارد ورق عرشه فولادی و سقف کامپوزیت؛ بررسی ANSI/SDI SD-2022، ورق گالوانیزه EN 10346 یا ASTM A653 و استعلام مشخصات و قیمت.',
  ARRAY['ورق عرشه فولادی', 'سقف عرشه فولادی', 'قیمت ورق عرشه فولادی', 'ورق گالوانیزه عرشه', 'دال کامپوزیت فولادی', 'ورق ذوزنقه عرشه']::text[],
  false,
  true,
  0,
  NOW(),
  NOW()
FROM "Category" c
WHERE c."slug" = 'ورق-عرشه-فولادی'
ON CONFLICT ("slug") DO UPDATE SET
  "categoryId" = EXCLUDED."categoryId",
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description",
  "application" = EXCLUDED."application",
  "standard" = EXCLUDED."standard",
  "dimensions" = EXCLUDED."dimensions",
  "unitOfSale" = EXCLUDED."unitOfSale",
  "availability" = EXCLUDED."availability",
  "priceMode" = EXCLUDED."priceMode",
  "seoTitle" = EXCLUDED."seoTitle",
  "seoDescription" = EXCLUDED."seoDescription",
  "tags" = EXCLUDED."tags",
  "isActive" = true,
  "updatedAt" = NOW();

INSERT INTO "Product" (
  "id", "slug", "name", "categoryId", "description", "application", "standard", "dimensions",
  "unitOfSale", "availability", "priceMode", "specs", "seoTitle", "seoDescription",
  "tags", "featured", "isActive", "sortOrder", "createdAt", "updatedAt"
)
SELECT
  'cmstudfoladi0001',
  'گل-میخ-عرشه-فولادی',
  'گل میخ عرشه فولادی (برش‌گیر با فرول سرامیکی)',
  c."id",
  'گل‌میخ جوشی (Weld Stud) یا برش‌گیر، اتصال‌دهنده‌ای است که در سیستم‌های مرکب برای انتقال نیروی برشی بین عضو فولادی و بتن به کار می‌رود. در سقف عرشه فولادی، گل‌میخ معمولاً با فرایند جوش قوسی استادولدینگ نصب می‌شود؛ انتخاب قطر، طول، جنس، خواص مکانیکی، تعداد و آرایش آن باید بر اساس طراحی سازه و جزئیات اجرایی پروژه انجام شود.

**مرجع محصول:** ISO 13918:2017 با عنوان «گل‌میخ‌ها و فرول‌های سرامیکی برای جوش قوسی استاد» الزامات گل‌میخ‌ها و فرول‌های سرامیکی، از جمله ابعاد، مواد و خواص مکانیکی را مشخص می‌کند. طبق صفحه رسمی ISO، این نسخه در بازبینی ۲۰۲۵ تأیید شده و همچنان نسخه جاری اعلام شده است. انطباق یک محموله با این استاندارد فقط با مشخصات سازنده، گواهی بازرسی یا مدارک آزمون قابل احراز است؛ درج نام استاندارد در صفحه فروش به معنی گواهی محصول نیست.

**مرجع فرایند جوشکاری:** AWS D1.1/D1.1M:2025-AMD1 کد جوشکاری سازه‌های فولادی است و الزامات ساخت، صلاحیت روش و جوشکار و بازرسی جوش را در پروژه‌های مشمول پوشش می‌دهد. این کد را نباید به‌جای استاندارد ساخت و مشخصات خود گل‌میخ معرفی کرد؛ کاربرد آن تابع اسناد قرارداد و مشخصات فنی پروژه است.

برای انتخاب و خرید گل‌میخ عرشه فولادی، قطر و طول، شکل سر، جنس و خواص مکانیکی، نوع و سازگاری فرول سرامیکی، روش جوشکاری و مدارک آزمون را کنترل کنید. سایزهای قابل سفارش و وجود فرول همراه باید برای هر محموله از تأمین‌کننده استعلام شود و هیچ سایز یا وزن ثابتی بدون برگه فنی سازنده به همه محصولات تعمیم داده نمی‌شود.

گل‌میخ یکی از اجزای سیستم [سقف عرشه فولادی](/products/ورق-عرشه-فولادی) است. برای استعلام قیمت، قطر و طول موردنیاز، تعداد، نیاز به فرول سرامیکی، شهر مقصد و مشخصات دستگاه جوش را اعلام کنید.

مراجع: [ISO 13918:2017](https://www.iso.org/standard/67251.html) · [AWS D1.1/D1.1M:2025-AMD1](https://www.aws.org/standards-and-publications/codes-and-standards/d1-1/)',
  '- اتصال برشی دال بتنی به بال تیرآهن در سقف عرشه فولادی
- پل‌های مرکب فولادی و سازه‌های سنگین صنعتی
- جلوگیری از لغزش طولی و جداشدگی بتن از پروفیل بال
- جوشکاری قوسی سریع با تفنگ و رکتیفایر استاد ولدینگ',
  'ISO 13918:2017 (مشخصات گل‌میخ و فرول)؛ AWS D1.1/D1.1M:2025-AMD1 (کد جوشکاری سازه فولادی، حسب پروژه)',
  'قطر، طول، نوع سر و فرول طبق سفارش و برگه فنی سازنده',
  'عدد',
  'UNKNOWN',
  'QUOTE',
  '{}'::jsonb,
  'استاندارد گل‌میخ عرشه فولادی | مشخصات و قیمت',
  'استاندارد گل‌میخ عرشه فولادی ISO 13918:2017 و کد جوشکاری AWS D1.1:2025؛ بررسی ابعاد، فرول سرامیکی، مدارک فنی و استعلام قیمت.',
  ARRAY['گل میخ عرشه فولادی', 'قیمت گل میخ', 'برش‌گیر عرشه فولادی', 'فرول سرامیکی گل میخ', 'استاد ولدینگ']::text[],
  false,
  true,
  0,
  NOW(),
  NOW()
FROM "Category" c
WHERE c."slug" = 'گل-میخ-و-برش-گیر'
ON CONFLICT ("slug") DO UPDATE SET
  "categoryId" = EXCLUDED."categoryId",
  "name" = EXCLUDED."name",
  "description" = EXCLUDED."description",
  "application" = EXCLUDED."application",
  "standard" = EXCLUDED."standard",
  "dimensions" = EXCLUDED."dimensions",
  "unitOfSale" = EXCLUDED."unitOfSale",
  "availability" = EXCLUDED."availability",
  "priceMode" = EXCLUDED."priceMode",
  "seoTitle" = EXCLUDED."seoTitle",
  "seoDescription" = EXCLUDED."seoDescription",
  "tags" = EXCLUDED."tags",
  "isActive" = true,
  "updatedAt" = NOW();

-- پر کردن مشخصات فنی محصول از روی فیلدهای همان گروه در دیتابیس (فقط اگر خالی باشد)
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
  AND (p."specs" IS NULL OR p."specs" = '{}'::jsonb)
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
      WHEN 'استاندارد تولید' THEN 'ISO 13918:2017؛ انطباق نیازمند مدارک سازنده'
      WHEN 'روش جوش' THEN 'جوش قوسی استادولدینگ؛ مطابق WPS پروژه'
    END
  ) AS specs
  FROM "SpecificationField" sf
  JOIN "Category" c ON c."id" = sf."categoryId"
  WHERE c."slug" = 'گل-میخ-و-برش-گیر'
    AND sf."label" IN ('قطر گل‌میخ', 'طول گل‌میخ', 'جنس', 'استاندارد تولید', 'روش جوش')
) sub
WHERE p."slug" = 'گل-میخ-عرشه-فولادی'
  AND (p."specs" IS NULL OR p."specs" = '{}'::jsonb)
  AND sub.specs IS NOT NULL;

-- گالری تصاویر محصولات
INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder", "createdAt")
SELECT 'cmimgdeck0001', p."id", '/images/prod-deck-roof.jpg', 'اجرای سقف عرشه فولادی با گل‌میخ‌های جوش‌شده روی ورق گالوانیزه در پروژهٔ ساختمانی', 1, NOW()
FROM "Product" p
WHERE p."slug" = 'ورق-عرشه-فولادی'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."id" AND pi."url" = '/images/prod-deck-roof.jpg')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder", "createdAt")
SELECT 'cmimgdeck0002', p."id", '/images/prod-deck-pour.jpg', 'بتن‌ریزی روی ورق عرشه فولادی همراه با گل‌میخ و آرماتور در سقف کامپوزیت', 2, NOW()
FROM "Product" p
WHERE p."slug" = 'ورق-عرشه-فولادی'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."id" AND pi."url" = '/images/prod-deck-pour.jpg')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder", "createdAt")
SELECT 'cmimgstud0001', p."id", '/images/prod-stud-ferrule.jpg', 'گل‌میخ برش‌گیر فولادی در کنار فرول سرامیکی و سر جوش‌شدهٔ گل‌میخ', 1, NOW()
FROM "Product" p
WHERE p."slug" = 'گل-میخ-عرشه-فولادی'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."id" AND pi."url" = '/images/prod-stud-ferrule.jpg')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder", "createdAt")
SELECT 'cmimgstud0002', p."id", '/images/prod-stud-row.jpg', 'ردیف گل‌میخ‌های جوش‌شده روی ورق عرشه فولادی در سقف کامپوزیت', 2, NOW()
FROM "Product" p
WHERE p."slug" = 'گل-میخ-عرشه-فولادی'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."id" AND pi."url" = '/images/prod-stud-row.jpg')
ON CONFLICT ("id") DO NOTHING;

INSERT INTO "ProductImage" ("id", "productId", "url", "alt", "sortOrder", "createdAt")
SELECT 'cmimgstud0003', p."id", '/images/prod-stud-welding.jpg', 'جوشکاری گل‌میخ عرشه فولادی با دستگاه جوش قوس الکتریکی روی سقف', 3, NOW()
FROM "Product" p
WHERE p."slug" = 'گل-میخ-عرشه-فولادی'
  AND NOT EXISTS (SELECT 1 FROM "ProductImage" pi WHERE pi."productId" = p."id" AND pi."url" = '/images/prod-stud-welding.jpg')
ON CONFLICT ("id") DO NOTHING;
