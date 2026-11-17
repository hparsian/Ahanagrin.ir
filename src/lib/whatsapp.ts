import { whatsappNumber } from "@/lib/format";

export type WhatsAppSettingsLike = {
  brandName?: string | null;
  whatsapp?: string | null;
  mobile?: string | null;
  phone?: string | null;
  whatsappMessageTemplate?: string | null;
};

/** متن پیش‌فرض پیام واتس‌اپ بدون ادعای قیمت */
export function whatsappLink(settings: WhatsAppSettingsLike, message?: string): string | null {
  const number = settings.whatsapp || settings.mobile || settings.phone;
  if (!number) return null;
  const normalized = whatsappNumber(number);
  if (!normalized) return null;
  const text =
    message ?? settings.whatsappMessageTemplate ?? "سلام، برای استعلام قیمت محصولات با شما تماس گرفتم.";
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

/** لینک مستقیم تلگرام بر اساس شمارهٔ تأییدشدهٔ مجموعه */
export function telegramLink(settings: WhatsAppSettingsLike): string | null {
  const number = settings.whatsapp || settings.mobile;
  if (!number) return null;
  const normalized = whatsappNumber(number);
  if (!normalized) return null;
  return `https://t.me/+${normalized}`;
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
