/**
 * نگاشت انحصاری و یکتا برای تمام صفحات عمومی، گروه‌ها، محصولات، مقالات و صفحات فرود.
 * هیچ تصویر تکراری در کل سایت وجود ندارد و تمام مسیرها با نام فایل یکتا در public/images/ ذخیره می‌شوند.
 */

export type MediaDescriptor = {
  src: string;
  alt: string;
  caption?: string;
};

/** مسیرهای قدیمی مشترک پیش از یکتا‌سازی؛ در صورت وجود در پایگاه‌دادهٔ قدیمی، خودکار به تصویر یکتا نگاشت می‌شوند. */
export const LEGACY_SHARED_IMAGES = new Set<string>([
  "/images/hero-steel.jpg",
  "/images/cat-hollow-profiles.jpg",
  "/images/cat-steel-sheets.jpg",
  "/images/cat-galvanized.jpg",
  "/images/cat-structural.jpg",
  "/images/rebar-bundles.jpg",
  "/images/roofing-color-sheets.jpg",
  "/images/stainless-steel.jpg",
  "/images/steel-pipes.jpg",
  "/images/warehouse-loading.jpg",
  "/images/steel-caliper-inspection.jpg",
]);

export function isLegacySharedImage(url?: string | null): boolean {
  return Boolean(url && LEGACY_SHARED_IMAGES.has(url));
}

export function resolveStoredMediaUrl(storedUrl: string | null | undefined, uniqueFallback: string): string {
  if (!storedUrl || isLegacySharedImage(storedUrl)) return uniqueFallback;
  return storedUrl;
}

export const CATEGORY_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "پروفیل-صنعتی-و-ساختمانی": {
    src: "/images/cat-industrial-profile.jpg",
    alt: "بندیل پروفیل صنعتی و ساختمانی فولادی در کنار میز برش و کنترل ابعادی آهن آگرین",
    caption: "پروفیل‌های صنعتی و ساختمانی با ضخامت کنترل‌شده در انبار آهن آگرین",
  },
  "قوطی-پروفیل": {
    src: "/images/cat-box-profile.jpg",
    alt: "قوطی پروفیل مربع و مستطیل فولادی شاخه ۶ متری با درز جوش یکنواخت ERW",
    caption: "مقاطع قوطی مربع و مستطیل در ضخامت‌های رایج بازار و شاخهٔ ۶ متری",
  },
  "ورق-سیاه": {
    src: "/images/cat-black-sheet.jpg",
    alt: "شیت‌ها و کویل‌های ورق سیاه نورد گرم ST37 و ST52 انباشته‌شده در سالن انبار",
    caption: "ورق سیاه نورد گرم در ضخامت‌های ساختمانی و صنعتی آمادهٔ برش و ارسال",
  },
  "ورق-روغنی": {
    src: "/images/cat-oiled-sheet.jpg",
    alt: "ورق روغنی نورد سرد با سطح صیقلی و رول‌های فولادی دقیق روی پالت چوبی",
    caption: "ورق روغنی سردنورد ویژهٔ پرس‌کاری، خم‌کاری و تولید قطعات دقیق",
  },
  "ورق-گالوانیزه": {
    src: "/images/cat-galvanized-sheet.jpg",
    alt: "رول و شیت ورق گالوانیزه روی‌اندود مقاوم در برابر زنگ‌زدگی و رطوبت",
    caption: "کویل‌ها و شیت‌های ورق گالوانیزه با پوشش یکنواخت فلز روی",
  },
  "ورق-رنگی": {
    src: "/images/cat-color-sheet.jpg",
    alt: "ورق رنگی گالوانیزه کوره‌ای در رنگ‌های استاندارد سقف شیروانی و بدنه سوله",
    caption: "ورق‌های رنگی الکترواستاتیک در طیف رنگی متنوع ویژهٔ پوشش سقف و نما",
  },
  "تیرآهن": {
    src: "/images/cat-ibeam.jpg",
    alt: "تیرآهن بال‌نیم‌پهن و بال‌پهن سازه‌ای IPE و IPB چیده‌شده روی تیرک‌های انبار",
    caption: "تیرآهن‌های استاندارد IPE و IPB هاش برای اسکلت فلزی و سوله",
  },
  "میلگرد": {
    src: "/images/cat-rebar.jpg",
    alt: "بندیل‌های میلگرد آجدار و ساده ساختمانی گرید A2 و A3 با پلاک شناسایی کارخانه",
    caption: "بندیل میلگرد آجدار استاندارد ۱۲ متری دسته‌بندی‌شده بر اساس سایز",
  },
  "نبشی-و-ناودانی": {
    src: "/images/cat-angle-channel.jpg",
    alt: "بندیل‌های نبشی بال‌مساوی و ناودانی فولادی سازه‌ای روی قفسه و زیرسری چوبی",
    caption: "مقاطع باز نبشی و ناودانی فابریک و پرسی برای بادبند، خرپا و شاسی",
  },
  "لوله-فولادی": {
    src: "/images/cat-steel-pipe.jpg",
    alt: "لوله فولادی درزدار صنعتی و لوله بدون درز مانیسمان روی قفسه‌های انبار",
    caption: "لوله‌های فولادی جوشی درزدار و بدون درز مانیسمان در رده‌های مختلف",
  },
  "ورق-استیل": {
    src: "/images/cat-stainless-sheet.jpg",
    alt: "ورق استنلس استیل نگیر ۳۰۴ و ۳۱۶ و ورق استیل ۴۳۰ خش‌دار با روکش محافظ",
    caption: "شیت‌های استیل ضدزنگ صنایع غذایی، نما، تجهیزات و کاربری‌های صنعتی",
  },
  "ورق-فلاشینگ": {
    src: "/images/cat-flashing-sheet.jpg",
    alt: "ورق گالوانیزه و رنگی خم‌کاری‌شده برای تولید فلاشینگ دیوار، بام و آبرو",
    caption: "رول و ورق‌های مناسب تولید فلاشینگ نمای ساختمان و سوله",
  },
  "پروفیل-استیل": {
    src: "/images/cat-stainless-profile.jpg",
    alt: "قوطی و پروفیل استیل ۳۰۴، ۲۰۱ و ۳۱۶ ضدزنگ و طلایی روی قفسه‌های نمایشگاهی",
    caption: "پروفیل‌های استنلس استیل خش‌دار، آینه‌ای و طلایی برای نرده و سازه",
  },
};

const CATEGORY_ICON_TO_SLUG: Record<string, string> = {
  profile: "پروفیل-صنعتی-و-ساختمانی",
  hollow: "قوطی-پروفیل",
  sheet: "ورق-سیاه",
  "sheet-oiled": "ورق-روغنی",
  galvanized: "ورق-گالوانیزه",
  "color-sheet": "ورق-رنگی",
  ibeam: "تیرآهن",
  rebar: "میلگرد",
  "angle-channel": "نبشی-و-ناودانی",
  pipe: "لوله-فولادی",
  "stainless-sheet": "ورق-استیل",
  flashing: "ورق-فلاشینگ",
  "stainless-profile": "پروفیل-استیل",
};

export function getCategoryImage(iconKey?: string | null, slug?: string | null): MediaDescriptor {
  if (slug && CATEGORY_MEDIA_BY_SLUG[slug]) {
    return CATEGORY_MEDIA_BY_SLUG[slug];
  }
  const mappedSlug = iconKey ? CATEGORY_ICON_TO_SLUG[iconKey] : undefined;
  if (mappedSlug && CATEGORY_MEDIA_BY_SLUG[mappedSlug]) {
    return CATEGORY_MEDIA_BY_SLUG[mappedSlug];
  }
  return CATEGORY_MEDIA_BY_SLUG["پروفیل-صنعتی-و-ساختمانی"];
}

export const PRODUCT_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "قوطی-پروفیل-40x40-ضخامت-2": {
    src: "/images/prod-box-40x40-t2.jpg",
    alt: "قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میلی‌متر ساختمانی شاخه ۶ متری آهن آگرین",
  },
  "قوطی-پروفیل-80x40-ضخامت-3": {
    src: "/images/prod-box-80x40-t3.jpg",
    alt: "قوطی پروفیل مستطیل ۸۰×۴۰ ضخامت ۳ میلی‌متر سنگین ویژهٔ شاسی و ستون فرعی",
  },
  "پروفیل-صنعتی-40x40-ضخامت-25": {
    src: "/images/prod-ind-40x40-t25.jpg",
    alt: "پروفیل صنعتی ۴۰×۴۰ ضخامت ۲٫۵ میلی‌متر گرید ST37 با کنترل ضخامت دیواره",
  },
  "پروفیل-ساختمانی-20x20-ضخامت-15": {
    src: "/images/prod-const-20x20-t15.jpg",
    alt: "پروفیل ساختمانی ۲۰×۲۰ ضخامت ۱٫۵ میلی‌متر ویژهٔ نرده، حفاظ و چارچوب سبک",
  },
  "ورق-سیاه-ضخامت-2-عرض-1250": {
    src: "/images/prod-black-sheet-t2-w1250.jpg",
    alt: "ورق سیاه نورد گرم ضخامت ۲ میلی‌متر عرض ۱۲۵۰ شیت و رول فابریک",
  },
  "ورق-سیاه-ضخامت-6": {
    src: "/images/prod-black-sheet-t6.jpg",
    alt: "ورق سیاه ضخامت ۶ میلی‌متر صنعتی گرید ST37 و ST52 برای صفحه ستون و سوله",
  },
  "ورق-روغنی-ضخامت-1": {
    src: "/images/prod-oiled-sheet-t1.jpg",
    alt: "ورق روغنی سردنورد ضخامت ۱ میلی‌متر گرید ST12 صیقلی و بدون موج",
  },
  "ورق-روغنی-ضخامت-2": {
    src: "/images/prod-oiled-sheet-t2.jpg",
    alt: "ورق روغنی ضخامت ۲ میلی‌متر نورد سرد برای خم‌کاری، تابلو برق و قطعات فلزی",
  },
  "ورق-گالوانیزه-ضخامت-05": {
    src: "/images/prod-galv-sheet-t05.jpg",
    alt: "ورق گالوانیزه ضخامت ۰٫۵ میلی‌متر ضدزنگ ویژهٔ کانال‌سازی و سقف کاذب",
  },
  "ورق-گالوانیزه-ضخامت-1": {
    src: "/images/prod-galv-sheet-t1.jpg",
    alt: "ورق گالوانیزه ضخامت ۱ میلی‌متر روی‌اندود مقاوم به رطوبت و خوردگی",
  },
  "ورق-رنگی-ضخامت-05-سفید": {
    src: "/images/prod-color-sheet-white-05.jpg",
    alt: "ورق رنگی گالوانیزه ضخامت ۰٫۵ میلی‌متر رنگ سفید کوره‌ای برای پوشش سوله",
  },
  "تیرآهن-ipe-140": {
    src: "/images/prod-ibeam-ipe140.jpg",
    alt: "تیرآهن IPE سایز ۱۴۰ استاندارد ۱۲ متری آمادهٔ بارگیری از انبار آهن آگرین",
  },
  "تیرآهن-ipe-200": {
    src: "/images/prod-ibeam-ipe200.jpg",
    alt: "تیرآهن IPE سایز ۲۰۰ سنگین استاندارد DIN 1025 برای تیرریزی و ستون",
  },
  "میلگرد-آجدار-16-a3": {
    src: "/images/prod-rebar-16-a3.jpg",
    alt: "میلگرد آجدار نمره ۱۶ گرید A3 با آج جناقی استاندارد برای بتن مسلح",
  },
  "میلگرد-آجدار-12-a2": {
    src: "/images/prod-rebar-12-a2.jpg",
    alt: "میلگرد آجدار نمره ۱۲ گرید A2 شکل‌پذیر ویژهٔ خاموت و آرماتوربندی",
  },
  "نبشی-50x50-ضخامت-5": {
    src: "/images/prod-angle-50x50-t5.jpg",
    alt: "نبشی بال‌مساوی ۵۰×۵۰ ضخامت ۵ میلی‌متر فابریک شاخه ۶ متری",
  },
  "ناودانی-10": {
    src: "/images/prod-channel-10.jpg",
    alt: "ناودانی فولادی نمره ۱۰ (UNP 100) ساختمانی و صنعتی در شاخه ۶ و ۱۲ متری",
  },
  "لوله-درزدار-2-اینچ": {
    src: "/images/prod-welded-pipe-2in.jpg",
    alt: "لوله فولادی درزدار ۲ اینچ سیاه صنعتی با جوش طولی یکنواخت",
  },
  "لوله-بدون-درز-4-اینچ": {
    src: "/images/prod-seamless-pipe-4in.jpg",
    alt: "لوله بدون درز مانیسمان ۴ اینچ رده ۴۰ برای خطوط فشار و پالایشگاهی",
  },
  "ورق-سیاه-ضخامت-10": {
    src: "/images/prod-black-sheet-t10.jpg",
    alt: "ورق سیاه ضخیم ۱۰ میلی‌متر صنعتی گرید ST37 و ST52 برای بیس‌پلیت سازه",
  },
  "قوطی-پروفیل-50x50-ضخامت-2": {
    src: "/images/prod-box-50x50-t2.jpg",
    alt: "قوطی پروفیل مربع ۵۰×۵۰ ضخامت ۲ میلی‌متر شاخه ۶ متری انبار شادآباد",
  },
  "تیرآهن-ipb-200": {
    src: "/images/prod-ibeam-ipb200.jpg",
    alt: "تیرآهن بال‌پهن IPB ۲۰۰ (هاش) سبک و سنگین ویژهٔ ستون‌های باربر سازه",
  },
  "ورق-استیل-304-نگیر": {
    src: "/images/prod-stainless-sheet-304.jpg",
    alt: "ورق استیل نگیر ۳۰۴ ضدزنگ ضخامت ۱ میلی‌متر با پرداخت مات و خش‌دار",
  },
  "ورق-استیل-430-بگیر": {
    src: "/images/prod-stainless-sheet-430.jpg",
    alt: "ورق استیل بگیر ۴۳۰ ضخامت ۰٫۸ میلی‌متر مغناطیسی ویژهٔ لوازم خانگی و نما",
  },
  "ورق-استیل-دکوراتیو": {
    src: "/images/prod-stainless-sheet-deco.jpg",
    alt: "ورق استیل دکوراتیو خش‌دار و آینه‌ای طلایی و نقره‌ای با روکش لیزری",
  },
  "ورق-فلاشینگ-نما-و-دیوار": {
    src: "/images/prod-flashing-wall-facade.jpg",
    alt: "ورق فلاشینگ نما و دیواری با خم دقیق و پوشش مقاوم گالوانیزه و رنگی",
  },
  "ورق-شیروانی-گالوانیزه-رنگی-6-متری": {
    src: "/images/prod-roofing-color-6m.jpg",
    alt: "ورق شیروانی گالوانیزه رنگی ۶ متری طرح سینوسی و ذوزنقه برای سقف سوله",
  },
  "پروفیل-استیل-304-نگیر": {
    src: "/images/prod-stainless-profile-304.jpg",
    alt: "پروفیل و قوطی استیل ۳۰۴ نگیر در سایزهای ۲۰×۲۰ تا ۴۰×۴۰ ویژهٔ نرده و صنایع غذایی",
  },
  "پروفیل-استیل-201-اقتصادی": {
    src: "/images/prod-stainless-profile-201.jpg",
    alt: "پروفیل استیل ۲۰۱ اقتصادی برای دکوراسیون داخلی، پایه مبلمان و نرده خشک",
  },
  "پروفیل-استیل-316-ضداسید": {
    src: "/images/prod-stainless-profile-316.jpg",
    alt: "پروفیل استیل ۳۱۶ ضداسید مولیبدن‌دار مقاوم به محیط کلری، استخری و دریایی",
  },
  "پروفیل-استیل-دکوراتیو-طلایی": {
    src: "/images/prod-stainless-profile-gold.jpg",
    alt: "پروفیل استیل دکوراتیو طلایی با پوشش تیتانیوم PVD و پرداخت آینه‌ای و خش‌دار",
  },
  "پروفیل-سبک-20x20-ضخامت-09": {
    src: "/images/prod-light-box-20x20-t09.jpg",
    alt: "قوطی و پروفیل سبک ۲۰×۲۰ ضخامت ۰٫۹ میلی‌متر تولید ورق روغنی برای مبلمان",
  },
  "پروفیل-درب-و-پنجره-لنگه-و-چهارچوب": {
    src: "/images/prod-door-window-frame.jpg",
    alt: "پروفیل درب و پنجره کلافی، فرانسوی، مکزیکی و لنگه ۵۰×۳۰ در شاخه ۶ متری",
  },
};

export function getProductMedia(product: {
  slug: string;
  name: string;
  category?: { slug?: string | null; iconKey?: string | null; name?: string | null } | null;
  image?: { url: string; alt: string } | null;
}): MediaDescriptor {
  const preset = PRODUCT_MEDIA_BY_SLUG[product.slug];
  if (product.image?.url && !isLegacySharedImage(product.image.url)) {
    return {
      src: product.image.url,
      alt: product.image.alt?.trim() || preset?.alt || product.name,
    };
  }
  if (preset) return preset;
  const fallback = getCategoryImage(product.category?.iconKey, product.category?.slug);
  return {
    src: fallback.src,
    alt: `${product.name} — ${fallback.alt}`,
  };
}

export const ARTICLE_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "راهنمای-انتخاب-ضخامت-قوطی-پروفیل": {
    src: "/images/art-box-thickness.jpg",
    alt: "اندازه‌گیری ضخامت دیواره قوطی پروفیل فولادی با کولیس دقیق مهندسی پیش از خرید",
    caption: "کنترل ضخامت واقعی دیوارهٔ قوطی پروفیل با کولیس دقیق برای تطابق با وزن جدول",
  },
  "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه": {
    src: "/images/art-sheet-comparison.jpg",
    alt: "مقایسه سطح ورق سیاه نورد گرم، ورق روغنی سردنورد و ورق گالوانیزه در انبار فولاد",
    caption: "شیت‌ها و کویل‌های ورق فولادی نورد گرم و سرد آمادهٔ برش و ارسال در انبار",
  },
  "محاسبه-وزن-پروفیل-و-ورق": {
    src: "/images/art-weight-formula.jpg",
    alt: "اندازه‌گیری ابعاد مقطع قوطی و ورق فولادی روی میز کار برای محاسبهٔ وزن نظری دقیق",
    caption: "اندازه‌گیری دقیق ابعاد و ضخامت مقطع به‌عنوان مبنای محاسبهٔ وزن نظری فولاد",
  },
  "استانداردهای-فولاد-که-باید-بشناسید": {
    src: "/images/art-steel-standards.jpg",
    alt: "مقاطع فولادی استاندارد ST37، ST52 و پروفیل‌های صنعتی و سازه‌ای در سالن انبار",
    caption: "انبار مقاطع فولادی تولیدشده مطابق استانداردهای DIN، EN و ASTM",
  },
  "پروفیل-چیست-انواع-و-کاربرد": {
    src: "/images/art-what-is-profile.jpg",
    alt: "انواع پروفیل بسته قوطی مربع و مستطیل ساختمانی و صنعتی در بندیل منظم",
    caption: "بندیل‌های پروفیل توخالی مربع و مستطیل در ابعاد و ضخامت‌های صنعتی و ساختمانی",
  },
  "پروفیل-سبک-و-درب-و-پنجره": {
    src: "/images/art-light-window-profile.jpg",
    alt: "پروفیل سبک ورق روغنی و مقاطع لبه‌دار کلافی و لنگه درب و پنجره در شاخه ۶ متری",
    caption: "مقاطع تخصصی پروفیل درب و پنجره، لنگه و قوطی‌های سبک بر روی قفسهٔ انبار",
  },
  "تفاوت-استیل-201-304-و-316": {
    src: "/images/art-stainless-grades.jpg",
    alt: "ورق و قوطی پروفیل استنلس استیل نگیر ۳۰۴، ۳۱۶ و ۲۰۱ روی پالت انبار",
    caption: "ورق‌ها و قوطی‌های استنلس استیل خش‌دار و صنعتی در آلیاژهای ۳۰۴، ۲۰۱ و ۳۱۶",
  },
  "راهنمای-انتخاب-تیرآهن-و-میلگرد": {
    src: "/images/art-beam-rebar.jpg",
    alt: "بندیل میلگرد آجدار ساختمانی A2 و A3 و مقاطع سازه‌ای فولادی در انبار سرپوشیده",
    caption: "دپوی بندیل‌های میلگرد آجدار سازه‌ای بر اساس سایز، گرید و استاندارد تولید",
  },
  "تفاوت-لوله-درزدار-و-مانیسمان-و-نبشی": {
    src: "/images/art-pipes-angles.jpg",
    alt: "لوله فولادی درزدار و لوله بدون درز مانیسمان رده ۲۰ تا ۸۰ در کنار مقاطع نبشی",
    caption: "لوله‌های فولادی جوشی درزدار و بدون درز مانیسمان برای خطوط سیالات و سازه",
  },
  "راهنمای-خرید-ورق-شیروانی-و-فلاشینگ": {
    src: "/images/art-roofing-flashing.jpg",
    alt: "ورق شیروانی رنگی ذوزنقه و سینوسی و رول‌های گالوانیزه ویژهٔ فلاشینگ نما",
    caption: "ورق‌های شیروانی فرمینگ‌شده و کویل‌های رنگی و گالوانیزه ویژهٔ سقف سوله و فلاشینگ",
  },
  "تفاوت-وزن-جدول-اشتال-و-باسکول": {
    src: "/images/art-stahl-scale.jpg",
    alt: "بارگیری و توزین باسکولی بندیل مقاطع فولادی با جرثقیل سقفی در انبار آهن آگرین",
    caption: "عملیات بارگیری بندیل مقاطع فولادی روی تریلی جهت توزین باسکولی و ارسال",
  },
  "تشخیص-اصالت-استاندارد-و-برگ-آنالیز-فولاد": {
    src: "/images/art-mill-certificate.jpg",
    alt: "تیرآهن بال‌پهن و مقاطع فولادی سازه‌ای استاندارد همراه با پلاک ذوب و مشخصات",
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
  const preset = ARTICLE_MEDIA_BY_SLUG[article.slug];
  if (article.coverImageUrl && !isLegacySharedImage(article.coverImageUrl)) {
    return {
      src: article.coverImageUrl,
      alt: article.coverAlt?.trim() || preset?.alt || article.title,
      caption: preset?.caption || article.title,
    };
  }
  if (preset) return preset;

  const cluster = article.cluster ?? "";
  if (cluster.includes("ورق")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["ورق-سیاه"].src,
      alt: `${article.title} — راهنمای تخصصی ورق فولادی آهن آگرین`,
      caption: article.title,
    };
  }
  if (cluster.includes("محاسبات")) {
    return {
      src: PAGE_MEDIA.weightCalculator.src,
      alt: `${article.title} — کنترل ابعاد و محاسبهٔ وزن مقاطع فولادی`,
      caption: article.title,
    };
  }
  if (cluster.includes("سازه‌ای")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["تیرآهن"].src,
      alt: `${article.title} — راهنمای انتخاب تیرآهن، میلگرد، نبشی و لوله`,
      caption: article.title,
    };
  }
  if (cluster.includes("استاندارد")) {
    return {
      src: PAGE_MEDIA.about.src,
      alt: `${article.title} — استانداردهای مهندسی فولاد و آهن‌آلات`,
      caption: article.title,
    };
  }
  return {
    src: CATEGORY_MEDIA_BY_SLUG["قوطی-پروفیل"].src,
    alt: `${article.title} — دانشنامه فنی آهن آگرین`,
    caption: article.title,
  };
}

export const LANDING_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "خرید-پروفیل": {
    src: "/images/land-buy-profile.jpg",
    alt: "خرید پروفیل فولادی صنعتی و ساختمانی با تحویل مستقیم از انبار شادآباد تهران",
    caption: "مقاطع قوطی و پروفیل آمادهٔ تحویل برای سفارش‌های خرد و عمده",
  },
  "قیمت-پروفیل": {
    src: "/images/land-price-profile.jpg",
    alt: "بررسی وزن و قیمت روز پروفیل آهن آنلاین بر اساس کارخانه اصفهان و تهران",
    caption: "بندیل‌های پروفیل ساختمانی و صنعتی با امکان برآورد وزن و استعلام نرخ روز",
  },
  "قیمت-قوطی-پروفیل": {
    src: "/images/land-price-box-profile.jpg",
    alt: "استعلام قیمت قوطی پروفیل مربع و مستطیل در سایزهای ۲۰×۲۰ تا ۱۴۰×۱۴۰",
    caption: "قوطی‌های مربع و مستطیل در ضخامت‌های ۱٫۵ تا ۶ میلی‌متر در انبار",
  },
  "پروفیل-صنعتی": {
    src: "/images/land-industrial-profile.jpg",
    alt: "پروفیل صنعتی سنگین برای شاسی ماشین‌آلات، رک و سازه‌های صنعتی",
    caption: "پروفیل‌های صنعتی ضخامت بالا با مقطع دقیق و جوش مقاوم",
  },
  "پروفیل-ساختمانی": {
    src: "/images/land-construction-profile.jpg",
    alt: "پروفیل ساختمانی برای نرده، حفاظ، چارچوب و خرپای سبک",
    caption: "شاخه‌های ۶ متری پروفیل ساختمانی دسته‌بندی‌شده بر اساس ابعاد",
  },
  "خرید-ورق-سیاه": {
    src: "/images/land-buy-black-sheet.jpg",
    alt: "خرید ورق سیاه نورد گرم گرید ST37 و ST52 شیت فابریک و برشی",
    caption: "انبار ورق‌های سیاه صنعتی در ضخامت‌ها و ابعاد استاندارد کارخانه",
  },
  "قیمت-ورق-سیاه": {
    src: "/images/land-price-black-sheet.jpg",
    alt: "استعلام قیمت روز ورق سیاه ۲، ۳، ۶ و ۱۰ میلی‌متر از انبار تهران و کارخانه",
    caption: "شیت‌ها و کویل‌های ورق سیاه در گریدهای ساختمانی و صنعتی",
  },
  "ورق-روغنی": {
    src: "/images/land-oiled-sheet.jpg",
    alt: "ورق روغنی نورد سرد ST12 تا ST14 با سطح صاف و یکنواخت روی پالت",
    caption: "رول‌ها و شیت‌های ورق روغنی سردنورد مناسب کشش و فرم‌دهی دقیق",
  },
  "ورق-گالوانیزه": {
    src: "/images/land-galvanized-sheet.jpg",
    alt: "ورق گالوانیزه روی‌اندود ۱ میل و ۰٫۵ میل در شیت ۶ متری و رول",
    caption: "کویل‌های گالوانیزه با پوشش یکنواخت روی در برابر رطوبت و زنگ‌زدگی",
  },
  "ورق-رنگی": {
    src: "/images/land-color-sheet.jpg",
    alt: "ورق رنگی گالوانیزه کوره‌ای هفت‌الماس و فولاد مبارکه در طیف رنگی متنوع",
    caption: "ورق‌های رنگی کویل و فرم‌داده‌شده ویژهٔ سقف و بدنهٔ سوله",
  },
  "وزن-پروفیل": {
    src: "/images/land-profile-weight.jpg",
    alt: "کنترل ضخامت و ابعاد قوطی با کولیس برای محاسبهٔ وزن هر شاخه پروفیل",
    caption: "بررسی ضخامت واقعی دیوارهٔ پروفیل جهت محاسبهٔ وزن نظری و جدول اشتال",
  },
  "محاسبه-وزن-ورق": {
    src: "/images/land-sheet-weight.jpg",
    alt: "بررسی ابعاد و ضخامت شیت ورق فولادی برای محاسبهٔ وزن دقیق ورق سیاه و استیل",
    caption: "تطبیق ضخامت و ابعاد ورق فولادی با فرمول استاندارد چگالی آلیاژها",
  },
  "جدول-وزن-آهن-آلات": {
    src: "/images/land-steel-weight-table.jpg",
    alt: "مرجع وزن نظری پروفیل، ورق، میلگرد و تیرآهن مطابق جدول اشتال و باسکول",
    caption: "انبار جامع مقاطع فولادی با وزن استاندارد کارخانه‌ای و توزین باسکولی",
  },
  "تفاوت-انواع-پروفیل": {
    src: "/images/land-profile-types.jpg",
    alt: "مقایسه انواع پروفیل باز، بسته و لبه‌دار در قفسه‌های مرتب انبار آهن آگرین",
    caption: "مقاطع مختلف پروفیل‌های قوطی، صنعتی، سبک و درب و پنجره در کنار هم",
  },
  "استانداردهای-فولاد": {
    src: "/images/land-steel-standards.jpg",
    alt: "استانداردهای فولادی ST37، ST52، DIN، EN 10219 و ASTM در مقاطع انبار",
    caption: "مقاطع سازه‌ای و صنعتی تولیدشده بر پایهٔ استانداردهای بین‌المللی",
  },
  "راهنمای-خرید-آهن-آلات": {
    src: "/images/land-steel-buying-guide.jpg",
    alt: "بارگیری اصولی سفارش‌های آهن‌آلات با جرثقیل سقفی و کنترل قبض باسکول",
    caption: "عملیات بارگیری و توزین دقیق سفارش‌های پروژه‌ای در انبار آهن آگرین",
  },
  "قیمت-ورق-فولادی": {
    src: "/images/land-steel-sheet-prices.jpg",
    alt: "مرجع قیمت انواع ورق فولادی شامل ورق سیاه، روغنی، گالوانیزه، رنگی و استیل",
    caption: "تنوع کامل ورق‌های نورد گرم، سرد و پوشش‌دار در انبار مرکزی",
  },
  "ورق-اسیدشویی": {
    src: "/images/land-pickled-sheet.jpg",
    alt: "ورق اسیدشویی نورد گرم STW22 با سطح تمیز و بدون لایهٔ اکسید برای رینگ و مخزن",
    caption: "شیت‌های ورق اسیدشویی بدون پوستهٔ اکسیدی آمادهٔ خم‌کاری و برش",
  },
  "ورق-آجدار": {
    src: "/images/land-chequered-plate.jpg",
    alt: "ورق آجدار فولادی طرح بادامی و عدسی با سطح ضدلغزش صنعتی برای پله و کف",
    caption: "شیت ورق آجدار فابریک و پرسی با برجستگی منظم و استحکام بالا",
  },
  "پروفیل-مبلی": {
    src: "/images/land-furniture-profile.jpg",
    alt: "پروفیل مبلی تولیدشده از ورق روغنی برای خم‌کاری، آبکاری و رنگ کوره‌ای",
    caption: "پروفیل‌های سبک و مبلی با سطح صیقلی مناسب تولید مبلمان و تجهیزات",
  },
  "پروفیل-گالوانیزه": {
    src: "/images/land-galvanized-profile.jpg",
    alt: "پروفیل گالوانیزه ضدزنگ ویژهٔ سازه‌های گلخانه، پروفیل تقویتی UPVC و فضای باز",
    caption: "مقاطع قوطی و پروفیل گالوانیزه مقاوم در محیط‌های مرطوب",
  },
  "پروفیل-زد": {
    src: "/images/land-z-purlin.jpg",
    alt: "پروفیل زد Z16 تا Z22 سازه‌ای برای لاپه‌گذاری سقف سوله و سازه‌های صنعتی",
    caption: "پروفیل‌های باز پرلین Z و مقاطع خم‌کاری‌شدهٔ سوله‌سازی",
  },
  "ورق-استیل": {
    src: "/images/land-stainless-sheet.jpg",
    alt: "ورق استیل نگیر ۳۰۴ و ۳۱۶ و ورق استیل بگیر ۴۳۰ با برش دقیق و پالت استاندارد",
    caption: "ورق‌های استنلس استیل خش‌دار، مات و براق روی پالت حفاظتی",
  },
  "ورق-فلاشینگ": {
    src: "/images/land-flashing-sheet.jpg",
    alt: "ورق فلاشینگ گالوانیزه و رنگی نما و دیوار با خم مهندسی و ضخامت ۰٫۵ تا ۱٫۵ میل",
    caption: "ورق‌های رنگی و گالوانیزهٔ مناسب تولید فلاشینگ بام، دیوار و قرنیز نما",
  },
  "ورق-شیروانی": {
    src: "/images/land-roofing-sheet.jpg",
    alt: "ورق شیروانی سینوسی و ذوزنقه ۶ متری رنگی و ساده برای پوشش سقف سوله و ویلا",
    caption: "شیت‌های فرمینگ‌شدهٔ ورق شیروانی رنگی و گالوانیزه در رنگ‌های پرکاربرد",
  },
  "پروفیل-سبک": {
    src: "/images/land-light-profile.jpg",
    alt: "پروفیل سبک و قوطی ۲×۲ ضخامت ۰٫۶ تا ۱٫۵ میلی‌متر از انبار شادآباد تهران",
    caption: "شاخه‌های سبک قوطی و پروفیل روغنی آمادهٔ ارسال سریع",
  },
  "پروفیل-درب-و-پنجره": {
    src: "/images/land-door-window-profile.jpg",
    alt: "پروفیل درب و پنجره کلافی، فرانسوی، مکزیکی و لنگه ۵۰×۳۰ روی قفسهٔ انبار",
    caption: "مقاطع لبه‌دار درودگری و پروفیل پنجره با تلرانس ابعادی دقیق",
  },
  "پروفیل-استیل": {
    src: "/images/land-stainless-profile.jpg",
    alt: "قوطی و پروفیل استیل ۲۰۱، ۳۰۴ و ۳۱۶ در ابعاد ۲۰×۲۰ تا ۴۰×۴۰ ویژهٔ نرده و نما",
    caption: "پروفیل‌های استیل ضدزنگ با پرداخت یکنواخت خش‌دار و آینه‌ای",
  },
  "پروفیل-استیل-دکوراتیو": {
    src: "/images/land-decorative-stainless.jpg",
    alt: "پروفیل استیل دکوراتیو طلایی PVD و خش‌دار برای طراحی داخلی و دکور لوکس",
    caption: "مقاطع قوطی استیل طلایی و نقره‌ای دکوراتیو با روکش محافظ آبی",
  },
  "قیمت-تیرآهن": {
    src: "/images/land-ibeam-price.jpg",
    alt: "قیمت تیرآهن IPE و IPB هاش سبک و سنگین در سایزهای ۱۲ تا ۳۰ کارخانه‌ای",
    caption: "تیرآهن‌های بال‌نیم‌پهن و بال‌پهن آمادهٔ بارگیری از انبار و کارخانه",
  },
  "قیمت-میلگرد": {
    src: "/images/land-rebar-price.jpg",
    alt: "قیمت میلگرد آجدار A2 و A3 کارخانه‌های برتر با جدول وزن اشتال و باسکول",
    caption: "بندیل‌های میلگرد ساختمانی بر اساس سایز ۸ تا ۳۲ و استاندارد تولید",
  },
  "نبشی-و-ناودانی": {
    src: "/images/land-angle-channel.jpg",
    alt: "قیمت نبشی و ناودانی فابریک و پرسی شاخه ۶ و ۱۲ متری در انبار آهن آگرین",
    caption: "بندیل‌های نبشی و ناودانی استاندارد برای خرپا، بادبند و چهارچوب",
  },
  "لوله-فولادی": {
    src: "/images/land-steel-pipe.jpg",
    alt: "قیمت لوله فولادی درزدار صنعتی و لوله بدون درز مانیسمان رده ۲۰ تا ۸۰",
    caption: "لوله‌های فولادی صنعتی، ساختمانی و خطوط فشار در سایزهای متنوع",
  },
};

export function getLandingMedia(landing: {
  slug: string;
  title: string;
  cluster?: string | null;
  relatedCategorySlugs?: string[];
}): MediaDescriptor {
  const exact = LANDING_MEDIA_BY_SLUG[landing.slug];
  if (exact) return exact;

  const s = landing.slug;
  if (s.includes("استیل")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["ورق-استیل"].src,
      alt: `${landing.title} — ورق و پروفیل استیل در انبار آهن آگرین`,
      caption: `تصویر صنعتی مقاطع استنلس استیل مرتبط با راهنمای ${landing.title}`,
    };
  }
  if (s.includes("رنگی") || s.includes("فلاشینگ") || s.includes("شیروانی")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["ورق-رنگی"].src,
      alt: `${landing.title} — ورق رنگی، شیروانی و فلاشینگ در انبار آهن آگرین`,
      caption: "ورق‌های گالوانیزه، رنگی و فرم‌دار شیروانی و فلاشینگ در انبار",
    };
  }
  if (s.includes("گالوانیزه")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["ورق-گالوانیزه"].src,
      alt: `${landing.title} — رول و ورق و پروفیل گالوانیزه مقاوم در برابر خوردگی`,
      caption: "رول‌ها و مقاطع گالوانیزه روی‌اندود با پوشش استاندارد در انبار",
    };
  }
  if (s.includes("میلگرد")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["میلگرد"].src,
      alt: `${landing.title} — بندیل میلگرد آجدار ساختمانی در انبار آهن آگرین`,
      caption: "بندیل‌های میلگرد آجدار دسته‌بندی‌شده بر اساس سایز و گرید کارخانه",
    };
  }
  if (s.includes("لوله")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["لوله-فولادی"].src,
      alt: `${landing.title} — لوله فولادی درزدار و بدون درز مانیسمان`,
      caption: "دپوی لوله‌های فولادی درزدار و بدون درز مانیسمان در قفسه‌های انبار",
    };
  }
  if (s.includes("تیرآهن") || s.includes("نبشی") || s.includes("ناودانی")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["تیرآهن"].src,
      alt: `${landing.title} — تیرآهن، نبشی و ناودانی سازه‌ای در انبار آهن آگرین`,
      caption: "مقاطع سازه‌ای تیرآهن IPE/IPB، نبشی و ناودانی در انبار",
    };
  }
  if (s.includes("وزن") || s.includes("محاسبه") || s.includes("جدول")) {
    return {
      src: PAGE_MEDIA.weightCalculator.src,
      alt: `${landing.title} — اندازه‌گیری دقیق ابعاد و ضخامت با کولیس مهندسی`,
      caption: "کنترل ابعاد و ضخامت واقعی مقاطع فولادی برای برآورد دقیق وزن و قیمت",
    };
  }
  if (s.includes("ورق")) {
    return {
      src: CATEGORY_MEDIA_BY_SLUG["ورق-سیاه"].src,
      alt: `${landing.title} — ورق سیاه، روغنی و اسیدشویی در انبار آهن آگرین`,
      caption: "ورق‌های فولادی نورد گرم و سرد برش‌خورده و شیت فابریک در انبار",
    };
  }
  return {
    src: CATEGORY_MEDIA_BY_SLUG["قوطی-پروفیل"].src,
    alt: `${landing.title} — قوطی و پروفیل صنعتی و ساختمانی در انبار آهن آگرین`,
    caption: "شاخه‌های قوطی و پروفیل فولادی صنعتی، ساختمانی و سبک در انبار",
  };
}

export const PAGE_MEDIA = {
  home: {
    src: "/images/page-home.jpg",
    alt: "انبار و مقاطع فولادی آهن آگرین — تأمین پروفیل، ورق، تیرآهن و میلگرد",
    caption: "مرکز تأمین پروفیل، ورق فولادی و مقاطع سازه‌ای آهن آگرین",
  },
  homeCoverage: {
    src: "/images/page-coverage.jpg",
    alt: "ارسال سراسری پروفیل، ورق و مقاطع فولادی از انبارهای شادآباد و شمس‌آباد تهران به کل ایران",
    caption: "شبکهٔ بارگیری و ارسال مستقیم سفارش‌ها به تهران و سراسر کشور",
  },
  products: {
    src: "/images/page-products.jpg",
    alt: "کاتالوگ محصولات فولادی آهن آگرین شامل قوطی پروفیل، ورق، تیرآهن و میلگرد",
    caption: "دپوی پروفیل و مقاطع فولادی کاتالوگ آهن آگرین",
  },
  prices: {
    src: "/images/page-prices.jpg",
    alt: "تابلوی قیمت روز آهن آلات، پروفیل، ورق فولادی، تیرآهن و میلگرد در آهن آگرین",
    caption: "مقاطع فولادی و قیمت‌گذاری شفاف روزانه در آهن آگرین",
  },
  blog: {
    src: "/images/page-blog.jpg",
    alt: "مقالات فنی، استانداردهای فولاد و راهنمای انتخاب مقاطع آهن آگرین",
    caption: "بررسی فنی ضخامت، استاندارد و وزن مقاطع فولادی",
  },
  about: {
    src: "/images/page-about.jpg",
    alt: "میز برش، کنترل کیفی و تأمین مستقیم مقاطع فولادی در مجموعه آهن آگرین تهران",
    caption: "تأمین تخصصی پروفیل، ورق و مقاطع سازه‌ای در دفتر مرکزی و انبارهای آهن آگرین",
  },
  warehouse: {
    src: "/images/page-warehouse.jpg",
    alt: "انبارهای شادآباد و شمس‌آباد آهن آگرین — بارگیری با جرثقیل سقفی و ارسال سراسری",
    caption: "بارگیری بندیل‌های پروفیل و مقاطع با جرثقیل سقفی روی تریلی برای ارسال سراسری",
  },
  contact: {
    src: "/images/page-contact.jpg",
    alt: "تماس با واحد فروش آهن آگرین — دفتر مرکزی صادقیه و انبارهای شادآباد و شمس‌آباد",
    caption: "مرکز تأمین و مشاورهٔ فنی خرید مقاطع فولادی آهن آگرین",
  },
  quote: {
    src: "/images/page-quote.jpg",
    alt: "استعلام قیمت روز پروفیل، ورق، تیرآهن و میلگرد از انبارهای آهن آگرین",
    caption: "ثبت استعلام دقیق ابعاد و ضخامت برای دریافت نرخ روز و شرایط بارگیری",
  },
  preInvoice: {
    src: "/images/page-pre-invoice.jpg",
    alt: "صدور پیش‌فاکتور رسمی پروفیل، ورق و مقاطع فولادی آهن آگرین",
    caption: "هماهنگی تأمین و صدور پیش‌فاکتور برای سفارش‌های پروژه‌ای و کارخانه‌ای",
  },
  weightCalculator: {
    src: "/images/page-calc-weight.jpg",
    alt: "محاسبه‌گر آنلاین وزن نظری قوطی پروفیل، ورق، میلگرد، تیرآهن و لوله",
    caption: "اندازه‌گیری دقیق ابعاد مقاطع برای برآورد وزن نظری فولاد",
  },
  sheetCalculator: {
    src: "/images/page-calc-sheet.jpg",
    alt: "محاسبه‌گر تخصصی وزن و قیمت ورق سیاه، روغنی، گالوانیزه، استیل و فلاشینگ",
    caption: "انواع شیت و کویل ورق فولادی نورد گرم، سرد و پوشش‌دار",
  },
  profileCalculator: {
    src: "/images/page-calc-profile.jpg",
    alt: "محاسبه‌گر تخصصی وزن و قیمت قوطی پروفیل ساختمانی، صنعتی، سبک و استیل",
    caption: "مقاطع قوطی و پروفیل مربع و مستطیل در ابعاد و ضخامت‌های متنوع",
  },
  privacy: {
    src: "/images/page-privacy.jpg",
    alt: "حریم خصوصی و حفاظت از اطلاعات استعلام مشتریان در وب‌سایت آهن آگرین",
    caption: "سیاست حفظ اطلاعات تماس و سفارش‌های مشتریان در آهن آگرین",
  },
  terms: {
    src: "/images/page-terms.jpg",
    alt: "قوانین و شرایط فروش، استعلام قیمت، باسکول و ارسال بار در آهن آگرین",
    caption: "ضوابط شفاف معامله، تلرانس وزن و تحویل سفارش‌های فولادی",
  },
} as const satisfies Record<string, MediaDescriptor>;
