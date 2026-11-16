import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

export default async function AdminAuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; entity?: string }>;
}) {
  await requirePermission("audit.view");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const entity = (params.entity ?? "").slice(0, 40);

  const [logs, total, entities] = await Promise.all([
    prisma.auditLog.findMany({
      where: entity ? { entity } : {},
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { user: { select: { name: true, role: true } } },
    }),
    prisma.auditLog.count({ where: entity ? { entity } : {} }),
    prisma.auditLog.findMany({ distinct: ["entity"], select: { entity: true }, take: 40 }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader
        title="گزارش رویدادها"
        description="ورودها، تغییرات کاتالوگ، قیمت‌ها، تنظیمات و کاربران ثبت می‌شود. دادهٔ حساس در لاگ ذخیره نمی‌شود."
      />

      <div className="mb-4 flex flex-wrap gap-1.5">
        <Link
          href="/admin/audit"
          className={`rounded-lg border px-3 py-1.5 text-2xs ${
            !entity ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 bg-white text-steel-600"
          }`}
        >
          همه ({formatNumber(total)})
        </Link>
        {entities.map((item) => (
          <Link
            key={item.entity}
            href={`/admin/audit?entity=${encodeURIComponent(item.entity)}`}
            className={`rounded-lg border px-3 py-1.5 text-2xs ${
              entity === item.entity ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 bg-white text-steel-600"
            }`}
          >
            {item.entity}
          </Link>
        ))}
      </div>

      {logs.length ? (
        <>
          <AdminTable head={["زمان", "کاربر", "اقدام", "موجودیت", "شناسه", "IP", "جزئیات"]}>
            {logs.map((log) => (
              <tr key={log.id}>
                <td className="whitespace-nowrap px-3 py-2 text-2xs text-steel-500">{formatJalali(log.createdAt, true)}</td>
                <td className="px-3 py-2 text-2xs text-ink-900">{log.user?.name ?? log.actorEmail ?? "سیستم"}</td>
                <td className="px-3 py-2 font-mono text-2xs text-steel-700" dir="ltr">
                  {log.action}
                </td>
                <td className="px-3 py-2 text-2xs text-steel-600">{log.entity}</td>
                <td className="max-w-[10rem] truncate px-3 py-2 font-mono text-[0.6rem] text-steel-400" dir="ltr">
                  {log.entityId ?? "—"}
                </td>
                <td className="px-3 py-2 font-mono text-[0.6rem] text-steel-400" dir="ltr">
                  {log.ip ?? "—"}
                </td>
                <td className="max-w-[14rem] truncate px-3 py-2 text-[0.6rem] text-steel-500" dir="ltr">
                  {log.meta ? JSON.stringify(log.meta) : "—"}
                </td>
              </tr>
            ))}
          </AdminTable>

          {totalPages > 1 ? (
            <nav aria-label="صفحه‌بندی" className="mt-4 flex justify-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                const query = new URLSearchParams();
                if (entity) query.set("entity", entity);
                if (pageNumber > 1) query.set("page", String(pageNumber));
                return (
                  <Link
                    key={pageNumber}
                    href={`/admin/audit${query.size ? `?${query}` : ""}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-2xs ${
                      pageNumber === page ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 bg-white text-steel-600"
                    }`}
                  >
                    {formatNumber(pageNumber)}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState title="رویدادی ثبت نشده است" />
      )}
    </>
  );
}
