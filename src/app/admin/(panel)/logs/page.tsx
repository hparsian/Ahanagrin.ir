import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card, EmptyState, StatCard } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { formatJalali, formatNumber, relativeTimeFa } from "@/lib/format";
import { readReleaseInfo } from "@/lib/release-info";
import { purgeResolvedErrorsAction, reopenErrorAction, resolveErrorAction } from "@/app/actions/logs";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 25;

const SOURCE_LABEL: Record<string, string> = {
  server: "سرور",
  client: "مرورگر",
  health: "سلامت",
  action: "اکشن",
  build: "بیلد",
};

const STATUS_FILTERS = [
  { key: "open", label: "باز" },
  { key: "resolved", label: "حل‌شده" },
  { key: "all", label: "همه" },
] as const;

export default async function AdminLogsPage({
  searchParams,
}: {
  searchParams: Promise<{
    page?: string;
    status?: string;
    source?: string;
    env?: string;
    success?: string;
    error?: string;
  }>;
}) {
  await requirePermission("system.view");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const status = STATUS_FILTERS.some((filter) => filter.key === params.status) ? params.status! : "open";
  const source = (params.source ?? "").slice(0, 30);
  const env = (params.env ?? "").slice(0, 30);

  const where = {
    ...(status === "resolved" ? { resolvedAt: { not: null } } : status === "all" ? {} : { resolvedAt: null }),
    ...(source ? { source } : {}),
    ...(env ? { environment: env } : {}),
  };

  const dayAgo = new Date(Date.now() - 24 * 3600 * 1000);
  const [logs, total, openCount, recentCount, resolvedCount, sources, environments, release, auditTail] =
    await Promise.all([
      prisma.errorLog.findMany({
        where,
        orderBy: [{ lastSeenAt: "desc" }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      prisma.errorLog.count({ where }),
      prisma.errorLog.count({ where: { resolvedAt: null } }),
      prisma.errorLog.count({ where: { lastSeenAt: { gte: dayAgo } } }),
      prisma.errorLog.count({ where: { resolvedAt: { not: null } } }),
      prisma.errorLog.findMany({ distinct: ["source"], select: { source: true }, take: 20 }),
      prisma.errorLog.findMany({ distinct: ["environment"], select: { environment: true }, take: 10 }),
      readReleaseInfo(),
      prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 10 }),
    ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <>
      <AdminPageHeader
        title="خطاها و لاگ‌ها"
        description="خطاهای سرور (instrumentation) و مرورگر (مرزهای خطا) اینجا ثبت می‌شوند. خطای تکراری یک ردیف با شمارنده است و با تکرار دوباره، خودکار باز می‌شود."
      />

      <Flash error={params.error} success={params.success} />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="خطاهای باز"
          value={formatNumber(openCount)}
          tone={openCount ? "ember" : "green"}
          hint={openCount ? "نیاز به بررسی" : "چیزی در صف نیست"}
          icon="activity"
        />
        <StatCard label="۲۴ ساعت گذشته" value={formatNumber(recentCount)} hint="شامل تکرارها" icon="server" />
        <StatCard label="حل‌شده" value={formatNumber(resolvedCount)} hint="در انتظار پاک‌سازی دوره‌ای" icon="shield" />
        <StatCard
          label="محیط اجرا"
          value={release.environment === "production" ? "سایت زنده" : release.environment === "staging" ? "محیط آزمایشی" : release.environment}
          hint={`کامیت: ${release.commit.slice(0, 7)}${release.deployedAt ? ` — ${formatJalali(release.deployedAt, true)}` : ""}`}
          icon="server"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {STATUS_FILTERS.map((filter) => (
          <Link
            key={filter.key}
            href={`/admin/logs?status=${filter.key}${source ? `&source=${encodeURIComponent(source)}` : ""}${env ? `&env=${encodeURIComponent(env)}` : ""}`}
            className={`rounded-lg border px-3 py-1.5 text-2xs font-medium ${
              status === filter.key
                ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F]"
            }`}
          >
            {filter.label}
          </Link>
        ))}
        <span className="mx-1 h-4 w-px bg-[#CFD2C8]" aria-hidden="true" />
        {sources.map((item) => (
          <Link
            key={item.source}
            href={`/admin/logs?status=${status}&source=${encodeURIComponent(item.source)}${env ? `&env=${encodeURIComponent(env)}` : ""}`}
            className={`rounded-lg border px-3 py-1.5 text-2xs font-medium ${
              source === item.source
                ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F]"
            }`}
          >
            {SOURCE_LABEL[item.source] ?? item.source}
          </Link>
        ))}
        {environments.length > 1
          ? environments.map((item) => (
              <Link
                key={item.environment}
                href={`/admin/logs?status=${status}&env=${encodeURIComponent(item.environment)}${source ? `&source=${encodeURIComponent(source)}` : ""}`}
                className={`rounded-lg border px-3 py-1.5 font-mono text-2xs ${
                  env === item.environment
                    ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                    : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F]"
                }`}
                dir="ltr"
              >
                {item.environment}
              </Link>
            ))
          : null}
        {(source || env) && (
          <Link href={`/admin/logs?status=${status}`} className="rounded-lg border border-[#E7E8E1] px-3 py-1.5 text-2xs text-[#7A8079]">
            حذف فیلترها
          </Link>
        )}
      </div>

      {logs.length ? (
        <>
          <AdminTable head={["آخرین بار", "تعداد", "منبع", "پیام", "مسیر", "محیط", "وضعیت", "اقدام"]}>
            {logs.map((log) => (
              <tr key={log.id} className="align-top hover:bg-[#F0F0E9]/50">
                <td className="whitespace-nowrap px-3.5 py-2 text-2xs text-[#545A56] tabular-nums">
                  {relativeTimeFa(log.lastSeenAt)}
                  <span className="mt-0.5 block text-[0.62rem] text-[#7A8079]">{formatJalali(log.lastSeenAt, true)}</span>
                </td>
                <td className="px-3.5 py-2 text-2xs font-semibold tabular-nums text-[#111412]">
                  {formatNumber(log.count)}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2 text-2xs text-[#545A56]">
                  {SOURCE_LABEL[log.source] ?? log.source}
                </td>
                <td className="max-w-[22rem] px-3.5 py-2 text-2xs text-[#111412]">
                  <p className="line-clamp-2" title={log.message}>
                    {log.message}
                  </p>
                  {log.stack ? (
                    <details className="mt-1">
                      <summary className="cursor-pointer text-[0.65rem] text-[#24382F]">جزئیات فنی</summary>
                      <pre className="mt-1.5 max-h-48 overflow-auto rounded-md bg-[#111412] p-2 text-[0.62rem] leading-5 text-[#E7E8E1]" dir="ltr">
                        {log.stack}
                      </pre>
                      {log.context ? (
                        <pre className="mt-1 max-h-32 overflow-auto rounded-md bg-[#F0F0E9] p-2 text-[0.62rem] leading-5 text-[#545A56]" dir="ltr">
                          {JSON.stringify(log.context, null, 2)}
                        </pre>
                      ) : null}
                    </details>
                  ) : null}
                </td>
                <td className="max-w-[10rem] truncate px-3.5 py-2 font-mono text-[0.65rem] text-[#545A56]" dir="ltr">
                  {log.method ? `${log.method} ` : ""}
                  {log.routePath ?? log.path ?? "—"}
                </td>
                <td className="px-3.5 py-2 font-mono text-[0.65rem] text-[#545A56]" dir="ltr">
                  {log.environment}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2 text-2xs">
                  {log.resolvedAt ? (
                    <span className="text-emerald-700">
                      حل‌شده
                      {log.resolvedBy ? <span className="block text-[0.62rem] text-[#7A8079]">{log.resolvedBy}</span> : null}
                    </span>
                  ) : (
                    <span className="text-amber-700">باز</span>
                  )}
                </td>
                <td className="px-3.5 py-2">
                  <form action={log.resolvedAt ? reopenErrorAction : resolveErrorAction}>
                    <input type="hidden" name="id" value={log.id} />
                    <SubmitButton variant="outline" size="sm">
                      {log.resolvedAt ? "بازگشایی" : "حل شد"}
                    </SubmitButton>
                  </form>
                </td>
              </tr>
            ))}
          </AdminTable>

          {totalPages > 1 ? (
            <nav aria-label="صفحه‌بندی" className="mt-4 flex justify-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                const query = new URLSearchParams({ status });
                if (source) query.set("source", source);
                if (env) query.set("env", env);
                if (pageNumber > 1) query.set("page", String(pageNumber));
                return (
                  <Link
                    key={pageNumber}
                    href={`/admin/logs?${query}`}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-2xs tabular-nums ${
                      pageNumber === page
                        ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                        : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F]"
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
        <EmptyState
          title="خطایی ثبت نشده است"
          body="خطاهای سرور و مرورگر به‌صورت خودکار اینجا ثبت می‌شوند؛ خالی بودن این صفحه یعنی چیزی برای بررسی نیست."
        />
      )}

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="چطور خطاها گرفته می‌شوند" className="xl:col-span-2">
          <ul className="space-y-2 text-2xs leading-6 text-[#343B36]">
            <li>
              <strong className="font-semibold text-[#111412]">خطای سرور:</strong> با <code className="font-mono text-[0.68rem]" dir="ltr">instrumentation.onRequestError</code> — هر
              خطای route، server action و رندر صفحه ثبت می‌شود.
            </li>
            <li>
              <strong className="font-semibold text-[#111412]">خطای مرورگر:</strong> مرزهای خطا در <code className="font-mono text-[0.68rem]" dir="ltr">app/error.tsx</code> و{" "}
              <code className="font-mono text-[0.68rem]" dir="ltr">app/global-error.tsx</code> آن را به{" "}
              <code className="font-mono text-[0.68rem]" dir="ltr">POST /api/errors</code> می‌فرستند (محدودیت نرخ دارد).
            </li>
            <li>
              <strong className="font-semibold text-[#111412]">تضمین کیفیت در GitHub Actions:</strong> پیش از استقرار روی سرور، تمام بررسی‌های{" "}
              <code className="font-mono text-[0.68rem]" dir="ltr">lint / typecheck / test / Playwright E2E</code> روی دیتابیس آزمایشی گیت‌هاب و پس از انتشار اسکریپت{" "}
              <code className="font-mono text-[0.68rem]" dir="ltr">scripts/smoke.mjs</code> روی سایت زنده اجرا می‌شوند.
            </li>
          </ul>
        </Card>

        <Card title="آخرین رخدادهای مدیریتی">
          {auditTail.length ? (
            <ul className="space-y-1.5 text-2xs">
              {auditTail.map((log) => (
                <li key={log.id} className="flex items-baseline justify-between gap-2 border-b border-[#E7E8E1] pb-1.5 last:border-b-0">
                  <span className="truncate font-mono text-[0.65rem] text-[#24382F]" dir="ltr">
                    {log.action}
                  </span>
                  <span className="shrink-0 text-[0.65rem] text-[#7A8079]">{relativeTimeFa(log.createdAt)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-2xs text-[#545A56]">رخدادی ثبت نشده است.</p>
          )}
          <Link href="/admin/audit" className="mt-3 inline-block text-2xs font-semibold text-[#24382F] underline">
            گزارش کامل رویدادها
          </Link>
        </Card>
      </div>

      <div className="mt-4">
        <Card title="نگهداری">
          <p className="text-2xs leading-6 text-[#545A56]">
            خطاهای حل‌شدهٔ قدیمی‌تر از ۳۰ روز با دکمهٔ زیر پاک می‌شوند. خطاهای باز هرگز به‌صورت خودکار حذف نمی‌شوند.
          </p>
          <form action={purgeResolvedErrorsAction} className="mt-3">
            <SubmitButton variant="outline" size="sm">
              پاک‌سازی خطاهای حل‌شدهٔ قدیمی
            </SubmitButton>
          </form>
        </Card>
      </div>
    </>
  );
}
