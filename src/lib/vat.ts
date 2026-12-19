/** نرخ مالیات ارزش افزوده در ایران (۱۰٪) برای نمایش و یکسان‌سازی قیمت‌ها */
export const VAT_RATE = 0.1;
export const VAT_PERCENT = 10;

/** قیمت با مالیات ارزش افزوده (گرد به نزدیک‌ترین تومان) */
export function addVat(netAmount: number): number {
  return Math.round(netAmount * (1 + VAT_RATE));
}

/** قیمت بدون مالیات از مبلغ اعلام‌شدهٔ با مالیات */
export function removeVat(grossAmount: number): number {
  return Math.round(grossAmount / (1 + VAT_RATE));
}
