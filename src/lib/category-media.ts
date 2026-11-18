/**
 * نگاشت گروه‌های فولادی به عکاسی استودیویی محلی (بدون آدرس خارجی)
 */
const MEDIA_BY_ICON_KEY: Record<string, { src: string; alt: string }> = {
  profile: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "پروفیل صنعتی و ساختمانی فولادی در انبار آهن آگرین",
  },
  hollow: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "قوطی پروفیل مربع و مستطیل فولادی با برش دقیق",
  },
  pipe: {
    src: "/images/cat-hollow-profiles.jpg",
    alt: "لوله فولادی درزدار و بدون درز صنعتی و ساختمانی",
  },
  sheet: {
    src: "/images/cat-steel-sheets.jpg",
    alt: "ورق سیاه نورد گرم و ورق‌های فولادی صنعتی",
  },
  "sheet-oiled": {
    src: "/images/cat-steel-sheets.jpg",
    alt: "ورق روغنی نورد سرد با سطح یکنواخت",
  },
  galvanized: {
    src: "/images/cat-galvanized.jpg",
    alt: "ورق گالوانیزه روی‌اندود مقاوم در برابر خوردگی",
  },
  "color-sheet": {
    src: "/images/cat-galvanized.jpg",
    alt: "ورق رنگی گالوانیزه پوششی و سقفی",
  },
  ibeam: {
    src: "/images/cat-structural.jpg",
    alt: "تیرآهن ساختمانی و بال‌پهن IPE و IPB",
  },
  rebar: {
    src: "/images/cat-structural.jpg",
    alt: "میلگرد آجدار و ساده ساختمانی در بندیل",
  },
  "angle-channel": {
    src: "/images/cat-structural.jpg",
    alt: "نبشی و ناودانی فولادی سازه‌ای",
  },
};

export function getCategoryImage(iconKey?: string | null): { src: string; alt: string } {
  if (iconKey && MEDIA_BY_ICON_KEY[iconKey]) {
    return MEDIA_BY_ICON_KEY[iconKey];
  }
  return MEDIA_BY_ICON_KEY.profile;
}
