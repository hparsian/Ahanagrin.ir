import { prisma } from "@/lib/db";
import { getClientContext } from "@/lib/auth/session";
import { hashIp } from "@/lib/security";
import type { Prisma } from "@prisma/client";

type AuditInput = {
  userId?: string | null;
  actorEmail?: string | null;
  action: string;
  entity: string;
  entityId?: string | null;
  meta?: Prisma.InputJsonValue;
};

/** ثبت رخدادهای حساس مدیریتی — بدون دادهٔ محرمانه */
export async function logAudit(input: AuditInput): Promise<void> {
  try {
    const { ip } = await getClientContext();
    await prisma.auditLog.create({
      data: {
        userId: input.userId ?? null,
        actorEmail: input.actorEmail ?? null,
        action: input.action,
        entity: input.entity,
        entityId: input.entityId ?? null,
        meta: input.meta,
        // IP فقط به‌صورت هش ذخیره می‌شود (حریم خصوصی)
        ip: ip && ip !== "unknown" ? hashIp(ip) : null,
      },
    });
  } catch (error) {
    console.error("[audit] ثبت لاگ ناموفق بود", error);
  }
}
