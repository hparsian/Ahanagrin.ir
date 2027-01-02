/**
 * نگاشت انحصاری و یکتا برای تمام تصاویر واقعی سایت (دقیقاً ۳۰ فایل غیرتکراری در public/images/).
 * هیچ تصویر واقعی در کل صفحات، دسته‌ها، محصولات، مقالات و صفحات فرود بیش از یک‌بار استفاده نمی‌شود.
 * اقلام فرعی بدون تصویر واقعی انحصاری، از ترسیم هندسی فنی (CAD SVG) استفاده می‌کنند.
 */

export type MediaDescriptor = {
  src: string;
  alt: string;
  caption?: string;
};

export type OptionalMediaDescriptor = {
  src: string | null;
  alt: string;
  caption?: string;
  visualKind?: string;
};

/** نگاشت انحصاری و یکتا برای تمام تصاویر واقعی سایت (۱۷۶ فایل غیرتکراری در public/images/). */
export const EXCLUSIVE_PHOTO_SRCS = new Set<string>([
  "/images/page-home.jpg",
  "/images/page-about-dispatch.jpg",
  "/images/page-warehouse-bay.jpg",
  "/images/page-products-catalog.jpg",
  "/images/hero-steel-warehouse.jpg",
  "/images/hero-stainless-gallery.jpg",
  "/images/hero-structural-yard.jpg",
  "/images/cat-industrial-profile.jpg",
  "/images/cat-box-profile.jpg",
  "/images/cat-black-sheet.jpg",
  "/images/cat-oiled-sheet.jpg",
  "/images/cat-galvanized-sheet.jpg",
  "/images/cat-color-sheet.jpg",
  "/images/cat-ibeam.jpg",
  "/images/cat-rebar.jpg",
  "/images/cat-angle-channel.jpg",
  "/images/cat-steel-pipe.jpg",
  "/images/cat-stainless-sheet.jpg",
  "/images/cat-flashing-sheet.jpg",
  "/images/cat-stainless-profile.jpg",
  "/images/cat-deck-sheet.jpg",
  "/images/cat-shear-stud.jpg",
  "/images/prod-box-40x40-t2.jpg",
  "/images/prod-black-sheet-t10.jpg",
  "/images/prod-black-sheet-t2.jpg",
  "/images/prod-oiled-sheet-t1.jpg",
  "/images/prod-galv-sheet-t05.jpg",
  "/images/prod-ibeam-ipe140.jpg",
  "/images/prod-door-window-frame.jpg",
  "/images/prod-stainless-304.jpg",
  "/images/prod-angle-50x50.jpg",
  "/images/prod-deck-roof.jpg",
  "/images/prod-deck-pour.jpg",
  "/images/prod-stud-ferrule.jpg",
  "/images/prod-stud-row.jpg",
  "/images/prod-stud-welding.jpg",
  "/images/art-box-thickness.jpg",
  "/images/art-sheet-comparison.jpg",
  "/images/art-stahl-scale.jpg",
  "/images/art-steel-standards.jpg",
  "/images/art-door-window-profiles.jpg",
  "/images/art-stainless-grades.jpg",
  "/images/art-profile-types.jpg",
  "/images/art-roofing-flashing.jpg",
  "/images/art-weight-calc.jpg",
  "/images/page-prices-board.jpg",
  "/images/page-blog-engineering.jpg",
  "/images/prod-black-sheet-t6.jpg",
  "/images/prod-box-50x50-t2.jpg",
  "/images/prod-box-80x40-t3.jpg",
  "/images/prod-building-20x20-t15.jpg",
  "/images/prod-channel-10.jpg",
  "/images/prod-color-sheet-white.jpg",
  "/images/prod-flashing-sheet.jpg",
  "/images/prod-galv-sheet-t1.jpg",
  "/images/prod-ibeam-ipb200.jpg",
  "/images/prod-ibeam-ipe200.jpg",
  "/images/prod-industrial-40x40-t25.jpg",
  "/images/prod-light-tube-20x20.jpg",
  "/images/prod-oiled-sheet-t2.jpg",
  "/images/prod-pipe-seamless-4in.jpg",
  "/images/prod-pipe-welded-2in.jpg",
  "/images/prod-rebar-12-a2.jpg",
  "/images/prod-rebar-16-a3.jpg",
  "/images/prod-roof-sheet-colored.jpg",
  "/images/prod-stainless-201-tube.jpg",
  "/images/prod-stainless-304-tube.jpg",
  "/images/prod-stainless-316-tube.jpg",
  "/images/prod-stainless-430-sheet.jpg",
  "/images/prod-stainless-decor-sheet.jpg",
  "/images/prod-stainless-gold-tube.jpg",
  "/images/lp-kharid-profile.jpg",
  "/images/lp-gheymat-profile.jpg",
  "/images/lp-gheymat-ghooti.jpg",
  "/images/lp-profile-sanati.jpg",
  "/images/lp-profile-sakhtemani.jpg",
  "/images/lp-kharid-varagh-siah.jpg",
  "/images/lp-gheymat-varagh-siah.jpg",
  "/images/lp-varagh-roghani.jpg",
  "/images/lp-varagh-galvanize.jpg",
  "/images/lp-varagh-rangi.jpg",
  "/images/lp-vazn-profile.jpg",
  "/images/lp-mohasebe-vazn-varagh.jpg",
  "/images/lp-jadval-vazn.jpg",
  "/images/lp-tafavot-profile.jpg",
  "/images/lp-estandard-foolad.jpg",
  "/images/lp-rahnama-kharid.jpg",
  "/images/lp-gheymat-varagh-fooladi.jpg",
  "/images/lp-varagh-asidshooyi.jpg",
  "/images/lp-varagh-ajdar.jpg",
  "/images/lp-profile-mobli.jpg",
  "/images/lp-profile-galvanize.jpg",
  "/images/lp-profile-z.jpg",
  "/images/lp-varagh-estil.jpg",
  "/images/lp-varagh-flashing.jpg",
  "/images/lp-varagh-shirvani.jpg",
  "/images/lp-profile-sabok.jpg",
  "/images/lp-profile-dar-panjere.jpg",
  "/images/lp-profile-estil.jpg",
  "/images/lp-profile-estil-decor.jpg",
  "/images/lp-gheymat-tirahan.jpg",
  "/images/lp-gheymat-milgerd.jpg",
  "/images/lp-nabshi-navdani.jpg",
  "/images/lp-loole-fooladi.jpg",
  "/images/art-zinc-mass.jpg",
  "/images/art-rebar-tag.jpg",
  "/images/art-channel-series.jpg",
  "/images/art-plate-flatness.jpg",
  "/images/art-profile-pmi.jpg",
  "/images/art-coil-length.jpg",
  "/images/art-deck-order.jpg",
  "/images/art-tube-fit.jpg",
  "/images/art-miter-frame.jpg",
  "/images/art-pack69.jpg",
  "/images/art-bush68.jpg",
  "/images/art-nut67.jpg",
  "/images/art-plug66.jpg",
  "/images/art-rain65.jpg",
  "/images/art-hard64.jpg",
  "/images/art-round63.jpg",
  "/images/art-cam62.jpg",
  "/images/art-rem61.jpg",
  "/images/art-punch60.jpg",
  "/images/art-vent59.jpg",
  "/images/art-seam58.jpg",
  "/images/art-roofpin.jpg",
  "/images/art-peel.jpg",
  "/images/art-yield.jpg",
  "/images/art-duplex.jpg",
  "/images/art-itp.jpg",
  "/images/art-prep.jpg",
  "/images/art-pour.jpg",
  "/images/art-sonic.jpg",
  "/images/art-tensile.jpg",
  "/images/art-burr.jpg",
  "/images/art-dew.jpg",
  "/images/art-average.jpg",
  "/images/art-axis.jpg",
  "/images/art-trace.jpg",
  "/images/art-litres.jpg",
  "/images/art-ctl.jpg",
  "/images/art-oval.jpg",
  "/images/art-flange.jpg",
  "/images/art-kerf.jpg",
  "/images/art-gloss.jpg",
  "/images/art-film.jpg",
  "/images/art-grade-change.jpg",
  "/images/art-basket.jpg",
  "/images/art-packing.jpg",
  "/images/art-slit.jpg",
  "/images/art-radius.jpg",
  "/images/art-galvanic.jpg",
  "/images/art-gauge.jpg",
  "/images/art-quote-cost.jpg",
  "/images/art-iron-spots.jpg",
  "/images/art-profile-bow.jpg",
  "/images/art-sheet-square.jpg",
  "/images/art-bent-tube.jpg",
  "/images/art-roof-count.jpg",
  "/images/art-sampling.jpg",
  "/images/art-density.jpg",
  "/images/art-expansion.jpg",
  "/images/art-color-sample.jpg",
  "/images/art-sheet-micrometer.jpg",
  "/images/art-pipe-size.jpg",
  "/images/art-beam-tables.jpg",
  "/images/art-profile-cuts.jpg",
  "/images/art-steel-finishes.jpg",
  "/images/art-bend-blank.jpg",
  "/images/art-sheet-storage.jpg",
  "/images/art-coating-area.jpg",
  "/images/art-weighbridge.jpg",
  "/images/art-sheet-layout.jpg",
  "/images/art-tirahan-milgerd.jpg",
  "/images/art-loole-nabshi.jpg",
  "/images/art-estandard-analiz.jpg",
]);

/** تصاویر انحصاری گالری هیروی صفحهٔ اصلی */
export const HERO_GALLERY_MEDIA: MediaDescriptor[] = [
  {
    src: "/images/hero-steel-warehouse.jpg",
    alt: "نمای داخلی سوله انبار پروفیل و ورق فولادی با بندیل‌های قوطی روی زیرسری چوبی در نور روز",
    caption: "انبار مرکزی پروفیل و ورق",
  },
  {
    src: "/images/hero-stainless-gallery.jpg",
    alt: "پالت‌های ورق استنلس استیل با روکش محافظ آبی و بندیل‌های قوطی و لوله استیل روی قفسه انبار",
    caption: "ورق و پروفیل استیل ضدزنگ",
  },
  {
    src: "/images/hero-structural-yard.jpg",
    alt: "محوطه باز نگهداری تیرآهن IPE، بندیل میلگرد آجدار و لوله فولادی روی زیرسری چوبی با جرثقیل سقفی",
    caption: "تیرآهن، میلگرد و مقاطع سازه‌ای",
  },
];

/** مسیرهای قدیمی یا حذف‌شده که نباید دیگر در سایت نمایش داده شوند. */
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
  if (!url) return false;
  if (LEGACY_SHARED_IMAGES.has(url)) return true;
  if (url.startsWith("/images/") && !EXCLUSIVE_PHOTO_SRCS.has(url)) return true;
  return false;
}

export function resolveStoredMediaUrl(storedUrl: string | null | undefined, uniqueFallback: string): string;
export function resolveStoredMediaUrl(storedUrl: string | null | undefined, uniqueFallback: string | null): string | null;
export function resolveStoredMediaUrl(
  storedUrl: string | null | undefined,
  uniqueFallback: string | null,
): string | null {
  if (!storedUrl || isLegacySharedImage(storedUrl)) return uniqueFallback;
  return storedUrl;
}

/**
 * Retire the pre-replacement description only for the bundled deck photo.
 * Preserve custom admin descriptions and descriptions for uploaded images.
 */
export function resolveCategoryImageAlt(
  resolvedSrc: string | null,
  storedSrc: string | null | undefined,
  storedAlt: string | null | undefined,
  fallbackAlt: string,
): string {
  const alt = storedAlt?.trim();
  if (!alt || resolvedSrc !== storedSrc || !resolvedSrc) return fallbackAlt;
  const isLegacyDeckAlt =
    resolvedSrc === "/images/cat-deck-sheet.jpg" &&
    alt === "ورق عرشه فولادی گالوانیزه پروفیل‌دار دسته‌بندی‌شده در خط فرمینگ";
  return isLegacyDeckAlt ? fallbackAlt : alt;
}

export function resolveOptionalStoredMediaUrl(
  storedUrl: string | null | undefined,
  uniqueFallback: string | null,
  allowedStaticPrefix?: "/images/prod-" | "/images/art-" | "/images/cat-",
): string | null {
  if (!storedUrl || isLegacySharedImage(storedUrl)) return uniqueFallback;
  if (allowedStaticPrefix && storedUrl.startsWith("/images/") && !storedUrl.startsWith(allowedStaticPrefix)) {
    return uniqueFallback;
  }
  return storedUrl;
}

export const CATEGORY_MEDIA_BY_SLUG: Record<string, OptionalMediaDescriptor> = {
  "پروفیل-صنعتی-و-ساختمانی": {
    src: "/images/cat-industrial-profile.jpg",
    alt: "بندیل پروفیل صنعتی و ساختمانی فولادی در کنار میز برش و کنترل ابعادی آهن آگرین",
    caption: "پروفیل‌های صنعتی و ساختمانی با ضخامت کنترل‌شده در انبار آهن آگرین",
  },
  "ورق-عرشه-فولادی": {
    src: "/images/cat-deck-sheet.jpg",
    alt: "ورق‌های عرشه فولادی گالوانیزهٔ ذوزنقه‌ای روی هم چیده شده‌اند",
    caption: "ورق‌های عرشه فولادی گالوانیزه با پروفیل ذوزنقه‌ای برای سقف مرکب",
    visualKind: "sheet",
  },
  "گل-میخ-و-برش-گیر": {
    src: "/images/cat-shear-stud.jpg",
    alt: "گل‌میخ‌های برش‌گیر عرشه فولادی همراه با فرول سرامیکی",
    caption: "گل‌میخ برش‌گیر (استاد بولت) با فرول سرامیکی برای اتصال برشی سقف مرکب",
    visualKind: "stud",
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
    alt: "ورق گالوانیزه و رنگی خم‌کاری‌شده با دستگاه CNC برای تولید فلاشینگ دیوار و بام",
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
  stud: "گل-میخ-و-برش-گیر",
};

export function getCategoryImage(iconKey?: string | null, slug?: string | null): OptionalMediaDescriptor {
  if (slug && CATEGORY_MEDIA_BY_SLUG[slug]) {
    return CATEGORY_MEDIA_BY_SLUG[slug];
  }
  const mappedSlug = iconKey ? CATEGORY_ICON_TO_SLUG[iconKey] : undefined;
  if (mappedSlug && CATEGORY_MEDIA_BY_SLUG[mappedSlug]) {
    return CATEGORY_MEDIA_BY_SLUG[mappedSlug];
  }
  return CATEGORY_MEDIA_BY_SLUG["پروفیل-صنعتی-و-ساختمانی"];
}

/** محصولات منتخب دارای عکس واقعی انحصاری هستند؛ سایر محصولات از ترسیم مهندسی مقطع استفاده می‌کنند. */
export const PRODUCT_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "قوطی-پروفیل-80x40-ضخامت-3": {
    src: "/images/prod-box-80x40-t3.jpg",
    alt: "بندیل قوطی پروفیل مستطیل ۸۰×۴۰ ضخامت ۳ میلی‌متر بسته‌شده با تسمه فولادی (تصویر نمایشی)",
  },
  "پروفیل-صنعتی-40x40-ضخامت-25": {
    src: "/images/prod-industrial-40x40-t25.jpg",
    alt: "دسته پروفیل صنعتی مربع ۴۰×۴۰ ضخامت ۲٫۵ میلی‌متر روی تیرک چوبی (تصویر نمایشی)",
  },
  "پروفیل-ساختمانی-20x20-ضخامت-15": {
    src: "/images/prod-building-20x20-t15.jpg",
    alt: "بندیل پروفیل ساختمانی ۲۰×۲۰ ضخامت ۱٫۵ میلی‌متر با نمای مقطع مربع (تصویر نمایشی)",
  },
  "ورق-سیاه-ضخامت-6": {
    src: "/images/prod-black-sheet-t6.jpg",
    alt: "پلیت‌های ورق سیاه نورد گرم ضخامت ۶ میلی‌متر با پوستهٔ اکسیدی روی چوب (تصویر نمایشی)",
  },
  "ورق-روغنی-ضخامت-2": {
    src: "/images/prod-oiled-sheet-t2.jpg",
    alt: "بستهٔ ورق روغنی سردنورد ضخامت ۲ میلی‌متر با سطح صاف و براق (تصویر نمایشی)",
  },
  "ورق-گالوانیزه-ضخامت-1": {
    src: "/images/prod-galv-sheet-t1.jpg",
    alt: "ورق گالوانیزه ضخامت ۱ میلی‌متر با گل‌های کریستالی روی پالت (تصویر نمایشی)",
  },
  "ورق-رنگی-ضخامت-05-سفید": {
    src: "/images/prod-color-sheet-white.jpg",
    alt: "ورق رنگی سفید ضخامت ۰٫۵ با فیلم محافظ برگشته در گوشه (تصویر نمایشی)",
  },
  "تیرآهن-ipe-200": {
    src: "/images/prod-ibeam-ipe200.jpg",
    alt: "شاخه‌های تیرآهن IPE ۲۰۰ کنار هم با نمای مقطع I در محوطهٔ آهن (تصویر نمایشی)",
  },
  "میلگرد-آجدار-16-a3": {
    src: "/images/prod-rebar-16-a3.jpg",
    alt: "بندیل میلگرد آجدار ۱۶ گرید A3 بسته‌شده با سیم از نمای سر شاخه (تصویر نمایشی)",
  },
  "میلگرد-آجدار-12-a2": {
    src: "/images/prod-rebar-12-a2.jpg",
    alt: "شاخه‌های بلند میلگرد آجدار ۱۲ گرید A2 بسته‌شده روی تیرک چوبی (تصویر نمایشی)",
  },
  "ناودانی-10": {
    src: "/images/prod-channel-10.jpg",
    alt: "چند شاخه ناودانی ۱۰ (UNP 100) کنار هم با دهانهٔ U رو به بالا (تصویر نمایشی)",
  },
  "لوله-درزدار-2-اینچ": {
    src: "/images/prod-pipe-welded-2in.jpg",
    alt: "بندیل لوله درزدار سیاه ۲ اینچ از نمای سر لوله‌ها (تصویر نمایشی)",
  },
  "لوله-بدون-درز-4-اینچ": {
    src: "/images/prod-pipe-seamless-4in.jpg",
    alt: "لوله‌های بدون درز ۴ اینچ با دیوارهٔ ضخیم روی قفسهٔ چوبی (تصویر نمایشی)",
  },
  "قوطی-پروفیل-50x50-ضخامت-2": {
    src: "/images/prod-box-50x50-t2.jpg",
    alt: "بندیل قوطی پروفیل مربع ۵۰×۵۰ ضخامت ۲ میلی‌متر روی پالت (تصویر نمایشی)",
  },
  "تیرآهن-ipb-200": {
    src: "/images/prod-ibeam-ipb200.jpg",
    alt: "تیرآهن بال‌پهن IPB ۲۰۰ با مقطع H روی تیرک‌های چوبی (تصویر نمایشی)",
  },
  "ورق-استیل-430-بگیر": {
    src: "/images/prod-stainless-430-sheet.jpg",
    alt: "ورق استیل ۴۳۰ ضخامت ۰٫۸ با فیلم آبی محافظ و سطح خش‌دار (تصویر نمایشی)",
  },
  "ورق-استیل-دکوراتیو": {
    src: "/images/prod-stainless-decor-sheet.jpg",
    alt: "ورق استیل دکوراتیو آینه‌ای و خش‌دار کنار هم با بازتاب نور (تصویر نمایشی)",
  },
  "ورق-فلاشینگ-نما-و-دیوار": {
    src: "/images/prod-flashing-sheet.jpg",
    alt: "پروفیل‌های خم‌شدهٔ ورق فلاشینگ گالوانیزه برای نما و دیوار (تصویر نمایشی)",
  },
  "ورق-شیروانی-گالوانیزه-رنگی-6-متری": {
    src: "/images/prod-roof-sheet-colored.jpg",
    alt: "ورق شیروانی ذوزنقه‌ای رنگی قرمز و طوسی ۶ متری روی پالت (تصویر نمایشی)",
  },
  "پروفیل-استیل-304-نگیر": {
    src: "/images/prod-stainless-304-tube.jpg",
    alt: "بندیل پروفیل استیل ۳۰۴ نگیر با سطح ساتن روشن (تصویر نمایشی)",
  },
  "پروفیل-استیل-201-اقتصادی": {
    src: "/images/prod-stainless-201-tube.jpg",
    alt: "دستهٔ کوچک پروفیل استیل ۲۰۱ در دو سایز روی میز کار (تصویر نمایشی)",
  },
  "پروفیل-استیل-316-ضداسید": {
    src: "/images/prod-stainless-316-tube.jpg",
    alt: "دستهٔ پروفیل استیل ۳۱۶ ضداسید با سطح براشد روی پالت (تصویر نمایشی)",
  },
  "پروفیل-استیل-دکوراتیو-طلایی": {
    src: "/images/prod-stainless-gold-tube.jpg",
    alt: "پروفیل استیل دکوراتیو طلایی PVD کنار پروفیل‌های خش‌دار نقره‌ای (تصویر نمایشی)",
  },
  "پروفیل-سبک-20x20-ضخامت-09": {
    src: "/images/prod-light-tube-20x20.jpg",
    alt: "بندیل قوطی و پروفیل سبک ۲۰×۲۰ ضخامت ۰٫۹ روی قفسه (تصویر نمایشی)",
  },
  "قوطی-پروفیل-40x40-ضخامت-2": {
    src: "/images/prod-box-40x40-t2.jpg",
    alt: "بندیل قوطی پروفیل ۴۰×۴۰ ضخامت ۲ میلی‌متر ساختمانی شاخه ۶ متری در انبار آهن آگرین",
  },
  "ورق-سیاه-ضخامت-10": {
    src: "/images/prod-black-sheet-t10.jpg",
    alt: "پلیت و ورق سیاه صنعتی ضخامت ۱۰ میلی‌متر ویژهٔ بیس‌پلیت و سازه‌های سنگین",
  },
  "ورق-سیاه-ضخامت-2-عرض-1250": {
    src: "/images/prod-black-sheet-t2.jpg",
    alt: "شیت ورق سیاه ضخامت ۲ میلی‌متر عرض ۱۲۵۰ و ورق آجدار در کنار هم در انبار آهن آگرین",
  },
  "ورق-روغنی-ضخامت-1": {
    src: "/images/prod-oiled-sheet-t1.jpg",
    alt: "ورق روغنی سردنورد ضخامت ۱ میلی‌متر گرید ST12 صیقلی و بدون موج",
  },
  "ورق-گالوانیزه-ضخامت-05": {
    src: "/images/prod-galv-sheet-t05.jpg",
    alt: "کویل و شیت ورق گالوانیزه ضخامت ۰٫۵ میلی‌متر روی‌اندود ویژهٔ کانال‌سازی و سقف",
  },
  "تیرآهن-ipe-140": {
    src: "/images/prod-ibeam-ipe140.jpg",
    alt: "تیرآهن بال‌موازی IPE سایز ۱۴۰ استاندارد ۱۲ متری آمادهٔ بارگیری از انبار",
  },
  "پروفیل-درب-و-پنجره-لنگه-و-چهارچوب": {
    src: "/images/prod-door-window-frame.jpg",
    alt: "پروفیل درب و پنجره کلافی، فرانسوی، مکزیکی و لنگه ۵۰×۳۰ در شاخه ۶ متری",
  },
  "ورق-استیل-304-نگیر": {
    src: "/images/prod-stainless-304.jpg",
    alt: "پالت چوبی ورق استنلس استیل ۳۰۴ نگیر خش‌دار با روکش محافظ آبی‌رنگ در فضای انبار",
  },
  "نبشی-50x50-ضخامت-5": {
    src: "/images/prod-angle-50x50.jpg",
    alt: "نبشی فولادی ۵۰×۵۰ ضخامت ۵ میلی‌متر و ناودانی فابریک با پلاک کارخانه روی قفسه انبار",
  },
};

export function getProductMedia(product: {
  slug: string;
  name: string;
  category?: { slug?: string | null; iconKey?: string | null; name?: string | null } | null;
  image?: { url: string; alt: string } | null;
}): OptionalMediaDescriptor {
  const preset = PRODUCT_MEDIA_BY_SLUG[product.slug];
  const visualKind = product.category?.iconKey || "profile";
  const resolvedUrl = resolveOptionalStoredMediaUrl(product.image?.url, preset?.src ?? null, "/images/prod-");
  if (resolvedUrl) {
    return {
      src: resolvedUrl,
      alt: product.image?.alt?.trim() || preset?.alt || product.name,
      visualKind,
    };
  }
  return {
    src: null,
    alt: `${product.name} — ترسیم مهندسی و مشخصات فنی در انبار آهن آگرین`,
    visualKind,
  };
}

/** مقالات منتخب دارای عکس واقعی انحصاری هستند؛ سایر مقالات از ترسیم فنی اختصاصی استفاده می‌کنند. */
export const ARTICLE_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "پوشش-روی-ورق-گالوانیزه": {
    src: "/images/art-zinc-mass.jpg",
    alt: "ضخامت‌سنج پوشش روی سطح تخت ورق گالوانیزه در انبار",
    caption: "تصویرسازی کنترل موضعی ضخامت روی در بخش تخت ورق",
  },
  "پلاک-بندیل-و-گواهی-میلگرد": {
    src: "/images/art-rebar-tag.jpg",
    alt: "پلاک زرد متصل به بندیل میلگرد آجدار در محوطه انبار",
    caption: "تصویرسازی محل نصب پلاک روی بندیل میلگرد",
  },
  "تفاوت-ناودانی-upn-و-upe": {
    src: "/images/art-channel-series.jpg",
    alt: "نمای انتهای دو ناودانی فولادی روی زیرسری چوبی",
    caption: "تصویرسازی مقاطع باز فولادی، بدون مقیاس",
  },
  "کنترل-تختی-و-موج-ورق": {
    src: "/images/art-plate-flatness.jpg",
    alt: "خط‌کش صافی و فیلر تیغه‌ای روی سطح ورق سیاه در کارگاه",
    caption: "تصویرسازی ابزار بررسی فاصله زیر خط‌کش صافی",
  },
  "تشخیص-گرید-پروفیل-استیل": {
    src: "/images/art-profile-pmi.jpg",
    alt: "دو دسته پروفیل استیل مربع با برچسب جدا روی میز بازرسی",
    caption: "تصویرسازی تفکیک پروفیل‌های استیل پیش از بررسی جنس",
  },
  "محاسبه-طول-رول-ورق": {
    src: "/images/art-coil-length.jpg",
    alt: "نمای چشمی و لایه‌های رول ورق فولادی روی پایه انبار",
    caption: "تصویرسازی قطر داخلی و بیرونی کلاف ورق فولادی",
  },
  "متره-ورق-عرشه-و-گل-میخ": {
    src: "/images/art-deck-order.jpg",
    alt: "دسته ورق عرشه فولادی با مقطع ذوزنقه‌ای روی زیرسری چوبی",
    caption: "تصویرسازی ورق‌های عرشه پیش از تفکیک بر اساس طول برش",
  },
  "قوطی-داخل-قوطی": {
    src: "/images/art-tube-fit.jpg",
    alt: "نمونه قرارگیری قوطی مربع کوچک در پروفیل بزرگ‌تر روی میز کارگاه",
    caption: "تصویرسازی دو مقطع کشویی، بدون مقیاس",
  },
  "محاسبه-برش-فارسی-بر-پروفیل": {
    src: "/images/art-miter-frame.jpg",
    alt: "گوشه فارسی‌بر قاب طلایی خش‌دار کنار گونیای فلزی",
    caption: "تصویرسازی خط اتصال دو پروفیل با برش ۴۵ درجه",
  },
  "پکینگ-لیست-پروفیل": {
    src: "/images/art-pack69.jpg",
    alt: "سه بسته قوطی استیل با برچسب مجزا و محافظ گوشه کنار فهرست بار",
    caption: "تصویرسازی بسته‌بندی پروفیل",
  },
  "بوش-پیچ-عبوری-قوطی-پروفیل": {
    src: "/images/art-bush68.jpg",
    alt: "قوطی سوراخ‌کاری شده کنار بوش فولادی، پیچ عبوری، واشر و مهره",
    caption: "تصویرسازی اجزای اتصال پیچ عبوری",
  },
  "انتخاب-مهره-پرچی-قوطی-پروفیل": {
    src: "/images/art-nut67.jpg",
    alt: "مهره پرچی نصب شده روی وجه قوطی مستطیلی و سه مهره رزوه‌دار کنار آن",
    caption: "تصویرسازی نصب مهره پرچی",
  },
  "انتخاب-سایز-درپوش-قوطی-پروفیل": {
    src: "/images/art-plug66.jpg",
    alt: "درپوش پره‌دار مشکی کنار دهانه باز و بسته دو قوطی فولادی",
    caption: "تصویرسازی درپوش داخلی پروفیل",
  },
  "محاسبه-دبی-آب-باران-سقف-شیروانی": {
    src: "/images/art-rain65.jpg",
    alt: "جریان باران از لبه ورق شیروانی آبی به آبروی فلزی کنار سوله",
    caption: "تصویرسازی جریان باران روی شیروانی",
  },
  "خواندن-گزارش-سختی-سنجی-فولاد": {
    src: "/images/art-hard64.jpg",
    alt: "نوک دستگاه سختی‌سنج بالای نمونه فولادی در کنار مقطع قوطی",
    caption: "تصویرسازی آزمون سختی فولاد",
  },
  "گرد-کردن-وزن-فاکتور-آهن": {
    src: "/images/art-round63.jpg",
    alt: "ماشین حساب و برگه محاسبه وزن کنار ورق فولادی و قوطی",
    caption: "تصویرسازی محاسبه وزن فاکتور آهن",
  },
  "کنترل-قوس-جانبی-نوار-ورق": {
    src: "/images/art-cam62.jpg",
    alt: "نوار فولادی کنار مرجع مستقیم روی میز بازرسی کلاف",
    caption: "تصویرسازی کنترل راستای نوار ورق",
  },
  "خرید-ته-ورق-و-باقیمانده-برش": {
    src: "/images/art-rem61.jpg",
    alt: "ته‌ورق ال شکل در کنار تکه‌های برچسب‌دار فولادی و خط‌کش",
    caption: "تصویرسازی باقیمانده قابل استفاده ورق",
  },
  "نقشه-پانچ-پروفیل": {
    src: "/images/art-punch60.jpg",
    alt: "ردیف سوراخ‌های جان پروفیل گالوانیزه کنار کولیس و نقشه",
    caption: "تصویرسازی کنترل پانچ پروفیل",
  },
  "سوراخ-تهویه-گالوانیزه-گرم": {
    src: "/images/art-vent59.jpg",
    alt: "بازشوی نزدیک صفحه پای قوطی فولادی با پوشش روی",
    caption: "تصویرسازی پایه گالوانیزه برای معرفی بازشو",
  },
  "درز-جوش-قوطی-پروفیل": {
    src: "/images/art-seam58.jpg",
    alt: "نمای دهانه قوطی فولادی و برجستگی طولی درز در سطح داخلی",
    caption: "تصویرسازی محل درز تولید قوطی",
  },
  "محاسبه-تعداد-پیچ-شیروانی": {
    src: "/images/art-roofpin.jpg",
    alt: "پیچ‌های سرمته‌ای واشردار در چند طول روی ورق شیروانی",
    caption: "تصویرسازی پیچ‌های پوشش سقف",
  },
  "فیلم-محافظ-استیل": {
    src: "/images/art-peel.jpg",
    alt: "بلند کردن گوشه فیلم آبی محافظ از روی ورق استیل خش‌دار",
    caption: "تصویرسازی جداسازی فیلم موقت استیل",
  },
  "هزینه-هر-قطعه-سالم": {
    src: "/images/art-yield.jpg",
    alt: "قطعات فولادی سوراخ‌دار کنار باقیمانده ورق برش خورده",
    caption: "تصویرسازی قطعات سالم و پرت برش",
  },
  "رنگ-روی-گالوانیزه": {
    src: "/images/art-duplex.jpg",
    alt: "نمونه ورق گالوانیزه براق، مات و رنگ‌شده کنار غلتک",
    caption: "تصویرسازی نمونه‌های رنگ روی گالوانیزه",
  },
  "برنامه-بازرسی-و-آزمون-فولاد": {
    src: "/images/art-itp.jpg",
    alt: "فرم بازرسی و کولیس کنار تیر فولادی در کارگاه",
    caption: "تصویرسازی ثبت کنترل قطعه در کارگاه",
  },
  "آماده-سازی-سطح-فولاد-قبل-از-رنگ": {
    src: "/images/art-prep.jpg",
    alt: "سه نمونه ورق فولادی زنگ‌زده، برس‌خورده و تمیزشده با پاشش ساینده",
    caption: "تصویرسازی مراحل آماده‌سازی فولاد",
  },
  "حجم-بتن-عرشه-فولادی": {
    src: "/images/art-pour.jpg",
    alt: "مقطع ذوزنقه‌ای عرشه گالوانیزه کنار شبکه میلگرد و بتن تازه",
    caption: "تصویرسازی شیارهای سقف عرشه پیش از پوشاندن با بتن",
  },
  "ضخامت-سنجی-اولتراسونیک-لوله": {
    src: "/images/art-sonic.jpg",
    alt: "پراب ضخامت‌سنج اولتراسونیک روی ژل تماس لوله فولادی",
    caption: "تصویرسازی سنجش ضخامت دیواره از بیرون لوله",
  },
  "خواندن-گزارش-آزمون-کشش-فولاد": {
    src: "/images/art-tensile.jpg",
    alt: "نمونه تخت فولادی سالم و شکسته پس از آزمون کشش کنار کولیس",
    caption: "تصویرسازی نمونه کشش پیش و پس از شکست",
  },
  "پلیسه-گیری-ورق": {
    src: "/images/art-burr.jpg",
    alt: "مقایسه سوراخ دارای پلیسه با دهانه پرداخت‌شده روی دو ورق فولادی",
    caption: "تصویرسازی تفاوت لبه خام و پرداخت‌شده",
  },
  "عرق-کردن-سقف-فلزی": {
    src: "/images/art-dew.jpg",
    alt: "قطره‌های آب روی سطح زیرین ورق گالوانیزه ذوزنقه‌ای سقف سوله",
    caption: "تصویرسازی میعان روی ورق سقف",
  },
  "میانگین-موزون-قیمت-خرید-آهن": {
    src: "/images/art-average.jpg",
    alt: "ماشین حساب و دو رسید روی میز انبار ورق فولادی",
    caption: "تصویرسازی محاسبه بهای خرید چند محموله",
  },
  "ممان-اینرسی-و-مدول-مقطع": {
    src: "/images/art-axis.jpg",
    alt: "نمای جان و بال دو تیرآهن کنار خط‌کش فلزی",
    caption: "تصویرسازی مقطع تیرآهن برای مقایسه محورها",
  },
  "ردیابی-شماره-ذوب-ورق": {
    src: "/images/art-trace.jpg",
    alt: "دو دسته ورق برش‌خورده با شناسه گچی و برچسب زرد",
    caption: "تصویرسازی تفکیک قطعات برش‌خورده",
  },
  "محاسبه-مصرف-رنگ-آهن": {
    src: "/images/art-litres.jpg",
    alt: "قوطی آستر قرمز کنار پروفیل خام و رنگ‌شده و متر",
    caption: "تصویرسازی برآورد آستر برای قوطی فولادی",
  },
  "برش-رول-به-شیت": {
    src: "/images/art-ctl.jpg",
    alt: "دسته شیت فولادی روی میز خروجی خط برش عرضی",
    caption: "تصویرسازی خط تبدیل کلاف به ورق تخت",
  },
  "بیضی-شدن-لوله": {
    src: "/images/art-oval.jpg",
    alt: "دهانه دو لوله فولادی کنار کولیس روی میز بازرسی",
    caption: "تصویرسازی بررسی گردی دهانه لوله",
  },
  "حداقل-طول-لبه-خم": {
    src: "/images/art-flange.jpg",
    alt: "نمونه ورق با لبه کوتاه خم‌شده کنار قالب شیاردار",
    caption: "تصویرسازی لبه خم و قالب زیرین",
  },
  "عرض-شیار-برش": {
    src: "/images/art-kerf.jpg",
    alt: "سوراخ گرد ورق فولادی و دیسک برش‌خورده کنار کولیس",
    caption: "تصویرسازی اندازه‌گیری شیار برش",
  },
  "براقیت-ورق-رنگی": {
    src: "/images/art-gloss.jpg",
    alt: "براقیت‌سنج روی ورق سبزآبی کنار نمونه مات و استیل",
    caption: "تصویرسازی سنجش بازتاب ورق رنگی",
  },
  "ضخامت-رنگ-خشک": {
    src: "/images/art-film.jpg",
    alt: "پروب ضخامت‌سنج روی ورق فولادی آبی",
    caption: "تصویرسازی کنترل ضخامت رنگ خشک",
  },
  "جایگزینی-گرید-فولاد": {
    src: "/images/art-grade-change.jpg",
    alt: "دو نمونه ورق ضخیم فولادی کنار کولیس و مدارک فنی",
    caption: "تصویرسازی مقایسه مدارک دو گرید فولادی",
  },
  "شاخص-قیمت-سبد-آهن": {
    src: "/images/art-basket.jpg",
    alt: "ماشین حساب و نمودار هزینه کنار نمونه پروفیل و ورق",
    caption: "تصویرسازی مقایسه هزینه سبد ثابت آهن",
  },
  "پکینگ-لیست-آهن-آلات": {
    src: "/images/art-packing.jpg",
    alt: "فهرست بسته‌ها روی ورق کنار بندیل‌های قوطی فولادی",
    caption: "تصویرسازی کنترل فهرست بار آهن",
  },
  "نواربری-رول-ورق": {
    src: "/images/art-slit.jpg",
    alt: "کلاف‌های باریک ورق فولادی کنار هم روی محور افقی",
    caption: "تصویرسازی کلاف‌های خروجی نواربری",
  },
  "شعاع-گوشه-قوطی": {
    src: "/images/art-radius.jpg",
    alt: "نمای انتهای دو قوطی فولادی با گوشه‌های گرد",
    caption: "تصویرسازی مقایسه شعاع گوشه دو مقطع",
  },
  "خوردگی-گالوانیکی-فلزات": {
    src: "/images/art-galvanic.jpg",
    alt: "پیچ و واشر روی ورق گالوانیزه خیس",
    caption: "تصویرسازی اتصال فلزی در معرض رطوبت",
  },
  "تبدیل-گیج-ورق-به-میلیمتر": {
    src: "/images/art-gauge.jpg",
    alt: "گیج گرد شیاردار کنار ورق‌های آبی و قوطی فولادی",
    caption: "تصویرسازی ابزار بررسی ضخامت ورق",
  },
  "مقایسه-پیش-فاکتور-آهن": {
    src: "/images/art-quote-cost.jpg",
    alt: "ماشین حساب و دو برگه استعلام کنار قوطی برش‌خورده و فلاشینگ",
    caption: "تصویرسازی مقایسه هزینه خرید و ساخت قطعات آهنی",
  },
  "لکه-زنگ-روی-استیل": {
    src: "/images/art-iron-spots.jpg",
    alt: "لکه‌های ریز نارنجی روی وجه خش‌دار پروفیل استیل کنار پارچه سفید",
    caption: "تصویرسازی لکه سطحی روی استیل پیش از بررسی",
  },
  "کنترل-تاب-و-پیچش-پروفیل": {
    src: "/images/art-profile-bow.jpg",
    alt: "خط‌کش صلب روی قوطی فولادی و فیلر روی میز بازرسی",
    caption: "تصویرسازی کنترل راستایی شاخه پروفیل",
  },
  "کنترل-گونیا-بودن-ورق": {
    src: "/images/art-sheet-square.jpg",
    alt: "گونیای فلزی و متر روی قطر ورق فولادی مستطیلی",
    caption: "تصویرسازی کنترل لبه و قطر شیت فولادی",
  },
  "محاسبه-طول-قوطی-خم": {
    src: "/images/art-bent-tube.jpg",
    alt: "قوطی فولادی با دو خم قوسی و پایه‌های موازی کنار کولیس",
    caption: "تصویرسازی قاب یکپارچه با دو گوشه گرد",
  },
  "محاسبه-تعداد-ورق-شیروانی": {
    src: "/images/art-roof-count.jpg",
    alt: "نمای بالای سقف دوشیب سوله با ورق آبی و خط تاج",
    caption: "تصویرسازی جهت ورق‌های پوشش از تاج تا لبه بام",
  },
  "نمونه-برداری-از-بار-آهن": {
    src: "/images/art-sampling.jpg",
    alt: "بندیل‌های قوطی فولادی با برچسب نمونه و فرم بازرسی",
    caption: "تصویرسازی انتخاب نمونه از بار قوطی در انبار",
  },
  "ضخامت-ورق-از-روی-وزن": {
    src: "/images/art-density.jpg",
    alt: "نمونه ورق فولادی روی ترازوی دیجیتال کنار میکرومتر",
    caption: "تصویرسازی توزین نمونه برای بررسی ضخامت متوسط",
  },
  "انبساط-طولی-فولاد": {
    src: "/images/art-expansion.jpg",
    alt: "متر نواری کنار شاخه‌های قوطی فولادی و تیرآهن در آفتاب",
    caption: "تصویرسازی کنترل طول شاخه در محوطه انبار",
  },
  "تطبیق-رنگ-ورق-نما": {
    src: "/images/art-color-sample.jpg",
    alt: "دو نمونه ورق آبی کنار فلاشینگ خم‌خورده و ورق استیل خش‌دار",
    caption: "تصویرسازی مقایسه رنگ پنل و فلاشینگ نما",
  },
  "اندازه-گیری-ضخامت-ورق": {
    src: "/images/art-sheet-micrometer.jpg",
    alt: "میکرومتر خارج‌سنج کنار نمونه‌های ورق فولادی روی میز بازرسی",
    caption: "تصویرسازی ابزار کنترل ضخامت ورق در کارگاه",
  },
  "راهنمای-رده-و-قطر-لوله": {
    src: "/images/art-pipe-size.jpg",
    alt: "دهانه دو لوله فولادی با قطر خارجی مشابه و ضخامت دیواره متفاوت",
    caption: "تصویرسازی تفاوت ضخامت دیواره لوله‌ها، بدون مقیاس",
  },
  "خواندن-جدول-اشتال-تیرآهن": {
    src: "/images/art-beam-tables.jpg",
    alt: "نمای انتهایی سه تیرآهن با عرض بال متفاوت روی زیرسری چوبی",
    caption: "مقایسه شکل جان و بال مقاطع فولادی (تصویرسازی بدون مقیاس)",
  },
  "لیست-برش-پروفیل": {
    src: "/images/art-profile-cuts.jpg",
    alt: "قطعات برش‌خورده قوطی مربع و مستطیل در کنار متر روی میز کار",
    caption: "تفکیک مقاطع پیش از تنظیم لیست برش (تصویرسازی)",
  },
  "راهنمای-پرداخت-سطح-استیل": {
    src: "/images/art-steel-finishes.jpg",
    alt: "چهار نمونه ورق استیل با بازتاب متفاوت از مات تا خش‌دار و آینه‌ای",
    caption: "تفاوت بازتاب نور روی نمونه‌های استیل (تصویرسازی)",
  },
  "محاسبه-طول-گسترده-ورق": {
    src: "/images/art-bend-blank.jpg",
    alt: "نمونه ورق خم‌شده با مقطع ال و یو در کنار کولیس و ورق تخت",
    caption: "بررسی ابعاد قطعه پس از خم‌کاری (تصویرسازی)",
  },
  "نگهداری-ورق-در-انبار": {
    src: "/images/art-sheet-storage.jpg",
    alt: "بسته‌های جداگانه ورق فلزی و ورق آبی روی زیرسری در انبار مسقف",
    caption: "تفکیک بسته‌های ورق در انبار خشک (تصویرسازی)",
  },
  "محاسبه-سطح-رنگ-کاری-آهن": {
    src: "/images/art-coating-area.jpg",
    alt: "پروفیل مستطیلی، لوله و نبشی فولادی با پوشش قرمز در کنار غلتک رنگ",
    caption: "مقایسه شکل مقاطع فولادی پیش از برآورد سطح رنگ‌کاری (تصویرسازی)",
  },
  "خواندن-قبض-باسکول-آهن": {
    src: "/images/art-weighbridge.jpg",
    alt: "کامیون حامل بندیل‌های میلگرد روی سکوی باسکول انبار آهن",
    caption: "توزین محموله میلگرد در محوطه انبار (تصویرسازی)",
  },
  "محاسبه-تعداد-ورق-و-پرت-برش": {
    src: "/images/art-sheet-layout.jpg",
    alt: "متر و مداد روی دسته ورق‌های فولادی در کنار قطعه برش‌خورده",
    caption: "اندازه‌گیری ورق پیش از تهیه نقشه برش (تصویرسازی)",
  },
  "راهنمای-انتخاب-تیرآهن-و-میلگرد": {
    src: "/images/art-tirahan-milgerd.jpg",
    alt: "ستون‌های تیرآهن و قفسهٔ میلگرد در کارگاه ساختمانی پیش از بتن‌ریزی (تصویر نمایشی)",
    caption: "ستون‌های تیرآهن و قفسهٔ میلگرد در کارگاه ساختمانی پیش از بتن‌ریزی",
  },
  "تفاوت-لوله-درزدار-و-مانیسمان-و-نبشی": {
    src: "/images/art-loole-nabshi.jpg",
    alt: "سازهٔ صنعتی با رک لوله، نبشی و ناودانی در کارخانه (تصویر نمایشی)",
    caption: "سازهٔ صنعتی با رک لوله، نبشی و ناودانی در کارخانه",
  },
  "تشخیص-اصالت-استاندارد-و-برگ-آنالیز-فولاد": {
    src: "/images/art-estandard-analiz.jpg",
    alt: "برگ آنالیز روی تخته‌شاسی کنار نمونه‌های فولاد و ذره‌بین (تصویر نمایشی)",
    caption: "برگ آنالیز روی تخته‌شاسی کنار نمونه‌های فولاد و ذره‌بین",
  },
  "راهنمای-انتخاب-ضخامت-قوطی-پروفیل": {
    src: "/images/art-box-thickness.jpg",
    alt: "اندازه‌گیری ضخامت دیواره قوطی پروفیل فولادی با کولیس دقیق مهندسی پیش از خرید",
    caption: "کنترل ضخامت واقعی دیوارهٔ قوطی پروفیل با کولیس دقیق برای تطابق با وزن جدول",
  },
  "تفاوت-ورق-سیاه-روغنی-و-گالوانیزه": {
    src: "/images/art-sheet-comparison.jpg",
    alt: "مقایسه سطح ورق سیاه نورد گرم، ورق روغنی سردنورد و ورق گالوانیزه در سالن فولاد",
    caption: "مقایسهٔ سه سطح پرمصرف ورق سیاه، روغنی صیقلی و گالوانیزهٔ کریستالی در انبار",
  },
  "تفاوت-وزن-جدول-اشتال-و-باسکول": {
    src: "/images/art-stahl-scale.jpg",
    alt: "بارگیری و توزین باسکولی بندیل مقاطع فولادی با جرثقیل سقفی در انبار آهن آگرین",
    caption: "عملیات بارگیری بندیل مقاطع فولادی روی تریلی جهت توزین باسکولی و ارسال",
  },
  "استانداردهای-فولاد-که-باید-بشناسید": {
    src: "/images/art-steel-standards.jpg",
    alt: "نمونه‌های برش‌خورده قوطی پروفیل، نبشی، ورق سیاه و ورق گالوانیزه در کنار متر و دستکش کار روی میز کارگاه",
    caption: "بررسی چشمی و کنترل ابعادی نمونه‌های مقطع و ورق فولادی پیش از تأمین",
  },
  "پروفیل-سبک-و-درب-و-پنجره": {
    src: "/images/art-door-window-profiles.jpg",
    alt: "قفسه نگهداری انواع پروفیل‌های سبک، چهارچوب و درب و پنجره در انبار تخصصی فولاد",
    caption: "انواع مقاطع سبک ساختمانی و پروفیل‌های درب و پنجره مرتب‌شده روی قفسهٔ انبار",
  },
  "تفاوت-استیل-201-304-و-316": {
    src: "/images/art-stainless-grades.jpg",
    alt: "نمونه ورق و پروفیل استیل ۳۰۴ خش‌دار، استیل طلایی آینه‌ای PVD و ورق استیل ۳۱۶ ضدزنگ روی سنگ تیره",
    caption: "مقایسهٔ سطح استیل ۳۰۴ خش‌دار، دکوراتیو طلایی آینه‌ای و ورق ۳۱۶ مقاوم به رطوبت",
  },
  "پروفیل-چیست-انواع-و-کاربرد": {
    src: "/images/art-profile-types.jpg",
    alt: "نمای از بالا شش مقطع برش‌خورده قوطی مربع، مستطیل، سبک، ناودانی، نبشی و پروفیل زد روی کف بتنی",
    caption: "مقاطع پرکاربرد باز و بستهٔ فولادی شامل قوطی، سبک، ناودانی، نبشی و زد در یک نگاه",
  },
  "راهنمای-خرید-ورق-شیروانی-و-فلاشینگ": {
    src: "/images/art-roofing-flashing.jpg",
    alt: "پنل‌های ورق شیروانی ذوزنقه‌ای گالوانیزه و رنگی سبز در کنار قطعات خم‌شده فلاشینگ روی پالت چوبی",
    caption: "ورق شیروانی رنگی و گالوانیزه همراه با قطعات فلاشینگ خم‌کاری‌شده ویژهٔ پوشش بام",
  },
  "محاسبه-وزن-پروفیل-و-ورق": {
    src: "/images/art-weight-calc.jpg",
    alt: "متر فلزی، کولیس برنجی، ورق سردنورد و قوطی پروفیل مربع روی میز مهندسی در کنار نقشه شطرنجی",
    caption: "اندازه‌گیری دقیق طول، عرض و ضخامت ورق و قوطی پیش از محاسبهٔ وزن نظری سفارش",
  },
};

function inferArticleVisualKind(article: { slug: string; cluster?: string | null }): string {
  const s = article.slug;
  const cluster = article.cluster ?? "";
  if (s.includes("استیل")) return "stainless-profile";
  if (s.includes("شیروانی") || s.includes("فلاشینگ")) return "flashing";
  if (s.includes("ورق")) return "sheet";
  if (s.includes("تیرآهن") || s.includes("میلگرد")) return "ibeam";
  if (s.includes("لوله") || s.includes("نبشی")) return "pipe";
  if (s.includes("درب") || s.includes("پنجره")) return "window-profile";
  if (s.includes("ضخامت") || s.includes("پروفیل")) return "hollow";
  if (cluster.includes("ورق")) return "sheet";
  if (cluster.includes("سازه‌ای")) return "ibeam";
  if (cluster.includes("محاسبات")) return "hollow";
  return "profile";
}

export function getArticleMedia(article: {
  slug: string;
  title: string;
  cluster?: string | null;
  coverImageUrl?: string | null;
  coverAlt?: string | null;
}): OptionalMediaDescriptor {
  const preset = ARTICLE_MEDIA_BY_SLUG[article.slug];
  const visualKind = inferArticleVisualKind(article);
  const resolvedUrl = resolveOptionalStoredMediaUrl(article.coverImageUrl, preset?.src ?? null, "/images/art-");
  if (resolvedUrl) {
    return {
      src: resolvedUrl,
      alt: article.coverAlt?.trim() || preset?.alt || article.title,
      caption: preset?.caption || article.title,
      visualKind,
    };
  }
  return {
    src: null,
    alt: `${article.title} — راهنما و ترسیم مهندسی آهن آگرین`,
    caption: `مرجع تخصصی: ${article.title}`,
    visualKind,
  };
}

function inferLandingVisualKind(landing: { slug: string; relatedCategorySlugs?: string[] }): string {
  const s = landing.slug;
  if (s.includes("استیل-دکوراتیو") || s.includes("پروفیل-استیل")) return "stainless-profile";
  if (s.includes("ورق-استیل")) return "stainless-sheet";
  if (s.includes("فلاشینگ") || s.includes("شیروانی")) return "flashing";
  if (s.includes("رنگی")) return "color-sheet";
  if (s.includes("ورق-گالوانیزه")) return "galvanized";
  if (s.includes("گالوانیزه")) return "hollow";
  if (s.includes("روغنی")) return "sheet-oiled";
  if (s.includes("ورق")) return "sheet";
  if (s.includes("درب-و-پنجره")) return "window-profile";
  if (s.includes("قوطی")) return "hollow";
  if (s.includes("نبشی") || s.includes("ناودانی") || s.includes("پروفیل-زد")) return "angle-channel";
  if (s.includes("تیرآهن")) return "ibeam";
  if (s.includes("میلگرد")) return "rebar";
  if (s.includes("لوله")) return "pipe";
  if (s.includes("پروفیل")) return "profile";
  const firstCat = landing.relatedCategorySlugs?.[0];
  if (firstCat && CATEGORY_ICON_TO_SLUG) {
    for (const [iconKey, catSlug] of Object.entries(CATEGORY_ICON_TO_SLUG)) {
      if (catSlug === firstCat) return iconKey;
    }
  }
  return "profile";
}

/** تصاویر نمایشی صفحه‌های فرود (تولید هوش مصنوعی؛ عکس انبار آهن آگرین نیستند). */
export const LANDING_MEDIA_BY_SLUG: Record<string, MediaDescriptor> = {
  "خرید-پروفیل": {
    src: "/images/lp-kharid-profile.jpg",
    alt: "خریدار در حال بررسی بندیل‌های قوطی و پروفیل فولادی در راهروی انبار (تصویر نمایشی)",
  },
  "قیمت-پروفیل": {
    src: "/images/lp-gheymat-profile.jpg",
    alt: "ردیف‌های بندیل قوطی پروفیل روی قفسه در انبار بزرگ آهن (تصویر نمایشی)",
  },
  "قیمت-قوطی-پروفیل": {
    src: "/images/lp-gheymat-ghooti.jpg",
    alt: "نمای نزدیک سر قوطی‌های پروفیل مربع و مستطیل در سایزهای مختلف (تصویر نمایشی)",
  },
  "پروفیل-صنعتی": {
    src: "/images/lp-profile-sanati.jpg",
    alt: "بلند کردن بندیل پروفیل صنعتی سنگین با قلاب جرثقیل و زنجیر (تصویر نمایشی)",
  },
  "پروفیل-ساختمانی": {
    src: "/images/lp-profile-sakhtemani.jpg",
    alt: "قاب جوشکاری‌شده از پروفیل ساختمانی برای نرده و درب روی کف کارگاه (تصویر نمایشی)",
  },
  "خرید-ورق-سیاه": {
    src: "/images/lp-kharid-varagh-siah.jpg",
    alt: "برش ورق سیاه ضخیم با دستگاه پلاسما CNC و جرقه (تصویر نمایشی)",
  },
  "قیمت-ورق-سیاه": {
    src: "/images/lp-gheymat-varagh-siah.jpg",
    alt: "دسته‌های ورق سیاه نورد گرم در ضخامت‌های مختلف روی تیرک چوبی (تصویر نمایشی)",
  },
  "ورق-روغنی": {
    src: "/images/lp-varagh-roghani.jpg",
    alt: "کلاف ورق روغنی سردنورد براق روی گهوارهٔ کلاف (تصویر نمایشی)",
  },
  "ورق-گالوانیزه": {
    src: "/images/lp-varagh-galvanize.jpg",
    alt: "ردیف کلاف‌های ورق گالوانیزه با گل‌های کریستالی در انبار (تصویر نمایشی)",
  },
  "ورق-رنگی": {
    src: "/images/lp-varagh-rangi.jpg",
    alt: "کلاف‌های ورق رنگی آبی، قرمز، سفید و سبز در انبار (تصویر نمایشی)",
  },
  "وزن-پروفیل": {
    src: "/images/lp-vazn-profile.jpg",
    alt: "توزین قوطی پروفیل فولادی روی باسکول صنعتی (تصویر نمایشی)",
  },
  "محاسبه-وزن-ورق": {
    src: "/images/lp-mohasebe-vazn-varagh.jpg",
    alt: "اندازه‌گیری ضخامت لبهٔ ورق فولادی با کولیس دیجیتال و متر (تصویر نمایشی)",
  },
  "جدول-وزن-آهن-آلات": {
    src: "/images/lp-jadval-vazn.jpg",
    alt: "میلگرد، تیرآهن، نبشی و قوطی کنار هم برای مقایسهٔ وزن (تصویر نمایشی)",
  },
  "تفاوت-انواع-پروفیل": {
    src: "/images/lp-tafavot-profile.jpg",
    alt: "نمونه‌های برش‌خوردهٔ قوطی، نبشی و ناودانی روی میز فولادی (تصویر نمایشی)",
  },
  "استانداردهای-فولاد": {
    src: "/images/lp-estandard-foolad.jpg",
    alt: "میز آزمایشگاه متالورژی با دستگاه سختی‌سنج و نمونه‌های فولاد (تصویر نمایشی)",
  },
  "راهنمای-خرید-آهن-آلات": {
    src: "/images/lp-rahnama-kharid.jpg",
    alt: "بارگیری بندیل‌های آهن روی کامیون با جرثقیل سقفی در غروب (تصویر نمایشی)",
  },
  "قیمت-ورق-فولادی": {
    src: "/images/lp-gheymat-varagh-fooladi.jpg",
    alt: "انبار ورق با دسته‌های ورق سیاه، گالوانیزه و استیل (تصویر نمایشی)",
  },
  "ورق-اسیدشویی": {
    src: "/images/lp-varagh-asidshooyi.jpg",
    alt: "کلاف ورق اسیدشویی با سطح طوسی مات روی گهواره (تصویر نمایشی)",
  },
  "ورق-آجدار": {
    src: "/images/lp-varagh-ajdar.jpg",
    alt: "دستهٔ ورق آجدار طرح الماسی با برجستگی‌های پیدا در نور مایل (تصویر نمایشی)",
  },
  "پروفیل-مبلی": {
    src: "/images/lp-profile-mobli.jpg",
    alt: "قاب صندلی ساخته‌شده از پروفیل مبلی براق روی میز کارگاه (تصویر نمایشی)",
  },
  "پروفیل-گالوانیزه": {
    src: "/images/lp-profile-galvanize.jpg",
    alt: "سازهٔ گلخانه از لوله و پروفیل گالوانیزه در حال نصب (تصویر نمایشی)",
  },
  "پروفیل-زد": {
    src: "/images/lp-profile-z.jpg",
    alt: "پروفیل Z گالوانیزهٔ سوله کنار هم روی تیرک چوبی در محوطه (تصویر نمایشی)",
  },
  "ورق-استیل": {
    src: "/images/lp-varagh-estil.jpg",
    alt: "ورق‌های استیل خش‌دار و آینه‌ای روی قفسه در انبار استیل (تصویر نمایشی)",
  },
  "ورق-فلاشینگ": {
    src: "/images/lp-varagh-flashing.jpg",
    alt: "خم‌کاری ورق فلاشینگ گالوانیزه با دستگاه پرس برک (تصویر نمایشی)",
  },
  "ورق-شیروانی": {
    src: "/images/lp-varagh-shirvani.jpg",
    alt: "سقف سوله پوشیده با ورق شیروانی رنگی نو زیر آسمان آبی (تصویر نمایشی)",
  },
  "پروفیل-سبک": {
    src: "/images/lp-profile-sabok.jpg",
    alt: "بندیل پروفیل سبک ۲۰×۲۰ روی قفسه در مغازهٔ بازار آهن (تصویر نمایشی)",
  },
  "پروفیل-درب-و-پنجره": {
    src: "/images/lp-profile-dar-panjere.jpg",
    alt: "پروفیل‌های درب و پنجره کنار یک چارچوب فلزی ساخته‌شده در کارگاه (تصویر نمایشی)",
  },
  "پروفیل-استیل": {
    src: "/images/lp-profile-estil.jpg",
    alt: "قوطی‌های استیل براق روی قفسه در فروشگاه استیل (تصویر نمایشی)",
  },
  "پروفیل-استیل-دکوراتیو": {
    src: "/images/lp-profile-estil-decor.jpg",
    alt: "نردهٔ پله از پروفیل استیل طلایی و رزگلد در فضای داخلی (تصویر نمایشی)",
  },
  "قیمت-تیرآهن": {
    src: "/images/lp-gheymat-tirahan.jpg",
    alt: "ردیف‌های تیرآهن IPE در محوطهٔ آهن با جرثقیل دروازه‌ای (تصویر نمایشی)",
  },
  "قیمت-میلگرد": {
    src: "/images/lp-gheymat-milgerd.jpg",
    alt: "ردیف بندیل‌های میلگرد آجدار در محوطهٔ روباز (تصویر نمایشی)",
  },
  "نبشی-و-ناودانی": {
    src: "/images/lp-nabshi-navdani.jpg",
    alt: "دسته‌های نبشی و ناودانی کنار هم روی تیرک چوبی (تصویر نمایشی)",
  },
  "لوله-فولادی": {
    src: "/images/lp-loole-fooladi.jpg",
    alt: "لوله‌های فولادی قطور در محوطهٔ لوله با سر رو به دوربین (تصویر نمایشی)",
  },
};

export function getLandingMedia(landing: {
  slug: string;
  title: string;
  cluster?: string | null;
  relatedCategorySlugs?: string[];
}): OptionalMediaDescriptor {
  const preset = LANDING_MEDIA_BY_SLUG[landing.slug];
  if (preset) {
    return {
      src: preset.src,
      alt: preset.alt,
      caption: `مشخصات فنی، جدول راهنما و استعلام قیمت روز ${landing.title}`,
      visualKind: inferLandingVisualKind(landing),
    };
  }
  return {
    src: null,
    alt: `${landing.title} — راهنمای تخصصی و ترسیم مهندسی آهن آگرین`,
    caption: `مشخصات فنی، جدول راهنما و استعلام قیمت روز ${landing.title}`,
    visualKind: inferLandingVisualKind(landing),
  };
}

export const PAGE_MEDIA = {
  home: {
    src: "/images/page-home.jpg" as string,
    alt: "مقاطع فولادی چیده‌شده در فضای انبار",
    caption: "نمایی از مقاطع فولادی",
  },
  homeCoverage: {
    src: null as string | null,
    alt: "ارسال سراسری پروفیل، ورق و مقاطع فولادی از انبارهای شادآباد و شمس‌آباد تهران به کل ایران",
    caption: "شبکهٔ بارگیری و ارسال مستقیم سفارش‌ها به تهران و سراسر کشور",
  },
  products: {
    src: "/images/page-products-catalog.jpg" as string | null,
    alt: "میز برش و اره‌نوار صنعتی مقاطع فولادی و پروفیل در کارگاه کاتالوگ آهن آگرین",
    caption: "آماده‌سازی، برشکاری و کنترل ابعادی مقاطع فولادی پیش از ارسال سفارش",
  },
  prices: {
    src: "/images/page-prices-board.jpg" as string | null,
    alt: "سالن انبار رول‌های ورق سیاه و بسته‌های ورق فولادی روی گهواره چوبی در نور خورشید",
    caption: "مقاطع فولادی و قیمت‌گذاری شفاف روزانه در آهن آگرین",
  },
  blog: {
    src: "/images/page-blog-engineering.jpg" as string | null,
    alt: "میز بررسی فنی با نمونه‌های برش‌خورده تیرآهن، میلگرد، گیره جوشکاری، ذره‌بین و لوله نقشه کنار دیوار سبزآبی",
    caption: "بررسی فنی ضخامت، استاندارد و وزن مقاطع فولادی",
  },
  about: {
    src: "/images/page-about-dispatch.jpg" as string | null,
    alt: "کامیونت باری در ورودی انبار با بندیل‌های قوطی پروفیل مهارشده با تسمه روی زیرسری چوبی کنار لیفتراک",
    caption: "آماده‌سازی، مهار ایمن بار با تسمه روی زیرسری چوبی و هماهنگی ارسال سفارش‌ها",
  },
  warehouse: {
    src: "/images/page-warehouse-bay.jpg" as string | null,
    alt: "سالن سرپوشیده نگهداری رول‌های ورق گالوانیزه و روغنی روی گهواره چوبی و پالت‌های ورق سردنورد",
    caption: "فضای سرپوشیدهٔ نگهداری و دسته‌بندی رول و پالت ورق فولادی در انبار",
  },
  contact: {
    src: null as string | null,
    alt: "تماس با واحد فروش آهن آگرین — دفتر مرکزی صادقیه و انبارهای شادآباد و شمس‌آباد",
    caption: "مرکز تأمین و مشاورهٔ فنی خرید مقاطع فولادی آهن آگرین",
  },
  quote: {
    src: null as string | null,
    alt: "استعلام قیمت روز پروفیل، ورق، تیرآهن و میلگرد از انبارهای آهن آگرین",
    caption: "ثبت استعلام دقیق ابعاد و ضخامت برای دریافت نرخ روز و شرایط بارگیری",
  },
  preInvoice: {
    src: null as string | null,
    alt: "صدور پیش‌فاکتور رسمی پروفیل، ورق و مقاطع فولادی آهن آگرین",
    caption: "هماهنگی تأمین و صدور پیش‌فاکتور برای سفارش‌های پروژه‌ای و کارخانه‌ای",
  },
  weightCalculator: {
    src: null as string | null,
    alt: "محاسبه‌گر آنلاین وزن نظری قوطی پروفیل، ورق، میلگرد، تیرآهن و لوله",
    caption: "اندازه‌گیری دقیق ابعاد مقاطع برای برآورد وزن نظری فولاد",
  },
  sheetCalculator: {
    src: null as string | null,
    alt: "محاسبه‌گر تخصصی وزن و قیمت ورق سیاه، روغنی، گالوانیزه، استیل و فلاشینگ",
    caption: "محاسبهٔ وزن، قیمت و ابعاد گستردهٔ انواع ورق فولادی",
  },
  profileCalculator: {
    src: null as string | null,
    alt: "محاسبه‌گر تخصصی وزن و قیمت قوطی پروفیل ساختمانی، صنعتی، سبک و استیل",
    caption: "محاسبهٔ وزن و جدول استاندارد پروفیل و قوطی مربع و مستطیل",
  },
  privacy: {
    src: null as string | null,
    alt: "حریم خصوصی و حفاظت از اطلاعات استعلام مشتریان در وب‌سایت آهن آگرین",
    caption: "سیاست حفظ اطلاعات تماس و سفارش‌های مشتریان در آهن آگرین",
  },
  terms: {
    src: null as string | null,
    alt: "قوانین و شرایط فروش، استعلام قیمت، باسکول و ارسال بار در آهن آگرین",
    caption: "ضوابط شفاف معامله، تلرانس وزن و تحویل سفارش‌های فولادی",
  },
} as const satisfies Record<string, OptionalMediaDescriptor>;
