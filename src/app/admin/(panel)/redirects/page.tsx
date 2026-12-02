import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card, Checkbox, Field, Select, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { deleteRedirectAction, saveRedirectAction } from "@/app/actions/admin";
import { formatJalali } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminRedirectsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string; edit?: string }>;
}) {
  await requirePermission("redirects.manage");
  const flash = await searchParams;
  const rules = await prisma.redirect.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  const editing = flash.edit ? rules.find((rule) => rule.id === flash.edit) : null;

  return (
    <>
      <AdminPageHeader
        title="ریدایرکت‌ها و صفحات حذف‌شده"
        description="برای انتقال دائمی از ۳۰۱، برای حذف دائمی محتوا از ۴۱۰ استفاده کنید. ۴۱۰ فقط زمانی به‌کار رود که صفحه واقعاً حذف شده و جایگزین ندارد."
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card title="قواعد ثبت‌شده">
            {rules.length ? (
              <AdminTable head={["مسیر مبدأ", "مقصد", "کد", "وضعیت", "یادداشت", "تاریخ", ""]}>
                {rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-[#F0F0E9]/50">
                    <td className="px-3.5 py-2.5 font-mono text-2xs text-[#111412]" dir="ltr">
                      {rule.fromPath}
                    </td>
                    <td className="max-w-[14rem] truncate px-3.5 py-2.5 font-mono text-2xs text-[#545A56]" dir="ltr">
                      {rule.toPath}
                    </td>
                    <td className="px-3.5 py-2.5 font-mono text-2xs text-[#111412] tabular-nums">{rule.statusCode}</td>
                    <td className="px-3.5 py-2.5 text-2xs">
                      <span className={rule.isActive ? "font-semibold text-emerald-700" : "text-[#858B87]"}>
                        {rule.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="max-w-[10rem] truncate px-3.5 py-2.5 text-2xs text-[#545A56]">{rule.note ?? "—"}</td>
                    <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                      {formatJalali(rule.createdAt)}
                    </td>
                    <td className="px-3.5 py-2.5">
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/admin/redirects?edit=${rule.id}`}
                          className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                        >
                          ویرایش
                        </Link>
                        <form action={deleteRedirectAction}>
                          <input type="hidden" name="id" value={rule.id} />
                          <SubmitButton variant="danger" size="sm" confirm="این قاعده حذف شود؟">
                            حذف
                          </SubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </AdminTable>
            ) : (
              <p className="text-2xs text-[#545A56]">قاعده‌ای ثبت نشده است.</p>
            )}
            <p className="mt-3 text-[0.68rem] leading-5 text-[#545A56]">
              ریدایرکت‌ها در محیط اجرا (production) اعمال می‌شوند و با کش کوتاه یک‌دقیقه‌ای به‌روز می‌شوند.
            </p>
          </Card>
        </div>

        <div>
          <Card title={editing ? "ویرایش قاعده" : "افزودن قاعده"}>
            <form action={saveRedirectAction} className="space-y-3">
              {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
              <Field
                label="مسیر مبدأ"
                name="fromPath"
                defaultValue={editing?.fromPath}
                required
                dir="ltr"
                placeholder="/old-product"
              />
              <Field
                label="مقصد"
                name="toPath"
                defaultValue={editing?.toPath}
                required
                dir="ltr"
                placeholder="/products/new-product"
                hint="برای ۴۱۰ می‌توانید مسیر خانه را وارد کنید؛ پاسخ ۴۱۰ مستقل از مقصد ارسال می‌شود."
              />
              <Select
                label="کد وضعیت"
                name="statusCode"
                defaultValue={String(editing?.statusCode ?? 301)}
                options={[
                  { value: "301", label: "۳۰۱ — انتقال دائمی" },
                  { value: "302", label: "۳۰۲ — انتقال موقت" },
                  { value: "308", label: "۳۰۸ — انتقال دائمی با حفظ متد" },
                  { value: "410", label: "۴۱۰ — حذف دائمی محتوا" },
                ]}
              />
              <Textarea label="یادداشت" name="note" defaultValue={editing?.note} rows={2} />
              <Checkbox label="فعال" name="isActive" defaultChecked={editing?.isActive ?? true} />
              <SubmitButton>{editing ? "ذخیرهٔ تغییرات" : "افزودن قاعده"}</SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
