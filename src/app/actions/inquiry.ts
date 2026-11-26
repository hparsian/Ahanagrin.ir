"use server";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { inquirySchema, fieldErrors } from "@/lib/validation/schemas";
import { createInquiry } from "@/lib/inquiries";
import { consumeRateLimit } from "@/lib/rate-limit";
import { assertSameOrigin, hashIp, hasValidFileSignature } from "@/lib/security";
import { getClientContext } from "@/lib/auth/session";
import { ALLOWED_UPLOAD_BYTES, ALLOWED_UPLOAD_TYPES } from "@/lib/constants";

import { getSettings } from "@/lib/settings";
import { buildInquiryWhatsAppLink } from "@/lib/whatsapp";

export type InquiryFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  trackingCode?: string;
  whatsappUrl?: string | null;
};

const EXTENSION_BY_TYPE: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
};

async function saveAttachment(file: File): Promise<{ relativePath: string; filename: string } | null> {
  if (!file || file.size === 0) return null;
  if (file.size > ALLOWED_UPLOAD_BYTES) {
    throw new Error("ATTACHMENT_TOO_LARGE");
  }
  if (!ALLOWED_UPLOAD_TYPES.includes(file.type as (typeof ALLOWED_UPLOAD_TYPES)[number])) {
    throw new Error("ATTACHMENT_TYPE");
  }
  const root = process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads");
  await mkdir(root, { recursive: true });
  const filename = `${randomUUID()}${EXTENSION_BY_TYPE[file.type] ?? ""}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  // نوع اعلام‌شده توسط مرورگر قابل جعل است؛ محتوای واقعی فایل هم بررسی می‌شود
  if (!hasValidFileSignature(file.type, buffer)) {
    throw new Error("ATTACHMENT_TYPE");
  }
  await writeFile(path.join(root, filename), buffer, { flag: "wx" });
  return { relativePath: filename, filename: file.name.slice(0, 120) };
}

export async function submitInquiry(
  _prev: InquiryFormState,
  formData: FormData,
): Promise<InquiryFormState> {
  try {
    await assertSameOrigin();
  } catch {
    return { status: "error", message: "درخواست نامعتبر است. صفحه را دوباره بارگذاری کنید." };
  }

  const raw = {
    type: formData.get("type") ?? "QUOTE",
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    company: formData.get("company") ?? "",
    email: formData.get("email") ?? "",
    categoryId: formData.get("categoryId") ?? "",
    productId: formData.get("productId") ?? "",
    variantId: formData.get("variantId") ?? "",
    productNameText: formData.get("productNameText") ?? "",
    specsText: formData.get("specsText") ?? "",
    specsSnapshotJson: formData.get("specsSnapshotJson") ?? "",
    quantity: formData.get("quantity") ?? "",
    unit: formData.get("unit") ?? "",
    city: formData.get("city") ?? "",
    description: formData.get("description") ?? "",
    preferredContact: formData.get("preferredContact") ?? "PHONE",
    trackingCode: formData.get("trackingCode") ?? "",
    sourcePath: formData.get("sourcePath") ?? "",
    website: formData.get("website") ?? "",
    formStartedAt: formData.get("formStartedAt") ?? "",
  };

  const parsed = inquirySchema.safeParse(raw);
  if (!parsed.success) {
    return {
      status: "error",
      message: "لطفاً خطاهای فرم را بررسی و اصلاح کنید.",
      errors: fieldErrors(parsed.error),
    };
  }
  const data = parsed.data;

  // تلهٔ ضد ربات: پر شدن فیلد مخفی یعنی درخواست خودکار
  if (data.website && data.website.length > 0) {
    return { status: "success", trackingCode: "—", message: "درخواست شما ثبت شد." };
  }
  // ارسال فوری پس از باز شدن فرم، نشانهٔ ربات است
  if (data.formStartedAt && Date.now() - data.formStartedAt < 2000) {
    return { status: "error", message: "فرم بسیار سریع ارسال شد. لطفاً دوباره تلاش کنید." };
  }

  const { ip } = await getClientContext();
  const ipKey = `inquiry-ip:${hashIp(ip)}`;
  let ipLimit;
  try {
    ipLimit = await consumeRateLimit(ipKey, 6, 3600);
  } catch (error) {
    console.error(
      "[inquiry] IP rate limit unavailable",
      error instanceof Error ? error.name : typeof error,
    );
    return {
      status: "error",
      message: "ثبت درخواست موقتاً در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.",
    };
  }
  if (!ipLimit.allowed) {
    return {
      status: "error",
      message: "تعداد درخواست‌ها از این شبکه بیش از حد مجاز است. لطفاً بعداً تلاش کنید یا تلفنی تماس بگیرید.",
    };
  }
  let phoneLimit;
  try {
    phoneLimit = await consumeRateLimit(`inquiry-phone:${hashIp(data.phone)}`, 5, 86400);
  } catch (error) {
    console.error(
      "[inquiry] phone rate limit unavailable",
      error instanceof Error ? error.name : typeof error,
    );
    return {
      status: "error",
      message: "ثبت درخواست موقتاً در دسترس نیست. لطفاً بعداً دوباره تلاش کنید.",
    };
  }
  if (!phoneLimit.allowed) {
    return {
      status: "error",
      message: "برای این شماره امروز چند درخواست ثبت شده است. برای پیگیری با واحد فروش تماس بگیرید.",
    };
  }

  let attachment: { relativePath: string; filename: string } | null = null;
  const file = formData.get("attachment");
  if (file instanceof File && file.size > 0) {
    try {
      attachment = await saveAttachment(file);
    } catch (error) {
      const code = error instanceof Error ? error.message : "";
      if (code === "ATTACHMENT_TOO_LARGE") {
        return { status: "error", errors: { attachment: "حجم فایل باید کمتر از ۵ مگابایت باشد." } };
      }
      if (code === "ATTACHMENT_TYPE") {
        return {
          status: "error",
          errors: { attachment: "فقط فایل PDF، JPG، PNG یا WebP قابل ارسال است." },
        };
      }
      console.error("[inquiry] ذخیره پیوست ناموفق بود", error);
      return { status: "error", errors: { attachment: "ذخیرهٔ فایل ممکن نشد؛ بدون فایل ارسال کنید." } };
    }
  }

  try {
    const h = await headers();
    const sourcePath = h.get("x-invoke-path") ?? data.sourcePath ?? undefined;
    const [result, settings] = await Promise.all([
      createInquiry(data, { sourcePath }),
      getSettings().catch(() => null),
    ]);
    if (attachment) {
      const { prisma } = await import("@/lib/db");
      await prisma.inquiry.update({
        where: { trackingCode: result.trackingCode },
        data: { attachmentPath: attachment.relativePath, attachmentName: attachment.filename },
      });
    }
    const whatsappUrl = settings
      ? buildInquiryWhatsAppLink(settings, {
          productName: data.productNameText ?? null,
          specsSummary: data.specsText ?? null,
          quantity: data.quantity ?? null,
          unit: data.unit ?? null,
          city: data.city ?? null,
          trackingCode: result.trackingCode,
          note: data.description ?? null,
        })
      : null;

    return {
      status: "success",
      trackingCode: result.trackingCode,
      whatsappUrl,
      message: "درخواست شما ثبت شد و توسط کارشناس فروش بررسی می‌شود.",
    };
  } catch (error) {
    console.error("[inquiry] ثبت درخواست ناموفق بود", error);
    return {
      status: "error",
      message: "ثبت درخواست در این لحظه ممکن نشد. لطفاً کمی بعد دوباره تلاش کنید یا تلفنی تماس بگیرید.",
    };
  }
}
