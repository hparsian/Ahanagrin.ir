import { whatsappNumber } from "@/lib/format";

export type WhatsAppSettingsLike = {
  brandName?: string | null;
  whatsapp?: string | null;
  mobile?: string | null;
  whatsapp2?: string | null;
  mobile2?: string | null;
  phone?: string | null;
  whatsappMessageTemplate?: string | null;
};

const DEFAULT_WHATSAPP_MESSAGE = "سلام، برای استعلام قیمت محصولات با شما تماس گرفتم.";

/** ساخت لینک مستقیم واتس‌اپ برای یک شمارهٔ مشخص */
export function whatsappLinkForNumber(
  number: string | null | undefined,
  message?: string | null,
): string | null {
  if (!number) return null;
  const normalized = whatsappNumber(number);
  if (!normalized) return null;
  const text = message ?? DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

/** ساخت لینک مستقیم تلگرام برای یک شمارهٔ مشخص */
export function telegramLinkForNumber(number: string | null | undefined): string | null {
  if (!number) return null;
  const normalized = whatsappNumber(number);
  if (!normalized) return null;
  return `https://t.me/+${normalized}`;
}

/** متن پیش‌فرض پیام واتس‌اپ بدون ادعای قیمت */
export function whatsappLink(settings: WhatsAppSettingsLike, message?: string): string | null {
  const number = settings.whatsapp || settings.mobile || settings.whatsapp2 || settings.mobile2 || settings.phone;
  return whatsappLinkForNumber(number, message ?? settings.whatsappMessageTemplate ?? DEFAULT_WHATSAPP_MESSAGE);
}

/** لینک مستقیم تلگرام بر اساس شمارهٔ تأییدشدهٔ مجموعه */
export function telegramLink(settings: WhatsAppSettingsLike): string | null {
  const number = settings.whatsapp || settings.mobile || settings.whatsapp2 || settings.mobile2;
  return telegramLinkForNumber(number);
}

/** ساخت پیام ساختاریافته و داینامیک واتس‌اپ شامل محصول، تنوع، مشخصات، مقدار، مقصد و کد پیگیری */
export function buildInquiryWhatsAppMessage(input: {
  brandName?: string | null;
  productName?: string | null;
  variantTitle?: string | null;
  specsSummary?: string | null;
  quantity?: number | string | null;
  unit?: string | null;
  city?: string | null;
  trackingCode?: string | null;
  note?: string | null;
}): string {
  const lines = [
    `سلام، درخواست استعلام از سایت ${input.brandName || "آهن آگرین"}:`,
    input.productName ? `• محصول: ${input.productName}` : null,
    input.variantTitle ? `• مشخصه / تنوع: ${input.variantTitle}` : null,
    input.specsSummary ? `• جزئیات فنی: ${input.specsSummary}` : null,
    input.quantity ? `• مقدار: ${input.quantity} ${input.unit || ""}`.trim() : null,
    input.city ? `• مقصد تحویل: ${input.city}` : null,
    input.trackingCode && input.trackingCode !== "—" ? `• کد پیگیری: ${input.trackingCode}` : null,
    input.note ? `• توضیحات: ${input.note}` : null,
    "لطفاً قیمت روز و شرایط تحویل این سفارش را اعلام بفرمایید.",
  ].filter(Boolean);
  return lines.join("\n");
}

export function buildInquiryWhatsAppLink(
  settings: WhatsAppSettingsLike,
  input: Parameters<typeof buildInquiryWhatsAppMessage>[0],
): string | null {
  return whatsappLink(
    settings,
    buildInquiryWhatsAppMessage({ brandName: settings.brandName, ...input }),
  );
}
