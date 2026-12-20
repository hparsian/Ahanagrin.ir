// Exact public category tables. Each row still has to pass identity, date and
// independent-source checks; a configured URL cannot publish a price on its own.
export const PRIORITY_PRICE_SOURCES = [
  { name: "آهن آنلاین — پروفیل", url: "https://ahanonline.com/product-category/پروفیل/" },
  { name: "پیوان — ورق سیاه ۲ میل", url: "https://pivan.co/product-category/sheet/st37-sheet/st37-size-2mm/" },
  { name: "پیوان — پروفیل ۴۰×۴۰", url: "https://pivan.co/product-category/profile/profile-size-40x40/" },
];

export const DEFAULT_PRICE_SOURCES = [
  ...PRIORITY_PRICE_SOURCES,
  // ورق سیاه (۲ صفحه در این گروه + آهن بازار/مرکزآهن پایین فهرست)
  { name: "آهن ملل — ورق سیاه", url: "https://ahanmelal.com/steel-sheet/steel-black-sheet-price" },
  { name: "آهن پرایس — ورق سیاه", url: "https://ahanprice.com/Price/ورق-سیاه" },
  // ورق روغنی
  { name: "آهن ملل — ورق روغنی", url: "https://ahanmelal.com/steel-sheet/steel-oil-sheet-price" },
  { name: "آهن پرایس — ورق روغنی", url: "https://ahanprice.com/Price/ورق-روغنی" },
  // ورق گالوانیزه
  { name: "آهن ملل — ورق گالوانیزه", url: "https://ahanmelal.com/steel-sheet/galvanized-sheet-price" },
  { name: "آهن پرایس — ورق گالوانیزه", url: "https://ahanprice.com/Price/ورق-گالوانیزه" },
  // ورق رنگی
  { name: "آهن ملل — ورق رنگی", url: "https://ahanmelal.com/steel-sheet/steel-color-coated-sheet-price" },
  { name: "آهن پرایس — ورق رنگی", url: "https://ahanprice.com/Price/ورق-رنگی" },
  // پروفیل و قوطی (مبلی هم دارد)
  { name: "آهن ملل — پروفیل", url: "https://ahanmelal.com/steel-profile-square-tube" },
  { name: "آهن پرایس — پروفیل", url: "https://ahanprice.com/Price/پروفیل" },
  { name: "آهن پرایس — پروفیل مبلی", url: "https://ahanprice.com/Price/پروفیل-مبلی" },
  // میلگرد
  { name: "آهن ملل — میلگرد", url: "https://ahanmelal.com/rebar/ribbed-rebar-price" },
  { name: "آهن پرایس — میلگرد", url: "https://ahanprice.com/Price/میلگرد-آجدار" },
  // تیرآهن و هاش
  { name: "آهن ملل — تیرآهن", url: "https://ahanmelal.com/beam/ipe-beam-price" },
  { name: "آهن پرایس — تیرآهن", url: "https://ahanprice.com/Price/تیرآهن" },
  { name: "آهن ملل — تیرآهن هاش", url: "https://ahanmelal.com/beam/h-beam-price" },
  { name: "آهن پرایس — تیرآهن هاش", url: "https://ahanprice.com/Price/هاش" },
  // نبشی و ناودانی
  { name: "آهن پرایس — نبشی", url: "https://ahanprice.com/Price/نبشی" },
  { name: "آهن پرایس — ناودانی", url: "https://ahanprice.com/Price/ناودانی-ایرانی" },
  // لوله فولادی
  { name: "آهن ملل — لوله", url: "https://ahanmelal.com/steel-pipe" },
  { name: "آهن پرایس — لوله مانیسمان", url: "https://ahanprice.com/Price/لوله-مانیسمان" },
  // دو دامنهٔ مستقل دیگر تا اجماع ۳ مرجع حتی با خرابی یک سایت کامل شود
  // (صفحه‌ها با آزمون واقعی بررسی شده‌اند و ردیف قیمت کیلویی/شاخه‌ای برمی‌گردانند)
  { name: "آهن بازار — ورق", url: "https://ahanbazar.com/product-category/sheet/" },
  { name: "آهن بازار — پروفیل", url: "https://ahanbazar.com/product-category/profile/" },
  { name: "آهن بازار — میلگرد", url: "https://ahanbazar.com/product-category/rebar/" },
  { name: "آهن بازار — تیرآهن", url: "https://ahanbazar.com/product-category/beam-hash/beam/" },
  { name: "آهن بازار — نبشی و ناودانی", url: "https://ahanbazar.com/product-category/angle/" },
  { name: "آهن بازار — لوله", url: "https://ahanbazar.com/product-category/pipe/" },
  { name: "مرکزآهن — ورق", url: "https://www.markazeahan.com/product-category/ورق/" },
  { name: "مرکزآهن — پروفیل و قوطی", url: "https://www.markazeahan.com/product-category/قوطی-پروفیل/" },
  { name: "مرکزآهن — نبشی", url: "https://www.markazeahan.com/product-category/نبشی/" },
  // آهن صد: جدول‌های روزانه و تاریخ‌دار قوطی و پروفیل به تفکیک ضخامت (قیمت بازار از میانگین کارخانه‌ها)
  { name: "آهن صد — پروفیل ضخامت ۲", url: "https://ahan100.com/price/profile-2/" },
  { name: "آهن صد — پروفیل ضخامت ۲٫۲", url: "https://ahan100.com/price/profile-22/" },
  { name: "آهن صد — پروفیل ضخامت ۲٫۵", url: "https://ahan100.com/price/profile-25/" },
  { name: "آهن صد — پروفیل ضخامت ۳", url: "https://ahan100.com/price/profile-3/" },
  // آهن صد: جدول‌های تاریخ‌دار به تفکیک کارخانه برای میلگرد و تیرآهن
  { name: "آهن صد — میلگرد ذوب آهن", url: "https://ahan100.com/price/zob-ahan-esfahan-rebar/" },
  { name: "آهن صد — میلگرد آریان فولاد", url: "https://ahan100.com/price/arian-steel-rebar/" },
  { name: "آهن صد — تیرآهن IPE ذوب آهن", url: "https://ahan100.com/price/zob-ahan-ipe-beam/" },
  { name: "آهن صد — تیرآهن IPE فایکو", url: "https://ahan100.com/price/faico-branch-ipe-beam/" },
];

/** نشانی‌های قدیمی/خراب که دیگر دادهٔ سالم برنمی‌گردانند و در اجرای خودکار غیرفعال می‌شوند */
export const DEPRECATED_DEFAULT_SOURCE_URLS = [
  "https://www.ahanassa.com/product-category/sheet/",
  "https://sabaprofile.com/",
  "https://ahanmelal.com",
  "https://ahanmelal.com/steel-sheet",
  "https://ahanonline.com/product-category/تیرآهن/",
  "https://asroon.com/products/black-sheet/",
  // Old broad endpoints previously failed from the VPS. Preserve their records
  // and observations; the exact alternatives above are separate source rows.
  "https://ahanonline.com/product-category/انواع-ورق/ورق-سیاه/",
  "https://ahanonline.com/product-category/انواع-ورق/ورق-روغنی/",
  "https://ahanonline.com/product-category/انواع-ورق/ورق-گالوانیزه/",
  "https://ahanonline.com/product-category/انواع-ورق/ورق-رنگی/",
  "https://ahanonline.com/product-category/انواع-پروفیل/پروفیل/",
  "https://ahanonline.com/product-category/انواع-پروفیل/پروفیل-مبلی/",
  "https://ahanonline.com/product-category/میلگرد/قیمت-میلگرد/",
  "https://ahanonline.com/product-category/تیرآهن-و-هاش/تیرآهن/",
  "https://ahanonline.com/product-category/تیرآهن-و-هاش/هاش/",
  "https://ahanonline.com/product-category/نبشی-و-ناودانی/نبشی/",
  "https://ahanonline.com/product-category/نبشی-و-ناودانی/ناودانی/",
  "https://ahanonline.com/product-category/انواع-لوله/لوله-درز-مستقیم/",
  "https://ahanonline.com/product-category/انواع-لوله/لوله-مانسمان/",
  "https://pivan.co/product-category/sheet/st37-sheet",
  "https://pivan.co/product-category/sheet/oil-sheet",
  "https://pivan.co/product-category/sheet/galvanize-sheet",
  "https://pivan.co/product-category/sheet/color-sheet",
  "https://pivan.co/product-category/profile",
  "https://pivan.co/product-category/rebar",
  "https://pivan.co/product-category/beam-h/iron-girder",
  "https://pivan.co/product-category/beam-h/h",
  "https://pivan.co/product-category/angel",
  "https://pivan.co/product-category/uchannel",
  "https://pivan.co/product-category/pipe",
];

