import type { InquiryStatus, InquiryType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateTrackingCode, hashIp, safeCompare } from "@/lib/security";
import { notifyNewInquiry } from "@/lib/notifications";
import type { InquiryInput } from "@/lib/validation/schemas";
import { getClientContext } from "@/lib/auth/session";
import { displayPrice } from "@/lib/catalog";
import { toPublicSettings } from "@/lib/settings";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/constants";
import { formatJalali, normalizePhone } from "@/lib/format";

export type InquiryServiceResult = {
  trackingCode: string;
  createdAt: Date;
};

export type InquiryLookupResult = {
  trackingCode: string;
  type: InquiryType;
  typeLabel: string;
  status: InquiryStatus;
  statusLabel: string;
  createdAtText: string;
  updatedAtText: string;
  productName: string | null;
  specsText: string | null;
  quantity: number | null;
  unit: string | null;
  city: string | null;
  events: {
    id: string;
    status: InquiryStatus;
    statusLabel: string;
    createdAtText: string;
  }[];
};

const PRODUCT_SELECT = {
  id: true,
  name: true,
  slug: true,
  categoryId: true,
  unitOfSale: true,
  standard: true,
  dimensions: true,
  specs: true,
  priceMode: true,
  pricePublished: true,
  priceAmount: true,
  priceUnit: true,
  priceUpdatedAt: true,
  priceExpiresAt: true,
  priceSource: true,
} as const;

/**
 * ثبت استعلام در پایگاه داده همراه با اسنپ‌شات مشخصات و قیمت لحظهٔ ثبت.
 * این یک «درخواست» است، نه سفارش تأییدشده؛ هیچ تعهد قیمت یا موجودی ایجاد نمی‌کند.
 */
export async function createInquiry(
  input: InquiryInput,
  options: {
    sourcePath?: string;
    attachment?: { relativePath: string; filename: string } | null;
  } = {},
): Promise<InquiryServiceResult> {
  const { ip, userAgent } = await getClientContext();

  const [category, initialProduct, rawVariant, settingsRow] = await Promise.all([
    input.categoryId
      ? prisma.category.findFirst({ where: { id: input.categoryId, isActive: true }, select: { id: true, name: true } })
      : Promise.resolve(null),
    input.productId
      ? prisma.product.findFirst({
          where: { id: input.productId, isActive: true },
          select: PRODUCT_SELECT,
        })
      : Promise.resolve(null),
    input.variantId
      ? prisma.productVariant.findFirst({
          where: { id: input.variantId, isActive: true },
          select: {
            id: true,
            productId: true,
            sku: true,
            displayTitle: true,
            manufacturer: true,
            standard: true,
            dimensions: true,
            unitOfSale: true,
            specs: true,
            priceMode: true,
            pricePublished: true,
            priceAmount: true,
            priceUnit: true,
            priceUpdatedAt: true,
            priceExpiresAt: true,
            priceSource: true,
          },
        })
      : Promise.resolve(null),
    prisma.siteSetting.findUnique({ where: { id: "singleton" } }).catch(() => null),
  ]);

  // اطمینان از تطابق تنوع با محصول (و بازیابی محصول از تنوع در صورت ارسال فقط variantId)
  let product = initialProduct;
  let variant = rawVariant;
  if (variant && !product) {
    product = await prisma.product.findFirst({
      where: { id: variant.productId, isActive: true },
      select: PRODUCT_SELECT,
    });
    if (!product) variant = null;
  } else if (variant && product && variant.productId !== product.id) {
    variant = null;
  }

  let parsedCustomSpecs: Record<string, unknown> | null = null;
  if (input.specsSnapshotJson) {
    try {
      const parsed = JSON.parse(input.specsSnapshotJson);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        parsedCustomSpecs = parsed as Record<string, unknown>;
      }
    } catch {
      parsedCustomSpecs = null;
    }
  }

  const specsSnapshot =
    variant || product || parsedCustomSpecs || input.specsText
      ? {
          productId: product?.id ?? null,
          productSlug: product?.slug ?? null,
          productName: input.productNameText ?? product?.name ?? null,
          variantId: variant?.id ?? null,
          variantSku: variant?.sku ?? null,
          variantTitle: variant?.displayTitle ?? null,
          dimensions: variant?.dimensions ?? product?.dimensions ?? null,
          standard: variant?.standard ?? product?.standard ?? null,
          manufacturer: variant?.manufacturer ?? null,
          specsText: input.specsText ?? null,
          specs: variant?.specs ?? product?.specs ?? parsedCustomSpecs ?? null,
          capturedAt: new Date().toISOString(),
        }
      : null;

  const publicSettings = toPublicSettings(settingsRow);
  const priceSubject = variant ?? product;
  let priceSnapshot: Record<string, unknown> | null = null;
  if (priceSubject) {
    const resolvedPrice = displayPrice(
      {
        priceMode: priceSubject.priceMode,
        pricePublished: priceSubject.pricePublished,
        priceAmount: priceSubject.priceAmount == null ? null : String(priceSubject.priceAmount),
        priceUpdatedAt: priceSubject.priceUpdatedAt,
        priceUnit: priceSubject.priceUnit,
        priceExpiresAt: priceSubject.priceExpiresAt ?? null,
      },
      publicSettings,
    );
    priceSnapshot = {
      pricesEnabled: publicSettings.pricesEnabled,
      effectiveKind: resolvedPrice.kind,
      displayText: resolvedPrice.text,
      isExpired: resolvedPrice.isExpired,
      rawMode: priceSubject.priceMode,
      rawAmount: priceSubject.priceAmount == null ? null : String(priceSubject.priceAmount),
      rawUnit: priceSubject.priceUnit ?? null,
      rawSource: priceSubject.priceSource ?? null,
      expiresAt: priceSubject.priceExpiresAt ? new Date(priceSubject.priceExpiresAt).toISOString() : null,
      capturedAt: new Date().toISOString(),
    };
  }

  let trackingCode = generateTrackingCode();
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const exists = await prisma.inquiry.findUnique({ where: { trackingCode }, select: { id: true } });
    if (!exists) break;
    trackingCode = generateTrackingCode();
  }

  const customer = await prisma.customer.upsert({
    where: { phone: input.phone },
    create: {
      phone: input.phone,
      name: input.name,
      company: input.company ?? null,
      city: input.city ?? null,
      inquiryCount: 1,
      lastInquiryAt: new Date(),
    },
    update: {
      name: input.name,
      company: input.company ?? undefined,
      city: input.city ?? undefined,
      inquiryCount: { increment: 1 },
      lastInquiryAt: new Date(),
    },
  });

  const inquiry = await prisma.inquiry.create({
    data: {
      trackingCode,
      type: input.type as InquiryType,
      name: input.name,
      phone: input.phone,
      company: input.company ?? null,
      email: input.email ?? null,
      categoryId: category?.id ?? product?.categoryId ?? null,
      productId: product?.id ?? null,
      variantId: variant?.id ?? null,
      productNameText: input.productNameText ?? product?.name ?? null,
      specsText: input.specsText ?? variant?.displayTitle ?? null,
      specsSnapshot: specsSnapshot ? (specsSnapshot as Prisma.InputJsonValue) : undefined,
      priceSnapshot: priceSnapshot ? (priceSnapshot as Prisma.InputJsonValue) : undefined,
      quantity: input.quantity ?? null,
      unit: input.unit ?? variant?.unitOfSale ?? product?.unitOfSale ?? null,
      city: input.city ?? null,
      description: input.description ?? null,
      preferredContact: input.preferredContact,
      attachmentPath: options.attachment?.relativePath ?? null,
      attachmentName: options.attachment?.filename ?? null,
      sourcePath: options.sourcePath ?? input.sourcePath ?? null,
      ipHash: ip !== "unknown" ? hashIp(ip) : null,
      userAgent: userAgent || null,
      customerId: customer.id,
    },
  });

  await prisma.inquiryEvent.create({
    data: { inquiryId: inquiry.id, status: "NEW", note: "ثبت درخواست از فرم سایت" },
  });

  void notifyNewInquiry(
    {
      trackingCode: inquiry.trackingCode,
      type: inquiry.type,
      name: inquiry.name,
      phone: inquiry.phone,
      company: inquiry.company,
      city: inquiry.city,
      description: inquiry.description,
      productNameText: inquiry.productNameText,
      quantity: inquiry.quantity,
      unit: inquiry.unit,
    },
    {
      emailEnabled: settingsRow?.emailNotificationsEnabled ?? false,
      smsEnabled: settingsRow?.smsNotificationsEnabled ?? false,
      notificationEmail: settingsRow?.notificationEmail ?? null,
    },
  );

  return { trackingCode: inquiry.trackingCode, createdAt: inquiry.createdAt };
}

/**
 * استعلام وضعیت پرونده با احراز دوگانه (کد پیگیری + تطبیق شماره تماس).
 * برای حفظ حریم خصوصی مشتری، جزئیات داخلی کارکنان و یادداشت‌های مدیریتی نمایش داده نمی‌شود.
 */
export async function lookupInquiryStatus(
  trackingCode: string,
  phone: string,
): Promise<InquiryLookupResult | null> {
  const normalizedCode = trackingCode.trim().toUpperCase();
  const normalizedInputPhone = normalizePhone(phone);
  if (!normalizedCode || !normalizedInputPhone) return null;

  const inquiry = await prisma.inquiry.findUnique({
    where: { trackingCode: normalizedCode },
    select: {
      trackingCode: true,
      type: true,
      status: true,
      phone: true,
      productNameText: true,
      specsText: true,
      quantity: true,
      unit: true,
      city: true,
      createdAt: true,
      updatedAt: true,
      events: {
        orderBy: { createdAt: "desc" },
        take: 10,
        select: {
          id: true,
          status: true,
          createdAt: true,
        },
      },
    },
  });

  if (!inquiry) return null;
  const storedPhone = normalizePhone(inquiry.phone);
  if (!safeCompare(storedPhone, normalizedInputPhone)) {
    return null;
  }

  return {
    trackingCode: inquiry.trackingCode,
    type: inquiry.type,
    typeLabel: INQUIRY_TYPE_LABEL[inquiry.type],
    status: inquiry.status,
    statusLabel: INQUIRY_STATUS_LABEL[inquiry.status],
    createdAtText: formatJalali(inquiry.createdAt, true),
    updatedAtText: formatJalali(inquiry.updatedAt, true),
    productName: inquiry.productNameText ?? null,
    specsText: inquiry.specsText ?? null,
    quantity: inquiry.quantity ?? null,
    unit: inquiry.unit ?? null,
    city: inquiry.city ?? null,
    events: inquiry.events
      .filter((ev): ev is typeof ev & { status: InquiryStatus } => ev.status !== null)
      .map((ev) => ({
        id: ev.id,
        status: ev.status,
        statusLabel: INQUIRY_STATUS_LABEL[ev.status],
        createdAtText: formatJalali(ev.createdAt, true),
      })),
  };
}
