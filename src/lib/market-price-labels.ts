/** برچسب قیمت منتشرشده با تأیید دستی مدیر */
export const MARKET_SOURCE = "نرخ روز بازار، تأیید مدیر آهن آگرین";
/** برچسب قیمت منتشرشدهٔ خودکار ربات از اجماع منابع مستقل */
export const AUTO_MARKET_SOURCE = "میانگین وزن‌دار منابع مستقل بازار — به‌روزرسانی خودکار ربات";
/** برچسب یکپارچهٔ سری نمودار برای همهٔ قیمت‌های بازار (دستی و خودکار) */
export const MARKET_SERIES_LABEL = "نرخ روز بازار آهن آگرین (اجماع منابع معتبر)";

/** آیا این منبع، قیمت بازار است؟ هر دو نوع با اجرای بعدی ربات به‌روز می‌شوند. */
export function isMarketPriceSource(source: string | null | undefined): boolean {
  return source === MARKET_SOURCE || source === AUTO_MARKET_SOURCE;
}
