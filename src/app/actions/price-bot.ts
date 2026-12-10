"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { assertSameOrigin, sanitizeText } from "@/lib/security";
import { logAudit } from "@/lib/audit";
import {
  MANUAL_MATCH_SCORE,
  normalizeSourceUrl,
  publishPendingQuotes,
  runPriceBot,
} from "@/lib/price-bot";
import { CONSENSUS_BLOCK_LABEL, type ConsensusBlock } from "@/lib/price-consensus";
import { toEnglishDigits } from "@/lib/format";
import { rethrowNextControlError } from "@/lib/error-log";

const BOT_PAGE = "/admin/price-bot";
const PRICES_PAGE = "/admin/prices";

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

type PublishResult = Awaited<ReturnType<typeof publishPendingQuotes>>;

const BLOCK_LABEL = CONSENSUS_BLOCK_LABEL;

function blockedParts(result: PublishResult): string[] {
  return (Object.keys(BLOCK_LABEL) as ConsensusBlock[])
    .filter((kind) => result.blocked[kind] > 0)
    .map((kind) => `${result.blocked[kind]} مورد ${BLOCK_LABEL[kind]}`);
}

function blockedNote(result: PublishResult): string {
  const parts = blockedParts(result);
  return parts.length ? `؛ ${parts.join("، ")} منتشر نشد` : "";
}

function noPublishReason(result: PublishResult, readTotal = 0): string {
  const parts = blockedParts(result);
  if (parts.length) {
    const hint =
      result.blocked.insufficientSources || result.blocked.noAgreement
        ? " برای انتشار خودکار حداقل ۳ مرجع مستقل هم‌خوان لازم است؛ یا در صورت نیاز مبلغ تأییدشده را همراه با دلیل ثبت کنید."
        : "";
    return `قیمتی منتشر نشد: ${parts.join("، ")}.${hint}`;
  }
  if (result.unmatched > 0) {
    return "هیچ پیشنهادی به محصول یا تنوع متصل نبود؛ «بررسی منابع الان» را اجرا کنید یا قیمت‌ها را دستی ثبت کنید.";
  }
  return readTotal
    ? `${readTotal} قیمت خوانده شد ولی هیچ‌کدام با محصولات سایت تطبیق نداشت؛ در «ربات قیمت روز» می‌توانید دستی وصل کنید.`
    : "قیمت پیشنهادی برای انتشار وجود ندارد.";
}

function revalidatePrices(slugs: string[]): void {
  revalidatePath("/");
  revalidatePath("/prices");
  revalidatePath("/products");
  revalidatePath(PRICES_PAGE);
  revalidatePath(BOT_PAGE);
  for (const slug of slugs) {
    revalidatePath(`/products/${encodeURIComponent(slug)}`);
  }
}

export async function runPriceBotAction(): Promise<void> {
  const user = await guard();
  try {
    const result = await runPriceBot();
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: "price_bot.run",
      entity: "PriceQuote",
      entityId: result.runId,
      meta: {
        total: result.total,
        matched: result.matched,
        sources: result.sources.map((source) => ({ name: source.name, count: source.count, error: source.error })),
      },
    });
    revalidatePath(BOT_PAGE);
    const failed = result.sources.filter((source) => source.error).length;
    const failedNote = failed ? ` (${failed} منبع خطا داد)` : "";
    flashTo(
      BOT_PAGE,
      "success",
      `بررسی انجام شد: ${result.total} قیمت از ${result.sources.length - failed} منبع${failedNote}؛ ${result.matched} مورد به کاتالوگ متصل شد.`,
    );
  } catch (error) {
    rethrowNextControlError(error);
    if (error instanceof Error && error.message === "PRICE_BOT_ALREADY_RUNNING") {
      flashTo(BOT_PAGE, "error", "ربات هم‌اکنون در حال اجرا است؛ لطفاً چند لحظه صبر کنید.");
    }
    console.error(error);
    flashTo(BOT_PAGE, "error", "اجرای ربات ناموفق بود؛ لاگ سرور را ببینید.");
  }
}

export async function refreshPricesAction(): Promise<void> {
  const user = await guard(PRICES_PAGE);
  try {
    const result = await runPriceBot();
    const published = await publishPendingQuotes(user.id, { batchId: result.runId });

    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: "price_bot.refresh_and_publish",
      entity: "PriceQuote",
      entityId: result.runId,
      meta: {
        total: result.total,
        matched: result.matched,
        applied: published.applied,
        unmatched: published.unmatched,
        blocked: published.blocked,
        sources: result.sources.map((source) => ({ name: source.name, count: source.count, error: source.error })),
      },
    });

    revalidatePrices(published.slugs);

    if (!published.applied) {
      flashTo(PRICES_PAGE, "error", noPublishReason(published, result.total));
    }

    flashTo(
      PRICES_PAGE,
      "success",
      `${published.applied} قیمت دارای اجماع ثبت شد (${result.total} ردیف خوانده شد، ${published.unmatched} بدون تطبیق)${blockedNote(published)}. نمایش عمومی بر اساس تنظیمات سایت کنترل می‌شود.`,
    );
  } catch (error) {
    rethrowNextControlError(error);
    if (error instanceof Error && error.message === "PRICE_BOT_ALREADY_RUNNING") {
      flashTo(PRICES_PAGE, "error", "ربات هم‌اکنون در حال اجرا است؛ لطفاً چند لحظه صبر کنید.");
    }
    console.error(error);
    flashTo(PRICES_PAGE, "error", "به‌روزرسانی قیمت‌ها ناموفق بود؛ لاگ سرور را ببینید.");
  }
}

export async function publishAllQuotesAction(): Promise<void> {
  const user = await guard();
  try {
    const published = await publishPendingQuotes(user.id);
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: "price_bot.publish_all",
      entity: "PriceQuote",
      entityId: "batch",
      meta: {
        applied: published.applied,
        unmatched: published.unmatched,
        blocked: published.blocked,
      },
    });
    revalidatePrices(published.slugs);

    if (!published.applied) {
      flashTo(BOT_PAGE, "error", noPublishReason(published));
    }

    flashTo(
      BOT_PAGE,
      "success",
      `${published.applied} قیمت دارای اجماع ۳ منبع ثبت و منتشر شد${published.unmatched ? `؛ ${published.unmatched} پیشنهاد بدون تطبیق باقی ماند` : ""}${blockedNote(published)}.`,
    );
  } catch (error) {
    rethrowNextControlError(error);
    console.error(error);
    flashTo(BOT_PAGE, "error", "انتشار قیمت‌ها ناموفق بود.");
  }
}

export async function publishProductPriceAction(formData: FormData): Promise<void> {
  const user = await guard();
  const productId = str(formData, "productId");
  const variantIdRaw = str(formData, "variantId");
  const variantId = variantIdRaw ? variantIdRaw : null;
  const overrideReason = sanitizeText(str(formData, "overrideReason"), 200);
  if (!productId) flashTo(BOT_PAGE, "error", "محصول انتخاب نشده است.");

  const rawAmount = toEnglishDigits(str(formData, "amount")).replace(/[^\d]/g, "");
  let overrideAmount: number | undefined;
  if (rawAmount) {
    const parsed = Number(rawAmount);
    if (!Number.isFinite(parsed) || parsed < 1_000 || parsed > 100_000_000_000) {
      flashTo(BOT_PAGE, "error", "مبلغ واردشده معتبر نیست.");
    }
    if (overrideReason.length < 3) {
      flashTo(BOT_PAGE, "error", "برای ثبت یا ویرایش دستی مبلغ، وارد کردن علت (حداقل ۳ کاراکتر) الزامی است.");
    }
    overrideAmount = parsed;
  }

  try {
    const published = await publishPendingQuotes(user.id, {
      productId,
      variantId,
      overrideAmount,
      overrideReason: overrideAmount ? overrideReason : undefined,
    });
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: overrideAmount ? "price_bot.publish_edited" : "price_bot.publish_one",
      entity: variantId ? "ProductVariant" : "Product",
      entityId: variantId ?? productId,
      meta: {
        productId,
        variantId,
        applied: published.applied,
        overrideAmount: overrideAmount ?? null,
        overrideReason: overrideAmount ? overrideReason : null,
        blocked: published.blocked,
      },
    });
    revalidatePrices(published.slugs);

    if (!published.applied) {
      flashTo(BOT_PAGE, "error", noPublishReason(published));
    }
    flashTo(
      BOT_PAGE,
      "success",
      overrideAmount
        ? `${published.applied} قیمت با مبلغ ویرایش‌شده و ثبت علت در ممیزی منتشر شد.`
        : `${published.applied} قیمت اجماع وزن‌دار چند منبع منتشر شد.`,
    );
  } catch (error) {
    rethrowNextControlError(error);
    console.error(error);
    flashTo(BOT_PAGE, "error", "انتشار قیمت ناموفق بود؛ لاگ سرور را ببینید.");
  }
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
  flashTo(BOT_PAGE, "success", "تطبیق تأیید شد و در انتشار بعدی اعمال می‌شود.");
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
