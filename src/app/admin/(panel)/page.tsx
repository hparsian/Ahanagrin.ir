import Link from "next/link";
import type { InquiryStatus } from "@prisma/client";
import { AlertCircle, ArrowUpLeft, CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { can } from "@/lib/permissions";
import { getSettings } from "@/lib/settings";
import { formatJalali, formatNumber, relativeTimeFa } from "@/lib/format";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/constants";
import { AdminPageHeader, AdminTable, Card, EmptyState, StatCard } from "@/components/admin/form";
import { InquiryTrendChart } from "@/components/admin/InquiryTrendChart";

export const dynamic = "force-dynamic";

const INQUIRY_STATUS_TEXT_COLOR: Record<InquiryStatus, string> = {
  NEW: "text-[#1E2228] font-semibold",
  IN_PROGRESS: "text-[#C2410C] font-medium",
  WAITING_CUSTOMER: "text-amber-700 font-medium",
  QUOTED: "text-emerald-700 font-medium",
  CLOSED: "text-[#5B6470]",
  CANCELLED: "text-[#858D97]",
  SPAM: "text-red-700",
};

function tehranDateKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tehran",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

function tehranShortLabel(date: Date): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    month: "numeric",
    day: "numeric",
  }).format(date);
}

export default async function AdminDashboardPage() {
  const user = await requirePermission("dashboard.view");
  const settings = await getSettings();

  const now = new Date();
  const todayStart = new Date(now);
  todayStart.setHours(0, 0, 0, 0);

  const sevenDaysAgo = new Date(now);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const showAudit = can(user.role, "audit.view");

  const [
    newInquiries,
    inProgressInquiries,
    todayInquiries,
    totalInquiries,
    activeProducts,
    activeVariants,
    publishedArticles,
    customers,
    publishedPrices,
    recent,
    weekRows,
    statusGroups,
    recentAudit,
  ] = await Promise.all([
    prisma.inquiry.count({ where: { status: "NEW" } }),
    prisma.inquiry.count({ where: { status: { in: ["IN_PROGRESS", "WAITING_CUSTOMER"] } } }),
    prisma.inquiry.count({ where: { createdAt: { gte: todayStart } } }),
    prisma.inquiry.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.productVariant.count({ where: { isActive: true } }),
    prisma.article.count({ where: { status: "PUBLISHED" } }),
    prisma.customer.count(),
    prisma.product.count({ where: { pricePublished: true, priceMode: "FIXED" } }),
    prisma.inquiry.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        trackingCode: true,
        type: true,
        status: true,
        name: true,
        phone: true,
        city: true,
        productNameText: true,
        createdAt: true,
      },
    }),
    prisma.inquiry.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { createdAt: true },
    }),
    prisma.inquiry.groupBy({
      by: ["status"],
      _count: { _all: true },
    }),
    showAudit
      ? prisma.auditLog.findMany({
          orderBy: { createdAt: "desc" },
          take: 5,
          include: { user: { select: { name: true } } },
        })
      : Promise.resolve([]),
  ]);

  const countByDate = new Map<string, number>();
  for (const row of weekRows) {
    const key = tehranDateKey(row.createdAt);
    countByDate.set(key, (countByDate.get(key) ?? 0) + 1);
  }

  const days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - idx));
    const dateKey = tehranDateKey(d);
    return {
      dateKey,
      label: idx === 6 ? "امروز" : tehranShortLabel(d),
      count: countByDate.get(dateKey) ?? 0,
    };
  });

  const pipelineStatuses: InquiryStatus[] = ["NEW", "IN_PROGRESS", "WAITING_CUSTOMER", "QUOTED", "CLOSED"];
  const pipeline = pipelineStatuses.map((status) => ({
    status,
    count: statusGroups.find((g) => g.status === status)?._count._all ?? 0,
  }));

  const checks = [
    {
      ok: Boolean(settings.phone || settings.mobile),
      label: "شمارهٔ تماس فروش",
      hint: "بدون شماره، دکمهٔ تماس در سایت نمایش داده نمی‌شود.",
      href: "/admin/settings",
    },
    {
      ok: Boolean(settings.whatsapp || settings.mobile),
      label: "واتس‌اپ فروش",
      hint: "برای فعال‌شدن دکمهٔ واتس‌اپ، شماره ثبت کنید.",
      href: "/admin/settings",
    },
    {
      ok: Boolean(settings.officeMapUrl),
      label: "لینک نقشهٔ دفتر",
      hint: "لینک نقشه یا مسیریابی دفتر ثبت نشده است.",
      href: "/admin/settings",
    },
    {
      ok: settings.pricesEnabled,
      label: "سامانهٔ قیمت روز",
      hint: "غیرفعال است؛ همهٔ محصولات استعلامی نمایش داده می‌شوند.",
      href: "/admin/prices",
    },
    {
      ok: settings.analyticsEnabled,
      label: "تحلیل ترافیک (GA4 / GTM)",
      hint: "بدون شناسه، هیچ اسکریپت تحلیلی بارگذاری نمی‌شود.",
      href: "/admin/seo",
    },
    {
      ok: Boolean(settings.searchConsoleVerification),
      label: "تأیید Search Console",
      hint: "کد تأیید مالکیت ثبت نشده است.",
      href: "/admin/seo",
    },
  ];

  const completedChecks = checks.filter((c) => c.ok).length;

  return (
    <>
      <AdminPageHeader
        title={`داشبورد ${settings.brandName}`}
        description={`امروز ${formatJalali(now, true)} · ${formatNumber(todayInquiries)} درخواست جدید امروز ثبت شده است.`}
        action={
          <>
            <Link
              href="/admin/prices"
              className="rounded-lg border border-[#CDD1D6] bg-white px-3.5 py-2 text-xs font-medium text-[#15181C] transition-colors hover:border-[#1E2228]"
            >
              ثبت قیمت روز
            </Link>
            <Link
              href="/admin/inquiries?status=NEW"
              className="rounded-lg bg-[#1E2228] px-3.5 py-2 text-xs font-semibold text-[#F4F4F2] transition-colors hover:bg-[#15181C]"
            >
              استعلام‌های جدید ({formatNumber(newInquiries)})
            </Link>
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="استعلام جدید"
          value={formatNumber(newInquiries)}
          tone={newInquiries > 0 ? "ember" : "default"}
          hint="نیازمند بررسی اولیه"
          href="/admin/inquiries?status=NEW"
          icon="inbox"
        />
        <StatCard
          label="در حال پیگیری"
          value={formatNumber(inProgressInquiries)}
          hint="در دست بررسی یا انتظار پاسخ"
          href="/admin/inquiries?status=IN_PROGRESS"
          icon="activity"
        />
        <StatCard
          label="کل استعلام‌ها"
          value={formatNumber(totalInquiries)}
          hint={`امروز: ${formatNumber(todayInquiries)} مورد`}
          href="/admin/inquiries"
          icon="layers"
        />
        <StatCard
          label="محصولات فعال"
          value={formatNumber(activeProducts)}
          hint={`${formatNumber(activeVariants)} تنوع فنی`}
          href="/admin/products"
          icon="box"
        />
        <StatCard
          label="قیمت منتشرشده"
          value={formatNumber(publishedPrices)}
          hint={settings.pricesEnabled ? "سامانه قیمت روز فعال" : "سامانه قیمت روز غیرفعال"}
          tone={settings.pricesEnabled ? "green" : "amber"}
          href="/admin/prices"
          icon="tag"
        />
        <StatCard
          label="مشتریان و محتوا"
          value={formatNumber(customers)}
          hint={`${formatNumber(publishedArticles)} مقاله منتشرشده`}
          href="/admin/customers"
          icon="users"
        />
      </div>

      <div className="mt-5 grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card
            title="پایش درخواست‌های ۷ روز اخیر و قیف وضعیت"
            description="آمار واقعی ثبت‌شده از فرم‌های استعلام، پیش‌فاکتور و تماس"
            headerAction={
              <Link
                href="/admin/inquiries"
                className="inline-flex items-center gap-1 text-2xs font-medium text-[#1E2228] hover:underline"
              >
                <span>مدیریت صف استعلام‌ها</span>
                <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            }
          >
            <InquiryTrendChart days={days} pipeline={pipeline} totalInquiries={totalInquiries} />
          </Card>

          <Card
            title="آخرین درخواست‌ها"
            description="هشت درخواست اخیر ثبت‌شده از سایت"
            headerAction={
              <Link href="/admin/inquiries" className="text-2xs font-medium text-[#1E2228] hover:underline">
                مشاهدهٔ همه
              </Link>
            }
          >
            {recent.length ? (
              <AdminTable head={["کد پیگیری", "نوع", "نام / تلفن", "محصول", "وضعیت", "زمان"]}>
                {recent.map((inquiry) => (
                  <tr key={inquiry.id} className="hover:bg-[#FFFFFF]/50">
                    <td className="px-3.5 py-2.5 font-mono text-2xs" dir="ltr">
                      <Link
                        href={`/admin/inquiries/${inquiry.id}`}
                        className="font-semibold text-[#1E2228] hover:underline"
                      >
                        {inquiry.trackingCode}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-[#5B6470]">
                      {INQUIRY_TYPE_LABEL[inquiry.type]}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <span className="block font-medium text-[#15181C]">{inquiry.name}</span>
                      <span className="font-mono text-2xs text-[#5B6470] tabular-nums" dir="ltr">
                        {inquiry.phone}
                      </span>
                    </td>
                    <td className="max-w-[11rem] truncate px-3.5 py-2.5 text-[#5B6470]">
                      {inquiry.productNameText ?? "—"}
                    </td>
                    <td className={`whitespace-nowrap px-3.5 py-2.5 text-2xs ${INQUIRY_STATUS_TEXT_COLOR[inquiry.status]}`}>
                      {INQUIRY_STATUS_LABEL[inquiry.status]}
                    </td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#5B6470] tabular-nums">
                      {relativeTimeFa(inquiry.createdAt)}
                    </td>
                  </tr>
                ))}
              </AdminTable>
            ) : (
              <EmptyState title="هنوز درخواستی ثبت نشده است" body="با ثبت اولین استعلام از سایت، این جدول پر می‌شود." />
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card
            title="وضعیت تکمیل زیرساخت سایت"
            description={`${formatNumber(completedChecks)} از ${formatNumber(checks.length)} مورد پیکربندی شده`}
          >
            <ul className="divide-y divide-[#E6E7E8]">
              {checks.map((check) => (
                <li key={check.label} className="flex items-start gap-2.5 py-2.5 first:pt-0 last:pb-0">
                  {check.ok ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  ) : (
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                  )}
                  <div className="min-w-0 flex-1">
                    <Link
                      href={check.href}
                      className="text-2xs font-semibold text-[#15181C] hover:text-[#1E2228] hover:underline"
                    >
                      {check.label}
                    </Link>
                    <p className="mt-0.5 text-[0.68rem] leading-5 text-[#5B6470]">
                      {check.ok ? "تکمیل‌شده و فعال" : check.hint}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="دسترسی سریع عملیات">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "محصول جدید", href: "/admin/products/new" },
                { label: "به‌روزرسانی قیمت", href: "/admin/prices" },
                { label: "مقاله جدید", href: "/admin/articles/new" },
                { label: "تنظیمات تماس", href: "/admin/settings" },
                { label: "سئو و متا", href: "/admin/seo" },
                { label: "سلامت سیستم", href: "/admin/system" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center justify-between rounded-lg border border-[#CDD1D6] bg-[#FFFFFF]/40 px-3 py-2.5 text-2xs font-medium text-[#15181C] transition-colors hover:border-[#1E2228] hover:bg-white"
                >
                  <span>{item.label}</span>
                  <ArrowUpLeft className="h-3.5 w-3.5 text-[#5B6470]" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </Card>

          {showAudit && recentAudit.length ? (
            <Card
              title="آخرین رویدادهای سیستم"
              headerAction={
                <Link href="/admin/audit" className="text-2xs text-[#1E2228] hover:underline">
                  گزارش کامل
                </Link>
              }
            >
              <ul className="space-y-2.5">
                {recentAudit.map((entry) => (
                  <li key={entry.id} className="flex items-start justify-between gap-2 text-[0.7rem]">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[#15181C]" dir="ltr">
                        {entry.action}
                      </p>
                      <p className="truncate text-[#5B6470]">
                        {entry.user?.name ?? entry.actorEmail ?? "سیستم"} · {entry.entity}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-[0.65rem] text-[#5B6470] tabular-nums">
                      <Clock className="h-3 w-3" aria-hidden="true" />
                      {relativeTimeFa(entry.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null}
        </div>
      </div>
    </>
  );
}
