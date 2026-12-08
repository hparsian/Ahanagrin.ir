"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/security";
import { logAudit } from "@/lib/audit";
import { CONFIRMED_MATCH_SCORE, publishPendingQuotes, runPriceBot } from "@/lib/price-bot";

const PAGE = "/admin/price-bot";

function flash(key: "success" | "error", message: string): never {
  redirect(`${PAGE}?${key}=${encodeURIComponent(message)}`);
}

async function guard() {
  const user = await requirePermission("prices.manage");
  try {
    await assertSameOrigin();
  } catch {
    flash("error", "درخواست نامعتبر است.");
  }
  return user;
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** بررسی همهٔ منابع فعال و ذخیرهٔ قیمت‌های پیشنهادی (بدون انتشار) */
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
    revalidatePath(PAGE);
    const failed = result.sources.filter((source) => source.error).length;
    const failedNote = failed ? ` (${failed} منبع خطا داد)` : "";
    flash(
      "success",
      `بررسی انجام شد: ${result.total} قیمت از ${result.sources.length - failed} منبع${failedNote}؛ ${result.matched} مورد به محصول وصل شد.`,
    );
  } catch (error) {
    console.error(error);
    flash("error", "اجرای ربات ناموفق بود؛ لاگ سرور را ببینید.");
  }
}

/** انتشار همهٔ قیمت‌های پیشنهادیِ متصل به محصول روی سایت زنده */
export async function publishAllQuotesAction(): Promise<void> {
  const user = await guard();
  try {
    const { applied, unmatched } = await publishPendingQuotes(user.id);
    await logAudit({
      userId: user.id,
      actorEmail: user.email,
      action: "price_bot.publish_all",
      entity: "PriceQuote",
      entityId: "batch",
      meta: { applied, unmatched },
    });
    revalidatePath("/");
    revalidatePath("/prices");
    revalidatePath("/products");
    revalidatePath("/admin/prices");
    revalidatePath(PAGE);

    if (!applied) {
      flash(
        "error",
        unmatched
          ? "هیچ پیشنهادی به محصول متصل نبود؛ ابتدا «بررسی منابع» را اجرا کنید یا قیمت‌ها را دستی ثبت کنید."
          : "قیمت پیشنهادی برای انتشار وجود ندارد.",
      );
    }
    flash(
      "success",
      `${applied} قیمت روی سایت منتشر شد و «قیمت روز» فعال است${unmatched ? `؛ ${unmatched} پیشنهاد بدون تطبیق باقی ماند` : ""}.`,
    );
  } catch (error) {
    console.error(error);
    flash("error", "انتشار قیمت‌ها ناموفق بود.");
  }
}

/** نادیده گرفتن یک پیشنهاد */
export async function ignoreQuoteAction(formData: FormData): Promise<void> {
  await guard();
  const id = str(formData, "id");
  if (!id) flash("error", "شناسهٔ پیشنهاد نامعتبر است.");
  await prisma.priceQuote.update({ where: { id }, data: { status: "IGNORED" } }).catch(() => null);
  revalidatePath(PAGE);
  flash("success", "پیشنهاد نادیده گرفته شد.");
}

/** اتصال دستی یک پیشنهاد بدون تطبیق به یک محصول */
export async function linkQuoteAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  const productId = str(formData, "productId");
  if (!id || !productId) flash("error", "پیشنهاد یا محصول انتخاب نشده است.");
  const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true, name: true } });
  if (!product) flash("error", "محصول یافت نشد.");
  // انتخاب دستی مدیر یعنی تأیید تطبیق، پس امتیاز حد آستانهٔ انتشار را می‌گیرد
  await prisma.priceQuote
    .update({ where: { id }, data: { productId: product.id, matchScore: CONFIRMED_MATCH_SCORE } })
    .catch(() => null);
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_quote.link",
    entity: "PriceQuote",
    entityId: id,
    meta: { productId: product.id, productName: product.name },
  });
  revalidatePath(PAGE);
  flash("success", `پیشنهاد به «${product.name}» متصل شد.`);
}

/** تأیید تطبیق ضعیف (هم‌نوع بودن بدون تطبیق سایز) توسط مدیر */
export async function confirmQuoteAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  if (!id) flash("error", "شناسهٔ پیشنهاد نامعتبر است.");
  const quote = await prisma.priceQuote.findUnique({ where: { id }, select: { productId: true } });
  if (!quote?.productId) flash("error", "این پیشنهاد به محصولی متصل نیست.");
  await prisma.priceQuote.update({
    where: { id },
    data: { matchScore: CONFIRMED_MATCH_SCORE },
  });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_quote.confirm_match",
    entity: "PriceQuote",
    entityId: id,
    meta: { productId: quote.productId },
  });
  revalidatePath(PAGE);
  flash("success", "تطبیق تأیید شد و در انتشار بعدی اعمال می‌شود.");
}

/** فعال/غیرفعال کردن یک منبع قیمت */
export async function togglePriceSourceAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  const source = id ? await prisma.priceSource.findUnique({ where: { id } }) : null;
  if (!source) flash("error", "منبع یافت نشد.");
  await prisma.priceSource.update({ where: { id: source.id }, data: { isActive: !source.isActive } });
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "price_source.toggle",
    entity: "PriceSource",
    entityId: source.id,
    meta: { url: source.url, isActive: !source.isActive },
  });
  revalidatePath(PAGE);
  flash("success", `منبع «${source.name}» ${source.isActive ? "غیرفعال" : "فعال"} شد.`);
}
