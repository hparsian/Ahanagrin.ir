import { access, mkdir, statfs } from "node:fs/promises";
import path from "node:path";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, StatCard } from "@/components/admin/form";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminSystemPage() {
  await requirePermission("system.view");

  const start = Date.now();
  let dbOk = true;
  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    dbOk = false;
  }
  const dbLatency = Date.now() - start;

  const uploadDir = process.env.UPLOAD_DIR || path.join(process.cwd(), "storage", "uploads");
  let uploadWritable = false;
  try {
    await mkdir(uploadDir, { recursive: true });
    await access(uploadDir);
    uploadWritable = true;
  } catch {
    uploadWritable = false;
  }

  let diskFreeGb: number | null = null;
  try {
    const stats = await statfs(process.cwd());
    diskFreeGb = (stats.bavail * stats.bsize) / 1024 ** 3;
  } catch {
    diskFreeGb = null;
  }

  const [counts, oldestNew, expiredSessions, rateRows] = await Promise.all([
    Promise.all([
      prisma.product.count(),
      prisma.productVariant.count(),
      prisma.category.count(),
      prisma.priceEntry.count(),
      prisma.inquiry.count(),
      prisma.article.count(),
      prisma.landingPage.count(),
      prisma.mediaAsset.count(),
      prisma.auditLog.count(),
    ]).catch(() => [0, 0, 0, 0, 0, 0, 0, 0, 0]),
    prisma.inquiry
      .findFirst({ where: { status: "NEW" }, orderBy: { createdAt: "asc" }, select: { createdAt: true, trackingCode: true } })
      .catch(() => null),
    prisma.session.count({ where: { expiresAt: { lt: new Date() } } }).catch(() => 0),
    prisma.rateLimit.count().catch(() => 0),
  ]);

  const envChecks = [
    { key: "DATABASE_URL", ok: Boolean(process.env.DATABASE_URL), note: "اتصال پایگاه داده" },
    { key: "NEXT_PUBLIC_SITE_URL", ok: Boolean(process.env.NEXT_PUBLIC_SITE_URL), note: "دامنهٔ عمومی سایت" },
    { key: "IP_HASH_SALT", ok: Boolean(process.env.IP_HASH_SALT), note: "نمک هش IP" },
    { key: "UPLOAD_DIR", ok: Boolean(process.env.UPLOAD_DIR), note: "مسیر فایل‌های پیوست" },
    { key: "SMTP_HOST", ok: Boolean(process.env.SMTP_HOST), note: "ارسال ایمیل اعلان" },
    { key: "SMS_API_URL", ok: Boolean(process.env.SMS_API_URL), note: "درگاه پیامک" },
  ];

  return (
    <>
      <AdminPageHeader
        title="سلامت سیستم و پشتیبان‌گیری"
        description={`زمان سرور: ${formatJalali(new Date(), true)} — همهٔ بررسی‌ها از داخل همین سرور انجام می‌شود.`}
      />

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="پایگاه داده"
          value={dbOk ? "متصل" : "قطع"}
          tone={dbOk ? "green" : "ember"}
          hint={`زمان پاسخ: ${formatNumber(dbLatency)} میلی‌ثانیه`}
          icon="server"
        />
        <StatCard
          label="مسیر پیوست‌ها"
          value={uploadWritable ? "قابل نوشتن" : "خطا"}
          tone={uploadWritable ? "green" : "amber"}
          hint={uploadDir}
          icon="layers"
        />
        <StatCard
          label="فضای آزاد دیسک"
          value={diskFreeGb === null ? "نامشخص" : `${formatNumber(diskFreeGb, 1)} GB`}
          hint="برای پشتیبان‌گیری و فایل‌ها"
          icon="activity"
        />
        <StatCard
          label="استعلام‌های در انتظار"
          value={oldestNew ? "دارد" : "ندارد"}
          hint={oldestNew ? `قدیمی‌ترین: ${formatJalali(oldestNew.createdAt)}` : "همه بررسی شده‌اند"}
          tone={oldestNew ? "amber" : "green"}
          icon="inbox"
        />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card title="وضعیت داده‌ها" className="xl:col-span-1">
          <dl className="space-y-2 text-2xs tabular-nums">
            {[
              ["محصولات", counts[0]],
              ["تنوع‌های فنی (SKU)", counts[1]],
              ["گروه‌ها", counts[2]],
              ["تاریخچهٔ قیمت", counts[3]],
              ["استعلام‌ها", counts[4]],
              ["مقالات", counts[5]],
              ["صفحه‌های فرود سئو", counts[6]],
              ["فایل‌های رسانه", counts[7]],
              ["رویدادهای ثبت‌شده", counts[8]],
              ["نشست‌های منقضی", expiredSessions],
              ["رکوردهای محدودیت نرخ", rateRows],
            ].map(([label, value]) => (
              <div key={String(label)} className="flex justify-between border-b border-[#E7E8E1] pb-1.5 last:border-b-0">
                <dt className="text-[#545A56]">{label}</dt>
                <dd className="font-semibold text-[#111412]">{formatNumber(Number(value))}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title="بررسی متغیرهای محیطی" className="xl:col-span-2">
          <ul className="grid gap-2.5 sm:grid-cols-2">
            {envChecks.map((check) => (
              <li
                key={check.key}
                className="flex items-start gap-2.5 rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/35 px-3 py-2.5"
              >
                {check.ok ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                )}
                <div>
                  <p className="font-mono text-[0.7rem] font-semibold text-[#111412]" dir="ltr">
                    {check.key}
                  </p>
                  <p className="text-[0.68rem] text-[#545A56]">
                    {check.ok ? "تنظیم شده" : "تنظیم نشده"} — {check.note}
                  </p>
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[0.68rem] leading-5 text-[#545A56]">
            مقادیر متغیرها نمایش داده نمی‌شود؛ فقط وجود یا نبود آن‌ها بررسی می‌شود.
          </p>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="پشتیبان‌گیری از پایگاه داده">
          <p className="text-2xs leading-6 text-[#343B36]">
            پشتیبان‌گیری کامل با pg_dump انجام می‌شود. نمونهٔ دستور (روی سرور، با کاربر اجرایی برنامه):
          </p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-[#111412] p-3 font-mono text-[0.68rem] leading-6 text-[#E7E8E1]" dir="ltr">
{`# روزانه — نگهداری ۱۴ نسخه
mkdir -p /var/backups/ahanagrin
pg_dump "$DATABASE_URL" | gzip \\
  > /var/backups/ahanagrin/db-$(date +%F-%H%M).sql.gz
find /var/backups/ahanagrin -name 'db-*.sql.gz' -mtime +14 -delete`}
          </pre>
          <p className="mt-2 text-[0.68rem] leading-5 text-[#545A56]">
            فایل‌های رسانه (public/media) و پیوست‌ها (UPLOAD_DIR) نیز باید در همان زمان پشتیبان‌گیری شوند.
          </p>
        </Card>

        <Card title="بازگردانی و به‌روزرسانی">
          <p className="text-2xs leading-6 text-[#343B36]">ترتیب صحیح بازگردانی:</p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-[#111412] p-3 font-mono text-[0.68rem] leading-6 text-[#E7E8E1]" dir="ltr">
{`gunzip -c db-YYYY-MM-DD-HHMM.sql.gz | psql "$DATABASE_URL"
npx prisma migrate deploy
npm run build && systemctl restart ahanagrin`}
          </pre>
          <p className="mt-2 text-[0.68rem] leading-5 text-[#545A56]">
            پیش از هر به‌روزرسانی، ابتدا پشتیبان بگیرید. بازگشت به نسخهٔ قبل با checkout تگ قبلی و اجرای مجدد build
            انجام می‌شود. مهاجرت‌های Prisma را بدون پشتیبان اجرا نکنید.
          </p>
        </Card>
      </div>
    </>
  );
}
