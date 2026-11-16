import type { InquiryType } from "@prisma/client";
import { prisma } from "@/lib/db";
import { generateTrackingCode } from "@/lib/security";
import { notifyNewInquiry } from "@/lib/notifications";
import type { InquiryInput } from "@/lib/validation/schemas";
import { getClientContext } from "@/lib/auth/session";
import { hashIp } from "@/lib/security";

export type InquiryServiceResult = {
  trackingCode: string;
  createdAt: Date;
};

/**
 * ثبت استعلام در پایگاه داده.
 * این یک «درخواست» است، نه سفارش تأییدشده؛ هیچ تعهد قیمت یا موجودی ایجاد نمی‌کند.
 */
export async function createInquiry(
  input: InquiryInput,
  options: { sourcePath?: string } = {},
): Promise<InquiryServiceResult> {
  const { ip, userAgent } = await getClientContext();

  const category = input.categoryId
    ? await prisma.category.findFirst({ where: { id: input.categoryId, isActive: true }, select: { id: true, name: true } })
    : null;
  const product = input.productId
    ? await prisma.product.findFirst({
        where: { id: input.productId, isActive: true },
        select: { id: true, name: true, categoryId: true, unitOfSale: true },
      })
    : null;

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
      productNameText: input.productNameText ?? product?.name ?? null,
      specsText: input.specsText ?? null,
      quantity: input.quantity ?? null,
      unit: input.unit ?? product?.unitOfSale ?? null,
      city: input.city ?? null,
      description: input.description ?? null,
      preferredContact: input.preferredContact,
      sourcePath: options.sourcePath ?? input.sourcePath ?? null,
      ipHash: ip !== "unknown" ? hashIp(ip) : null,
      userAgent: userAgent || null,
      customerId: customer.id,
    },
  });

  await prisma.inquiryEvent.create({
    data: { inquiryId: inquiry.id, status: "NEW", note: "ثبت درخواست از فرم سایت" },
  });

  const settings = await prisma.siteSetting.findUnique({ where: { id: "singleton" } }).catch(() => null);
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
      emailEnabled: settings?.emailNotificationsEnabled ?? false,
      smsEnabled: settings?.smsNotificationsEnabled ?? false,
      notificationEmail: settings?.notificationEmail ?? null,
    },
  );

  return { trackingCode: inquiry.trackingCode, createdAt: inquiry.createdAt };
}
