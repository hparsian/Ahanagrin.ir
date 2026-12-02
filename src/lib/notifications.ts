import { INQUIRY_TYPE_LABEL } from "@/lib/constants";

/**
 * اطلاع‌رسانی استعلام جدید.
 * هیچ سرویس ابری الزامی نیست: SMTP و درگاه پیامکی HTTP عمومی از طریق متغیرهای محیطی تنظیم می‌شوند.
 * تا زمانی که اعتبارنامه‌ها تنظیم نشده باشند، این ماژول بی‌صدا غیرفعال می‌ماند.
 */

type InquiryNotification = {
  trackingCode: string;
  type: keyof typeof INQUIRY_TYPE_LABEL;
  name: string;
  phone: string;
  company?: string | null;
  city?: string | null;
  description?: string | null;
  productNameText?: string | null;
  quantity?: number | null;
  unit?: string | null;
};

function plainTextBody(inquiry: InquiryNotification): string {
  return [
    `استعلام جدید ثبت شد: ${inquiry.trackingCode}`,
    `نوع: ${INQUIRY_TYPE_LABEL[inquiry.type]}`,
    `نام: ${inquiry.name}`,
    `تلفن: ${inquiry.phone}`,
    inquiry.company ? `شرکت: ${inquiry.company}` : null,
    inquiry.city ? `شهر: ${inquiry.city}` : null,
    inquiry.productNameText ? `محصول: ${inquiry.productNameText}` : null,
    inquiry.quantity ? `مقدار: ${inquiry.quantity} ${inquiry.unit ?? ""}` : null,
    inquiry.description ? `توضیحات: ${inquiry.description}` : null,
  ]
    .filter(Boolean)
    .join("\n");
}

async function sendEmail(inquiry: InquiryNotification, to: string): Promise<void> {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASSWORD;
  if (!host || !user || !pass) {
    console.warn("[notifications] SMTP تنظیم نشده است؛ ایمیل ارسال نشد.");
    return;
  }
  const { default: nodemailer } = await import("nodemailer");
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM ?? user,
    to,
    subject: `استعلام جدید ${inquiry.trackingCode} — آهن آگرین`,
    text: plainTextBody(inquiry),
  });
}

async function sendSms(inquiry: InquiryNotification): Promise<void> {
  const url = process.env.SMS_API_URL;
  const key = process.env.SMS_API_KEY;
  const to = process.env.SMS_ADMIN_NUMBER;
  if (!url || !key || !to) {
    console.warn("[notifications] درگاه پیامک تنظیم نشده است؛ پیامک ارسال نشد.");
    return;
  }
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      to,
      message: `استعلام جدید ${inquiry.trackingCode} — ${inquiry.name} — ${inquiry.phone}`,
    }),
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) throw new Error(`SMS gateway error: ${response.status}`);
}

export async function notifyNewInquiry(
  inquiry: InquiryNotification,
  config: { emailEnabled: boolean; smsEnabled: boolean; notificationEmail?: string | null },
): Promise<void> {
  const tasks: Promise<void>[] = [];
  if (config.emailEnabled && config.notificationEmail) {
    tasks.push(sendEmail(inquiry, config.notificationEmail).catch((e) => console.error("[notifications] email", e)));
  }
  if (config.smsEnabled) {
    tasks.push(sendSms(inquiry).catch((e) => console.error("[notifications] sms", e)));
  }
  await Promise.allSettled(tasks);
}
