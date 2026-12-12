/**
 * نگاشت گروه‌ها، مقالات، صفحات فرود و صفحات عمومی به عکاسی صنعتی واقعی و اختصاصی
 * (همهٔ فایل‌ها در مسیر public/images/ با نسبت ۱۶:۹ و بدون ارجاع خارجی ذخیره شده‌اند)
 */

export type MediaDescriptor = {
  src: string;
  alt: string;
  caption?: string;
};

const MEDIA_BY_ICON_KEY: Record<string, { src: string; alt: string }> = {
  profile: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "پروفیل صنعتی و ساختمانی فولادی در انبار آهن آگرین",
  },
  hollow: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "قوطی پروفیل مربع و مستطیل فولادی با برش دقیق و درز جوش ERW",
  },
  pipe: {
    src: "/images/steel-pipes.jpg",
    alt: "لوله فولادی درزدار و بدون درز مانیسمان در قفسه‌های انبار آهن آگرین",
  },
  sheet: {
    src: "/images/cat-steel-sheets.jpg",
    alt: "ورق سیاه نورد گرم ST37 و ST52 و ورق‌های فولادی صنعتی",
  },
  "sheet-oiled": {
    src: "/images/cat-steel-sheets.jpg",
    alt: "ورق روغنی نورد سرد با سطح صیقلی یکنواخت برای پرس‌کاری و پروفیل مبلی",
  },
  galvanized: {
    src: "/images/cat-galvanized.jpg",
    alt: "رول و ورق گالوانیزه روی‌اندود مقاوم در برابر خوردگی",
  },
  "color-sheet": {
    src: "/images/roofing-color-sheets.jpg",
    alt: "ورق رنگی گالوانیزه و شیروانی سینوسی و ذوزنقه در انبار آهن آگرین",
  },
  flashing: {
    src: "/images/roofing-color-sheets.jpg",
    alt: "کویل و ورق گالوانیزه و رنگی برای تولید ورق فلاشینگ نما و شیروانی",
  },
  ibeam: {
    src: "/images/cat-structural.jpg",
    alt: "تیرآهن ساختمانی و بال‌پهن IPE و IPB در انبار مقاطع سازه‌ای",
  },
  rebar: {
    src: "/images/rebar-bundles.jpg",
    alt: "بندیل میلگرد آجدار و ساده ساختمانی گرید A2 و A3 در انبار آهن آگرین",
  },
  "angle-channel": {
    src: "/images/cat-structural.jpg",
    alt: "نبشی و ناودانی فولادی سازه‌ای فابریک و پرسی",
  },
  "stainless-sheet": {
    src: "/images/stainless-steel.jpg",
    alt: "ورق استیل نگیر ۳۰۴ و ۳۱۶ و ورق استیل بگیر ۴۳۰ با پرداخت خش‌دار و صنعتی",
  },
  "stainless-profile": {
    src: "/images/stainless-steel.jpg",
    alt: "پروفیل و قوطی استیل ۳۰۴، ۲۰۱ و ۳۱۶ ضدزنگ در بسته‌بندی پالت انبار",
  },
};

export function getCategoryImage(iconKey?: string | null): { src: string; alt: string } {
  if (iconKey && MEDIA_BY_ICON_KEY[iconKey]) {
    return MEDIA_BY_ICON_KEY[iconKey];
  }
  return MEDIA_BY_ICON_KEY.profile;
}

const ARTICLE_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "راهنمای-انتخاب-ضخامت-قوطی-پروفیل": {
    src: "/images/steel-caliper-inspection.jpg",
    alt: "اندازه‌گیری ضخامت دیواره قوطی پروفیل فولادی با کولیس دقیق مهندسی پیش از خرید",
    caption: "کنترل ضخامت واقعی دیوارهٔ قوطی پروفیل با کولیس دقیق برای تطابق با وزن جدول",
  },
  "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه": {
    src: "/images/cat-steel-sheets.jpg",
    alt: "مقایسه ورق سیاه نورد گرم، ورق روغنی سردنورد و ورق گالوانیزه در انبار فولاد",
    caption: "شیت‌ها و کویل‌های ورق فولادی نورد گرم و سرد آمادهٔ برش و ارسال در انبار",
  },
  "محاسبه-وزن-پروفیل-و-ورق": {
    src: "/images/steel-caliper-inspection.jpg",
    alt: "اندازه‌گیری ابعاد مقطع قوطی و ورق فولادی برای محاسبهٔ وزن نظری دقیق",
    caption: "اندازه‌گیری دقیق ابعاد و ضخامت مقطع به‌عنوان مبنای محاسبهٔ وزن نظری فولاد",
  },
  "استانداردهای-فولاد-که-باید-بشناسید": {
    src: "/images/hero-steel.jpg",
    alt: "مقاطع فولادی استاندارد ST37، ST52 و پروفیل‌های صنعتی و سازه‌ای در انبار آهن آگرین",
    caption: "انبار مقاطع فولادی تولیدشده مطابق استانداردهای DIN، EN و ASTM",
  },
  "پروفیل-چیست-انواع-و-کاربرد": {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "انواع پروفیل بسته قوطی مربع و مستطیل ساختمانی و صنعتی در بندیل",
    caption: "بندیل‌های پروفیل توخالی مربع و مستطیل در ابعاد و ضخامت‌های صنعتی و ساختمانی",
  },
  "پروفیل-سبک-و-درب-و-پنجره": {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "پروفیل سبک ورق روغنی و مقاطع قوطی کلافی درب و پنجره در شاخه ۶ متری",
    caption: "شاخه‌های ۶ متری قوطی و پروفیل سبک و درودگری دسته‌بندی‌شده در انبار",
  },
  "تفاوت-استیل-201-304-و-316": {
    src: "/images/stainless-steel.jpg",
    alt: "ورق و قوطی پروفیل استنلس استیل نگیر ۳۰۴، ۳۱۶ و ۲۰۱ روی پالت انبار",
    caption: "ورق‌ها و قوطی‌های استنلس استیل خش‌دار و صنعتی در آلیاژهای ۳۰۴، ۲۰۱ و ۳۱۶",
  },
  "راهنمای-انتخاب-تیرآهن-و-میلگرد": {
    src: "/images/rebar-bundles.jpg",
    alt: "بندیل میلگرد آجدار ساختمانی A2 و A3 و مقاطع سازه‌ای فولادی در انبار سرپوشیده",
    caption: "دپوی بندیل‌های میلگرد آجدار سازه‌ای بر اساس سایز، گرید و استاندارد تولید",
  },
  "تفاوت-لوله-درزدار-و-مانیسمان-و-نبشی": {
    src: "/images/steel-pipes.jpg",
    alt: "لوله فولادی درزدار و لوله بدون درز مانیسمان رده ۲۰ تا ۸۰ در قفسه‌های انبار",
    caption: "لوله‌های فولادی جوشی درزدار و بدون درز مانیسمان برای خطوط سیالات و سازه",
  },
  "راهنمای-خرید-ورق-شیروانی-و-فلاشینگ": {
    src: "/images/roofing-color-sheets.jpg",
    alt: "ورق شیروانی رنگی ذوزنقه و سینوسی و رول‌های گالوانیزه فلاشینگ نما",
    caption: "ورق‌های شیروانی فرمینگ‌شده و کویل‌های رنگی و گالوانیزه ویژهٔ سقف سوله و فلاشینگ",
  },
  "تفاوت-وزن-جدول-اشتال-و-باسکول": {
    src: "/images/warehouse-loading.jpg",
    alt: "بارگیری و توزین باسکولی بندیل مقاطع فولادی با جرثقیل سقفی در انبار آهن آگرین",
    caption: "عملیات بارگیری بندیل مقاطع فولادی روی تریلی جهت توزین باسکولی و ارسال",
  },
  "تشخیص-اصالت-استاندارد-و-برگ-آنالیز-فولاد": {
    src: "/images/cat-structural.jpg",
    alt: "تیرآهن بال‌پهن و مقاطع فولادی سازه‌ای استاندارد آمادهٔ کنترل کیفی و ارسال",
    caption: "مقاطع سازه‌ای استاندارد در انبار همراه با پلاک شناسایی بندیل و مشخصات ذوب",
  },
};

export function getArticleMedia(article: {
  slug: string;
  title: string;
  cluster?: string | null;
  coverImageUrl?: string | null;
  coverAlt?: string | null;
}): MediaDescriptor {
  if (article.coverImageUrl) {
    const preset = ARTICLE_MEDIA_BY_SLUG[article.slug];
    return {
      src: article.coverImageUrl,
      alt: article.coverAlt?.trim() || preset?.alt || article.title,
      caption: preset?.caption || article.title,
    };
  }
  const preset = ARTICLE_MEDIA_BY_SLUG[article.slug];
  if (preset) return preset;

  const cluster = article.cluster ?? "";
  if (cluster.includes("ورق")) {
    return {
      src: "/images/cat-steel-sheets.jpg",
      alt: `${article.title} — راهنمای تخصصی ورق فولادی آهن آگرین`,
      caption: article.title,
    };
  }
  if (cluster.includes("محاسبات")) {
    return {
      src: "/images/steel-caliper-inspection.jpg",
      alt: `${article.title} — کنترل ابعاد و محاسبهٔ وزن مقاطع فولادی`,
      caption: article.title,
    };
  }
  if (cluster.includes("سازه‌ای")) {
    return {
      src: "/images/cat-structural.jpg",
      alt: `${article.title} — راهنمای انتخاب تیرآهن، میلگرد، نبشی و لوله`,
      caption: article.title,
    };
  }
  if (cluster.includes("استاندارد")) {
    return {
      src: "/images/hero-steel.jpg",
      alt: `${article.title} — استانداردهای مهندسی فولاد و آهن‌آلات`,
      caption: article.title,
    };
  }
  return {
    src: "/images/cat-hollow-profiles.jpg",
    alt: `${article.title} — دانشنامه فنی آهن آگرین`,
    caption: article.title,
  };
}

export function getLandingMedia(landing: {
  slug: string;
  title: string;
  cluster?: string | null;
  relatedCategorySlugs?: string[];
}): MediaDescriptor {
  const s = landing.slug;
  if (s.includes("استیل")) {
    return {
      src: "/images/stainless-steel.jpg",
      alt: `${landing.title} — ورق و پروفیل استیل در انبار آهن آگرین`,
      caption: `تصویر صنعتی مقاطع استنلس استیل مرتبط با راهنمای ${landing.title}`,
    };
  }
  if (s.includes("رنگی") || s.includes("فلاشینگ") || s.includes("شیروانی")) {
    return {
      src: "/images/roofing-color-sheets.jpg",
      alt: `${landing.title} — ورق رنگی، شیروانی و فلاشینگ در انبار آهن آگرین`,
      caption: "ورق‌های گالوانیزه، رنگی و فرم‌دار شیروانی و فلاشینگ در انبار",
    };
  }
  if (s.includes("گالوانیزه")) {
    return {
      src: "/images/cat-galvanized.jpg",
      alt: `${landing.title} — رول و ورق و پروفیل گالوانیزه مقاوم در برابر خوردگی`,
      caption: "رول‌ها و مقاطع گالوانیزه روی‌اندود با پوشش استاندارد در انبار",
    };
  }
  if (s.includes("میلگرد")) {
    return {
      src: "/images/rebar-bundles.jpg",
      alt: `${landing.title} — بندیل میلگرد آجدار ساختمانی در انبار آهن آگرین`,
      caption: "بندیل‌های میلگرد آجدار دسته‌بندی‌شده بر اساس سایز و گرید کارخانه",
    };
  }
  if (s.includes("لوله")) {
    return {
      src: "/images/steel-pipes.jpg",
      alt: `${landing.title} — لوله فولادی درزدار و بدون درز مانیسمان`,
      caption: "دپوی لوله‌های فولادی درزدار و بدون درز مانیسمان در قفسه‌های انبار",
    };
  }
  if (s.includes("تیرآهن") || s.includes("نبشی") || s.includes("ناودانی")) {
    return {
      src: "/images/cat-structural.jpg",
      alt: `${landing.title} — تیرآهن، نبشی و ناودانی سازه‌ای در انبار آهن آگرین`,
      caption: "مقاطع سازه‌ای تیرآهن IPE/IPB، نبشی و ناودانی در انبار",
    };
  }
  if (s.includes("وزن") || s.includes("محاسبه") || s.includes("جدول")) {
    return {
      src: "/images/steel-caliper-inspection.jpg",
      alt: `${landing.title} — اندازه‌گیری دقیق ابعاد و ضخامت با کولیس مهندسی`,
      caption: "کنترل ابعاد و ضخامت واقعی مقاطع فولادی برای برآورد دقیق وزن و قیمت",
    };
  }
  if (s.includes("ورق")) {
    return {
      src: "/images/cat-steel-sheets.jpg",
      alt: `${landing.title} — ورق سیاه، روغنی و اسیدشویی در انبار آهن آگرین`,
      caption: "ورق‌های فولادی نورد گرم و سرد برش‌خورده و شیت فابریک در انبار",
    };
  }
  if (s.includes("استاندارد") || s.includes("راهنمای-خرید-آهن-آلات")) {
    return {
      src: "/images/warehouse-loading.jpg",
      alt: `${landing.title} — بارگیری و کنترل کیفی مقاطع فولادی در انبار آهن آگرین`,
      caption: "عملیات بارگیری و کنترل مشخصات فنی مقاطع فولادی پیش از ارسال",
    };
  }
  return {
    src: "/images/cat-hollow-profiles.jpg",
    alt: `${landing.title} — قوطی و پروفیل صنعتی و ساختمانی در انبار آهن آگرین`,
    caption: "شاخه‌های قوطی و پروفیل فولادی صنعتی، ساختمانی و سبک در انبار",
  };
}

export const PAGE_MEDIA = {
  home: {
    src: "/images/hero-steel.jpg",
    alt: "انبار و مقاطع فولادی آهن آگرین — تأمین پروفیل، ورق، تیرآهن و میلگرد",
    caption: "مرکز تأمین پروفیل، ورق فولادی و مقاطع سازه‌ای آهن آگرین",
  },
  products: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "کاتالوگ محصولات فولادی آهن آگرین شامل قوطی پروفیل، ورق، تیرآهن و میلگرد",
    caption: "دپوی پروفیل و مقاطع فولادی کاتالوگ آهن آگرین",
  },
  prices: {
    src: "/images/cat-structural.jpg",
    alt: "تابلوی قیمت روز آهن آلات، پروفیل، ورق فولادی، تیرآهن و میلگرد در آهن آگرین",
    caption: "مقاطع فولادی و قیمت‌گذاری شفاف روزانه در آهن آگرین",
  },
  blog: {
    src: "/images/steel-caliper-inspection.jpg",
    alt: "مقالات فنی، استانداردهای فولاد و راهنمای انتخاب مقاطع آهن آگرین",
    caption: "بررسی فنی ضخامت، استاندارد و وزن مقاطع فولادی",
  },
  about: {
    src: "/images/warehouse-loading.jpg",
    alt: "بارگیری بندیل پروفیل و مقاطع فولادی با جرثقیل سقفی در انبار آهن آگرین تهران",
    caption: "عملیات بارگیری و ارسال مستقیم سفارش‌ها از انبار مرکزی آهن آگرین در تهران",
  },
  warehouse: {
    src: "/images/warehouse-loading.jpg",
    alt: "انبارهای شادآباد و شمس‌آباد آهن آگرین — بارگیری با جرثقیل سقفی و ارسال سراسری",
    caption: "بارگیری بندیل‌های پروفیل و مقاطع با جرثقیل سقفی روی تریلی برای ارسال سراسری",
  },
  contact: {
    src: "/images/hero-steel.jpg",
    alt: "تماس با واحد فروش آهن آگرین — دفتر مرکزی صادقیه و انبارهای شادآباد و شمس‌آباد",
    caption: "مرکز تأمین و مشاورهٔ فنی خرید مقاطع فولادی آهن آگرین",
  },
  quote: {
    src: "/images/warehouse-loading.jpg",
    alt: "استعلام قیمت روز پروفیل، ورق، تیرآهن و میلگرد از انبارهای آهن آگرین",
    caption: "آماده‌سازی و بارگیری سفارش‌های استعلام‌شده در انبار آهن آگرین",
  },
  preInvoice: {
    src: "/images/warehouse-loading.jpg",
    alt: "صدور پیش‌فاکتور رسمی پروفیل، ورق و مقاطع فولادی آهن آگرین",
    caption: "هماهنگی تأمین و صدور پیش‌فاکتور برای سفارش‌های پروژه‌ای",
  },
  weightCalculator: {
    src: "/images/steel-caliper-inspection.jpg",
    alt: "محاسبه‌گر آنلاین وزن نظری قوطی پروفیل، ورق، میلگرد، تیرآهن و لوله",
    caption: "اندازه‌گیری دقیق ابعاد مقاطع برای برآورد وزن نظری فولاد",
  },
  sheetCalculator: {
    src: "/images/cat-steel-sheets.jpg",
    alt: "محاسبه‌گر تخصصی وزن و قیمت ورق سیاه، روغنی، گالوانیزه، استیل و فلاشینگ",
    caption: "انواع شیت و کویل ورق فولادی نورد گرم، سرد و پوشش‌دار",
  },
  profileCalculator: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "محاسبه‌گر تخصصی وزن و قیمت قوطی پروفیل ساختمانی، صنعتی، سبک و استیل",
    caption: "مقاطع قوطی و پروفیل مربع و مستطیل در ابعاد و ضخامت‌های متنوع",
  },
} as const satisfies Record<string, MediaDescriptor>;
