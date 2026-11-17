import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { formatJalali, formatNumber, relativeTimeFa } from "@/lib/format";
import { INQUIRY_STATUS_LABEL, INQUIRY_STATUS_STYLE, INQUIRY_TYPE_LABEL } from "@/lib/constants";
import { AdminPageHeader, AdminTable, Card, EmptyState, StatCard } from "@/components/admin/form";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requirePermission("dashboard.view");
  const settings = await getSettings();

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [
    newInquiries,
    todayInquiries,
    totalInquiries,
    activeProducts,
    activeVariants,
    publishedArticles,
    customers,
    publishedPrices,
    recent,
  ] = await Promise.all([
    prisma.inquiry.count({ where: { status: "NEW" } }),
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
        _count: { select: { events: true } },
      },
    }),
  ]);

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
      label: "تحلیل ترافیک",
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

  return (
    <>
      <AdminPageHeader
        title={`داشبورد ${settings.brandName}`}
        description={`امروز ${formatJalali(new Date(), true)} — ${formatNumber(todayInquiries)} درخواست جدید امروز ثبت شده است.`}
        action={
          <Link href="/admin/inquiries?status=NEW" className="rounded-lg bg-ember-600 px-3.5 py-2 text-xs font-medium text-white">
            استعلام‌های جدید ({formatNumber(newInquiries)})
          </Link>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="استعلام جدید" value={formatNumber(newInquiries)} tone="ember" hint="در انتظار بررسی" />
        <StatCard label="کل استعلام‌ها" value={formatNumber(totalInquiries)} hint="همهٔ ادوار" />
        <StatCard label="محصولات فعال" value={formatNumber(activeProducts)} hint={`شامل ${formatNumber(activeVariants)} تنوع فنی`} />
        <StatCard label="قیمت منتشرشده" value={formatNumber(publishedPrices)} hint={settings.pricesEnabled ? "سامانه فعال" : "سامانه غیرفعال"} tone="green" />
        <StatCard label="مقالات منتشرشده" value={formatNumber(publishedArticles)} />
        <StatCard label="مشتریان ثبت‌شده" value={formatNumber(customers)} />
      </div>

      <div className="mt-6 grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card title="آخرین درخواست‌ها" description="هشت درخواست اخیر ثبت‌شده از سایت">
            {recent.length ? (
              <AdminTable head={["کد", "نوع", "نام / تلفن", "محصول", "وضعیت", "زمان"]}>
                {recent.map((inquiry) => (
                  <tr key={inquiry.id} className="hover:bg-steel-50/60">
                    <td className="px-3 py-2.5 font-mono text-2xs" dir="ltr">
                      <Link href={`/admin/inquiries/${inquiry.id}`} className="text-ember-700 hover:underline">
                        {inquiry.trackingCode}
                      </Link>
                    </td>
                    <td className="px-3 py-2.5 text-steel-600">{INQUIRY_TYPE_LABEL[inquiry.type]}</td>
                    <td className="px-3 py-2.5">
                      <span className="block text-ink-900">{inquiry.name}</span>
                      <span className="text-2xs text-steel-500" dir="ltr">
                        {inquiry.phone}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-steel-600">{inquiry.productNameText ?? "—"}</td>
                    <td className="px-3 py-2.5">
                      <span className={`inline-flex rounded-full px-2 py-0.5 text-2xs ring-1 ring-inset ${INQUIRY_STATUS_STYLE[inquiry.status]}`}>
                        {INQUIRY_STATUS_LABEL[inquiry.status]}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-2xs text-steel-500">{relativeTimeFa(inquiry.createdAt)}</td>
                  </tr>
                ))}
              </AdminTable>
            ) : (
              <EmptyState title="هنوز درخواستی ثبت نشده است" body="با ثبت اولین استعلام از سایت، این جدول پر می‌شود." />
            )}
            <div className="mt-3 text-end">
              <Link href="/admin/inquiries" className="text-2xs text-ember-700 hover:underline">
                مشاهدهٔ همهٔ درخواست‌ها
              </Link>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="کارهای ناتمام" description="مواردی که برای کامل‌شدن اطلاعات سایت لازم است">
            <ul className="space-y-2.5">
              {checks.map((check) => (
                <li key={check.label} className="flex items-start gap-2">
                  <span
                    className={`mt-1 h-2 w-2 shrink-0 rounded-full ${check.ok ? "bg-emerald-500" : "bg-amber-500"}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <Link href={check.href} className="text-2xs font-medium text-ink-900 hover:text-ember-700">
                      {check.label}
                    </Link>
                    <p className="text-[0.65rem] leading-5 text-steel-500">{check.ok ? "تکمیل شده" : check.hint}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card title="دسترسی سریع">
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "محصول جدید", href: "/admin/products/new" },
                { label: "ثبت قیمت", href: "/admin/prices" },
                { label: "مقاله جدید", href: "/admin/articles/new" },
                { label: "تنظیمات تماس", href: "/admin/settings" },
                { label: "گزارش رویدادها", href: "/admin/audit" },
                { label: "سلامت سیستم", href: "/admin/system" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="rounded-lg border border-steel-200 px-3 py-2.5 text-2xs text-steel-700 transition-colors hover:border-steel-300 hover:bg-steel-50"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </Card>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-2xs leading-6 text-amber-900">
            <p className="font-semibold">یادآوری</p>
            <p className="mt-1">
              ثبت استعلام در سایت به معنی سفارش تأییدشده نیست. برای اعلام قیمت، وضعیت درخواست را در پنل به
              «قیمت اعلام شده» تغییر دهید و پاسخ را مستند کنید.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
