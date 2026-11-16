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
                  <tr key={rule.id}>
                    <td className="px-3 py-2.5 font-mono text-2xs" dir="ltr">
                      {rule.fromPath}
                    </td>
                    <td className="max-w-[14rem] truncate px-3 py-2.5 font-mono text-2xs text-steel-600" dir="ltr">
                      {rule.toPath}
                    </td>
                    <td className="px-3 py-2.5 text-2xs text-steel-600">{rule.statusCode}</td>
                    <td className="px-3 py-2.5 text-2xs">
                      <span className={rule.isActive ? "text-emerald-700" : "text-steel-400"}>
                        {rule.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </td>
                    <td className="max-w-[10rem] truncate px-3 py-2.5 text-2xs text-steel-500">{rule.note ?? "—"}</td>
                    <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-400">{formatJalali(rule.createdAt)}</td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <a href={`/admin/redirects?edit=${rule.id}`} className="text-2xs text-ember-700 hover:underline">
                          ویرایش
                        </a>
                        <form action={deleteRedirectAction}>
                          <input type="hidden" name="id" value={rule.id} />
                          <SubmitButton variant="danger" confirm="این قاعده حذف شود؟" className="!px-2 !py-1 !text-[0.6rem]">
                            حذف
                          </SubmitButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                ))}
              </AdminTable>
            ) : (
              <p className="text-2xs text-steel-500">قاعده‌ای ثبت نشده است.</p>
            )}
            <p className="mt-3 text-[0.65rem] leading-5 text-steel-400">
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
