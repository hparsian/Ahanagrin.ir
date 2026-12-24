/**
 * سیاست ارسال و مرجوعی برای اسکیمای Merchant listing گوگل (Offer.shippingDetails و Offer.hasMerchantReturnPolicy).
 *
 * ⚠️ این مقادیر باید با شرایط واقعی فروش آهن آگرین تطبیق داده شود. متن فعلی سایت (صفحهٔ انبار و حمل)
 * فقط می‌گوید «ارسال بار به سراسر کشور» و «زمان و هزینهٔ حمل پیش از ارسال اعلام می‌شود»؛ یعنی هزینهٔ حمل
 * متغیر و استعلامی است و رایگان نیست. به همین دلیل:
 *  - shippingRate فقط زمانی چاپ می‌شود که `rateIrr` یا `maxRateIrr` مقدار واقعی داشته باشد (عدد ساختگی یا «۰» چاپ نمی‌شود).
 *  - زمان آماده‌سازی و حمل، بازهٔ محافظه‌کارانهٔ پیش‌فرض است و باید توسط مالک تأیید شود.
 *  - سایت هیچ سیاست مرجوعی اعلام نکرده است؛ پیش‌فرض «مرجوعی پذیرفته نمی‌شود» است تا وعدهٔ نادرست به کاربر داده نشود.
 *    اگر مرجوعی با شرایط مشخص پذیرفته می‌شود، `category` را FINITE کنید و `returnDays` را بگذارید.
 */
export const MERCHANT_SHIPPING = {
  /** مقصد ارسال (ISO 3166-1 alpha-2) */
  country: "IR",
  /** فاصلهٔ ثبت سفارش تا خروج بار از انبار (روز) — تأیید مالک: آماده‌سازی + ارسال حداکثر ۲ روز */
  handlingDays: { min: 0, max: 1 },
  /** زمان حمل تا مقصد (روز) — تأیید مالک ۲۰۲۶-۱۲-۲۴ */
  transitDays: { min: 0, max: 1 },
  /** هزینهٔ ثابت حمل به ریال؛ null یعنی هزینه استعلامی است و در اسکیما چاپ نمی‌شود */
  rateIrr: null as number | null,
  /** سقف هزینهٔ حمل به ریال (اختیاری)؛ null یعنی اعلام نمی‌شود */
  maxRateIrr: null as number | null,
} as const;

export const MERCHANT_RETURN = {
  country: "IR",
  /** "NOT_PERMITTED" | "FINITE" — تأیید مالک: مرجوعی ندارد */
  category: "NOT_PERMITTED" as "NOT_PERMITTED" | "FINITE",
  /** فقط برای FINITE: مهلت مرجوعی از روز تحویل */
  returnDays: null as number | null,
} as const;

/**
 * Google Product Category (GPC). شناسه‌ها از taxonomy-with-ids.en-US.txt:
 *  - 503777: Hardware > Building Materials > Rebar & Remesh
 *  - 115:    Hardware > Building Materials
 */
export const GOOGLE_TAXONOMY_URL = "https://www.google.com/basepages/producttype/taxonomy-with-ids.en-US.txt";

export function googleProductCategoryId(categorySlug?: string | null, categoryName?: string | null): string {
  const key = `${categorySlug ?? ""} ${categoryName ?? ""}`;
  if (/میلگرد|rebar/i.test(key)) return "503777";
  return "115";
}

export function offerShippingDetails(currency = "IRR"): Record<string, unknown> {
  const rate =
    MERCHANT_SHIPPING.rateIrr != null
      ? { "@type": "MonetaryAmount", value: MERCHANT_SHIPPING.rateIrr, currency }
      : MERCHANT_SHIPPING.maxRateIrr != null
        ? { "@type": "MonetaryAmount", maxValue: MERCHANT_SHIPPING.maxRateIrr, currency }
        : undefined;
  return {
    "@type": "OfferShippingDetails",
    shippingDestination: { "@type": "DefinedRegion", addressCountry: MERCHANT_SHIPPING.country },
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: {
        "@type": "QuantitativeValue",
        minValue: MERCHANT_SHIPPING.handlingDays.min,
        maxValue: MERCHANT_SHIPPING.handlingDays.max,
        unitCode: "DAY",
      },
      transitTime: {
        "@type": "QuantitativeValue",
        minValue: MERCHANT_SHIPPING.transitDays.min,
        maxValue: MERCHANT_SHIPPING.transitDays.max,
        unitCode: "DAY",
      },
    },
    ...(rate ? { shippingRate: rate } : {}),
  };
}

export function merchantReturnPolicy(): Record<string, unknown> {
  if (MERCHANT_RETURN.category === "FINITE" && MERCHANT_RETURN.returnDays && MERCHANT_RETURN.returnDays > 0) {
    return {
      "@type": "MerchantReturnPolicy",
      applicableCountry: MERCHANT_RETURN.country,
      returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
      merchantReturnDays: MERCHANT_RETURN.returnDays,
      returnMethod: "https://schema.org/ReturnInStore",
      returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
    };
  }
  return {
    "@type": "MerchantReturnPolicy",
    applicableCountry: MERCHANT_RETURN.country,
    returnPolicyCategory: "https://schema.org/MerchantReturnNotPermitted",
  };
}
