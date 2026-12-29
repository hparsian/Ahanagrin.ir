import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { saveTorobSnapshotAction } from "@/app/actions/admin";
import { formatJalali, formatNumber } from "@/lib/format";
import { latestTorobSnapshots } from "@/lib/torob-snapshot";

export const dynamic = "force-dynamic";

export default async function TorobSnapshotPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("prices.manage");
  const flash = await searchParams;
  const snapshots = await latestTorobSnapshots().catch(() => []);

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="برداشت روزانهٔ ترب"
        description="نتایج جست‌وجوی ترب را هر خط به شکل «عنوان آگهی | قیمت» وارد کنید. ربات قیمت در اجراهای بعدی (تا ۲۶ ساعت) آن را مثل یک منبع می‌خواند؛ نرخی که فقط از ترب بیاید با دست‌کم دو آگهی هم‌خوان منتشر می‌شود."
        action={<Link href="/admin/prices" className="text-sm font-semibold text-[#C2410C] hover:underline">بازگشت به قیمت‌ها</Link>}
      />
      <Flash error={flash.error} success={flash.success} />
      <Card title="ثبت برداشت جدید">
        <form action={saveTorobSnapshotAction} className="space-y-3">
          <label htmlFor="torob-paste" className="block text-sm font-medium">ردیف‌ها (عنوان | قیمت به تومان)</label>
          <textarea
            id="torob-paste"
            name="paste"
            dir="rtl"
            rows={16}
            required
            className="w-full rounded-lg border border-[#CDD1D6] p-3 font-mono text-sm"
            placeholder={"# ورق عرشه فولادی\nورق عرشه فولادی 70 کاشان | 222727\nورق عرشه فولادی ۰.۸ هفت الماس | ۲۳۳,۱۰۰"}
          />
          <button type="submit" className="rounded-lg bg-[#F26B1D] px-4 py-2 text-sm font-bold text-white hover:bg-[#FF8A3D]">
            ثبت برداشت ترب
          </button>
        </form>
      </Card>
      <Card title="آخرین برداشت‌ها">
        {snapshots.length ? (
          <ul className="space-y-1 text-sm">
            {snapshots.map((item) => (
              <li key={item.id}>
                {formatJalali(item.createdAt, true)} — {formatNumber(item.itemCount)} ردیف
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-[#5B6470]">هنوز برداشتی ثبت نشده است.</p>
        )}
      </Card>
    </div>
  );
}
