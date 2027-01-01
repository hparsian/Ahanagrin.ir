import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card, Checkbox, Field, Select } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveUserAction } from "@/app/actions/admin";
import { ROLE_DESCRIPTION, ROLE_LABEL } from "@/lib/constants";
import { formatJalali } from "@/lib/format";

export const dynamic = "force-dynamic";

const ROLE_OPTIONS = (Object.keys(ROLE_LABEL) as (keyof typeof ROLE_LABEL)[]).map((role) => ({
  value: role,
  label: ROLE_LABEL[role],
}));

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string; edit?: string }>;
}) {
  const current = await requirePermission("users.manage");
  const params = await searchParams;
  const [users, editing] = await Promise.all([
    prisma.user.findMany({ orderBy: [{ isActive: "desc" }, { createdAt: "asc" }] }),
    params.edit ? prisma.user.findUnique({ where: { id: params.edit } }) : Promise.resolve(null),
  ]);

  return (
    <>
      <AdminPageHeader
        title="کاربران و نقش‌ها"
        description="دسترسی‌ها در سرور بررسی می‌شوند؛ پنهان‌کردن دکمه‌ها جایگزین کنترل دسترسی نیست."
      />
      <Flash success={params.success} error={params.error} />

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card title="کاربران">
            <AdminTable head={["نام", "ایمیل", "نقش", "وضعیت", "آخرین ورود", ""]}>
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-[#FFFFFF]/50">
                  <td className="px-3.5 py-2.5 font-medium text-[#15181C]">
                    {user.name}
                    {user.id === current.id ? <span className="ms-1 text-[0.65rem] text-[#5B6470]">(شما)</span> : null}
                  </td>
                  <td className="px-3.5 py-2.5 font-mono text-2xs text-[#5B6470]" dir="ltr">
                    {user.email}
                  </td>
                  <td className="px-3.5 py-2.5 text-2xs text-[#353B43]">{ROLE_LABEL[user.role]}</td>
                  <td className="px-3.5 py-2.5 text-2xs">
                    <span className={user.isActive ? "font-semibold text-emerald-700" : "text-[#858D97]"}>
                      {user.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#5B6470] tabular-nums">
                    {user.lastLoginAt ? formatJalali(user.lastLoginAt, true) : "—"}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <Link
                      href={`/admin/users?edit=${user.id}`}
                      className="rounded-md border border-[#CDD1D6] bg-white px-2.5 py-1 text-2xs font-medium text-[#1E2228] hover:border-[#1E2228]"
                    >
                      ویرایش
                    </Link>
                  </td>
                </tr>
              ))}
            </AdminTable>
            <div className="mt-4 rounded-lg border border-[#E6E7E8] bg-[#FFFFFF]/50 p-3.5 text-[0.7rem] leading-6 text-[#353B43]">
              <p className="font-semibold text-[#15181C]">تعریف نقش‌ها</p>
              <ul className="mt-1.5 space-y-1">
                {ROLE_OPTIONS.map((role) => (
                  <li key={role.value}>
                    <strong>{role.label}:</strong> {ROLE_DESCRIPTION[role.value as keyof typeof ROLE_DESCRIPTION]}
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>

        <div>
          <Card title={editing ? `ویرایش: ${editing.name}` : "کاربر جدید"}>
            <form action={saveUserAction} className="space-y-3">
              {editing ? <input type="hidden" name="id" value={editing.id} /> : null}
              <Field label="نام" name="name" defaultValue={editing?.name} required />
              <Field label="ایمیل" name="email" type="email" defaultValue={editing?.email} required dir="ltr" />
              <Field label="تلفن (اختیاری)" name="phone" defaultValue={editing?.phone} dir="ltr" />
              <Select label="نقش" name="role" defaultValue={editing?.role ?? "SALES_OPERATOR"} options={ROLE_OPTIONS} />
              <Field
                label={editing ? "گذرواژهٔ جدید (اختیاری)" : "گذرواژه"}
                name="password"
                type="password"
                dir="ltr"
                required={!editing}
                hint="حداقل ۱۰ کاراکتر، شامل حرف و رقم. تغییر گذرواژه، نشست‌های قبلی کاربر را باطل می‌کند."
              />
              <Checkbox label="حساب فعال" name="isActive" defaultChecked={editing?.isActive ?? true} />
              <SubmitButton>{editing ? "ذخیرهٔ کاربر" : "ایجاد کاربر"}</SubmitButton>
              {editing ? (
                <Link href="/admin/users" className="block text-center text-2xs text-[#5B6470] hover:text-[#1E2228]">
                  انصراف از ویرایش
                </Link>
              ) : null}
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
