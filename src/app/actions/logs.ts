"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { assertSameOrigin } from "@/lib/security";
import { logAudit } from "@/lib/audit";

const LOGS_PAGE = "/admin/logs";

function flashTo(key: "success" | "error", message: string): never {
  redirect(`${LOGS_PAGE}?${key}=${encodeURIComponent(message)}`);
}

async function guard() {
  const user = await requirePermission("system.view");
  try {
    await assertSameOrigin();
  } catch {
    flashTo("error", "درخواست نامعتبر است.");
  }
  return user;
}

function str(formData: FormData, key: string): string {
  return String(formData.get(key) ?? "").trim();
}

/** علامت‌گذاری یک خطا به‌عنوان حل‌شده (با تکرار دوباره، خودکار باز می‌شود) */
export async function resolveErrorAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  if (!id) flashTo("error", "شناسهٔ خطا نامعتبر است.");

  const updated = await prisma.errorLog
    .update({
      where: { id },
      data: { resolvedAt: new Date(), resolvedBy: user.name || user.email },
    })
    .catch(() => null);
  if (!updated) flashTo("error", "خطا یافت نشد.");

  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "error_log.resolve",
    entity: "ErrorLog",
    entityId: id,
    meta: { fingerprint: updated.fingerprint, message: updated.message.slice(0, 200) },
  });
  revalidatePath(LOGS_PAGE);
  flashTo("success", "خطا حل‌شده علامت خورد.");
}

/** بازگرداندن یک خطای حل‌شده به صف بررسی */
export async function reopenErrorAction(formData: FormData): Promise<void> {
  const user = await guard();
  const id = str(formData, "id");
  if (!id) flashTo("error", "شناسهٔ خطا نامعتبر است.");

  await prisma.errorLog
    .update({ where: { id }, data: { resolvedAt: null, resolvedBy: null } })
    .catch(() => null);
  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "error_log.reopen",
    entity: "ErrorLog",
    entityId: id,
  });
  revalidatePath(LOGS_PAGE);
  flashTo("success", "خطا به صف بررسی برگشت.");
}

/** حذف خطاهای حل‌شدهٔ قدیمی‌تر از ۳۰ روز */
export async function purgeResolvedErrorsAction(): Promise<void> {
  const user = await guard();
  const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1000);
  const result = await prisma.errorLog
    .deleteMany({ where: { resolvedAt: { lt: cutoff } } })
    .catch(() => ({ count: 0 }));

  await logAudit({
    userId: user.id,
    actorEmail: user.email,
    action: "error_log.purge",
    entity: "ErrorLog",
    entityId: null,
    meta: { deleted: result.count, cutoff: cutoff.toISOString() },
  });
  revalidatePath(LOGS_PAGE);
  flashTo("success", `${result.count} خطای حل‌شدهٔ قدیمی پاک شد.`);
}
