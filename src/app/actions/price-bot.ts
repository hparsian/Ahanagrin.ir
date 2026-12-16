"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { assertSameOrigin, sanitizeText } from "@/lib/security";
import { logAudit } from "@/lib/audit";
import { rethrowNextControlError } from "@/lib/error-log";
import { MANUAL_MATCH_SCORE, normalizeSourceUrl } from "@/lib/price-bot";

const BOT_PAGE = "/admin/price-bot";

function flashTo(path: string, key: "success" | "error", message: string): never {
  redirect(`${path}?${key}=${encodeURIComponent(message)}`);
}

async function guard(backPath: string = BOT_PAGE) {
  const user = await requirePermission("prices.manage");
  try {
    await assertSameOrigin();
  } catch {
    flashTo(backPath, "error", "درخواست نامعتبر است.");
  }
  return user;
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

export async function ignoreQuoteAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  if (!id) flashTo(BOT_PAGE, "error", "شناسهٔ پیشنهاد نامعتبر است.");
  await prisma.priceQuote.update({ where: { id }, data: { status: "IGNORED" } }).catch(() => null);
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_quote.ignore",
    entity: "PriceQuote",
    entityId: id,
  });
  revalidatePath(BOT_PAGE);
  flashTo(BOT_PAGE, "success", "پیشنهاد نادیده گرفته شد.");
}

export async function linkQuoteAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  const rawTarget = str(formData, "productId");
  const [productId, variantId] = rawTarget.includes("::") ? rawTarget.split("::") : [rawTarget, ""];
  if (!id || !productId) flashTo(BOT_PAGE, "error", "پیشنهاد یا محصول انتخاب نشده است.");

  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, name: true } });
  if (!product) flashTo(BOT_PAGE, "error", "محصول یافت نشد.");

  let validVariantId: string | null = null;
  if (variantId) {
    const variant = await prisma.productVariant.findFirst({
      where: { id: variantId, productId: product.id },
      select: { id: true },
    });
    if (!variant) flashTo(BOT_PAGE, "error", "تنوع انتخاب‌شده متعلق به این محصول نیست.");
    validVariantId = variant.id;
  }

  await prisma.priceQuote
    .update({
      where: { id },
      data: { productId: product.id, variantId: validVariantId, matchScore: MANUAL_MATCH_SCORE },
    })
    .catch(() => null);
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_quote.link",
    entity: "PriceQuote",
    entityId: id,
    meta: { productId: product.id, variantId: validVariantId, productName: product.name },
  });
  revalidatePath(BOT_PAGE);
  flashTo(BOT_PAGE, "success", `پیشنهاد به «${product.name}» متصل شد.`);
}

export async function confirmQuoteAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  if (!id) flashTo(BOT_PAGE, "error", "شناسهٔ پیشنهاد نامعتبر است.");
  const quote = await prisma.priceQuote.findUnique({ where: { id }, select: { productId: true, variantId: true } });
  if (!quote?.productId) flashTo(BOT_PAGE, "error", "این پیشنهاد به محصولی متصل نیست.");
  await prisma.priceQuote.update({ where: { id }, data: { matchScore: MANUAL_MATCH_SCORE } });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_quote.confirm_match",
    entity: "PriceQuote",
    entityId: id,
    meta: { productId: quote.productId, variantId: quote.variantId },
  });
  revalidatePath(BOT_PAGE);
  flashTo(BOT_PAGE, "success", "تطبیق برای بررسی نرخ بازار تأیید شد. قیمت فروش تغییری نکرد.");
}

export async function savePriceSourceAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  const name = sanitizeText(str(formData, "name"), 80);
  const url = normalizeSourceUrl(str(formData, "url"));

  if (!name) flashTo(BOT_PAGE, "error", "نام منبع را وارد کنید.");
  if (!url) flashTo(BOT_PAGE, "error", "نشانی منبع معتبر نیست؛ باید با http یا https عمومی و بدون IP داخلی شروع شود.");
  const duplicated = await prisma.priceSource.findFirst({ where: { url, ...(id ? { id: { not: id } } : {}) } });
  if (duplicated) flashTo(BOT_PAGE, "error", "این نشانی قبلاً ثبت شده است.");

  try {
    const saved = id
      ? await prisma.priceSource.update({ where: { id }, data: { name, url } })
      : await prisma.priceSource.create({ data: { name, url } });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: id ? "price_source.update" : "price_source.create",
      entity: "PriceSource",
      entityId: saved.id,
      meta: { name, url },
    });
    revalidatePath(BOT_PAGE);
    flashTo(BOT_PAGE, "success", `منبع «${name}» ذخیره شد.`);
  } catch (error) {
    rethrowNextControlError(error);
    console.error(error);
    flashTo(BOT_PAGE, "error", "ذخیرهٔ منبع ناموفق بود.");
  }
}

export async function deletePriceSourceAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  const source = id ? await prisma.priceSource.findUnique({ where: { id } }) : null;
  if (!source) flashTo(BOT_PAGE, "error", "منبع یافت نشد.");
  await prisma.priceSource.delete({ where: { id } }).catch(() => null);
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_source.delete",
    entity: "PriceSource",
    entityId: id,
    meta: { name: source.name, url: source.url },
  });
  revalidatePath(BOT_PAGE);
  flashTo(BOT_PAGE, "success", `منبع «${source.name}» حذف شد.`);
}

export async function togglePriceSourceAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  const source = id ? await prisma.priceSource.findUnique({ where: { id } }) : null;
  if (!source) flashTo(BOT_PAGE, "error", "منبع یافت نشد.");
  await prisma.priceSource.update({ where: { id: source.id }, data: { isActive: !source.isActive } });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_source.toggle",
    entity: "PriceSource",
    entityId: source.id,
    meta: { url: source.url, isActive: !source.isActive },
  });
  revalidatePath(BOT_PAGE);
  flashTo(BOT_PAGE, "success", `منبع «${source.name}» ${source.isActive ? "غیرفعال" : "فعال"} شد.`);
}
