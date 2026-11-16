import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Checkbox, Field, Select } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { deleteNavigationAction, saveNavigationAction } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

const LOCATIONS = [
  { value: "HEADER", label: "منوی اصلی (هدر)" },
  { value: "FOOTER", label: "فوتر — دسترسی سریع" },
  { value: "FOOTER_LEGAL", label: "فوتر — حقوقی" },
];

export default async function AdminNavigationPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("navigation.manage");
  const flash = await searchParams;
  const items = await prisma.navigationItem.findMany({
    orderBy: [{ location: "asc" }, { sortOrder: "asc" }],
    include: { children: { orderBy: { sortOrder: "asc" } } },
  });
  const topLevel = items.filter((item) => !item.parentId);

  return (
    <>
      <AdminPageHeader
        title="مدیریت منوها"
        description="اگر منویی ثبت نشود، منوی پیش‌فرض کد نمایش داده می‌شود. آیتم‌های فرزند زیر والد نمایش داده می‌شوند."
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-3 xl:col-span-2">
          {LOCATIONS.map((location) => {
            const group = topLevel.filter((item) => item.location === location.value);
            return (
              <Card key={location.value} title={location.label}>
                {group.length ? (
                  <ul className="space-y-2">
                    {group.map((item) => (
                      <li key={item.id} className="rounded-lg border border-steel-200 p-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-ink-900">
                              {item.label}
                              {!item.isActive ? <span className="ms-2 text-[0.6rem] text-steel-400">(غیرفعال)</span> : null}
                            </p>
                            <p className="font-mono text-[0.6rem] text-steel-500" dir="ltr">
                              {item.href}
                            </p>
                          </div>
                          <form action={deleteNavigationAction}>
                            <input type="hidden" name="id" value={item.id} />
                            <SubmitButton variant="danger" confirm="حذف این آیتم؟" className="!px-2 !py-1 !text-[0.6rem]">
                              حذف
                            </SubmitButton>
                          </form>
                        </div>
                        <details className="mt-2">
                          <summary className="cursor-pointer text-[0.65rem] text-steel-500">ویرایش</summary>
                          <form action={saveNavigationAction} className="mt-2 grid gap-2 sm:grid-cols-2">
                            <input type="hidden" name="id" value={item.id} />
                            <Field label="عنوان" name="label" defaultValue={item.label} required />
                            <Field label="آدرس" name="href" defaultValue={item.href} required dir="ltr" />
                            <Select label="محل نمایش" name="location" defaultValue={item.location} options={LOCATIONS} />
                            <Field label="ترتیب" name="sortOrder" type="number" defaultValue={item.sortOrder} dir="ltr" />
                            <div className="flex items-center gap-4 sm:col-span-2">
                              <Checkbox label="فعال" name="isActive" defaultChecked={item.isActive} />
                              <Checkbox label="باز شدن در تب جدید" name="openInNewTab" defaultChecked={item.openInNewTab} />
                            </div>
                            <div className="sm:col-span-2">
                              <SubmitButton variant="outline">ذخیره</SubmitButton>
                            </div>
                          </form>
                        </details>
                        {item.children.length ? (
                          <ul className="mt-2 space-y-1 border-s border-steel-200 ps-3">
                            {item.children.map((child) => (
                              <li key={child.id} className="flex items-center justify-between gap-2 text-[0.65rem] text-steel-600">
                                <span>
                                  {child.label} <span className="font-mono text-steel-400" dir="ltr">{child.href}</span>
                                </span>
                                <form action={deleteNavigationAction}>
                                  <input type="hidden" name="id" value={child.id} />
                                  <SubmitButton variant="danger" className="!px-1.5 !py-0.5 !text-[0.55rem]">
                                    حذف
                                  </SubmitButton>
                                </form>
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-2xs text-steel-500">آیتمی در این بخش ثبت نشده است.</p>
                )}
              </Card>
            );
          })}
        </div>

        <div>
          <Card title="افزودن آیتم منو">
            <form action={saveNavigationAction} className="space-y-3">
              <Field label="عنوان" name="label" required placeholder="محصولات" />
              <Field label="آدرس" name="href" required dir="ltr" placeholder="/products" />
              <Select label="محل نمایش" name="location" options={LOCATIONS} />
              <div>
                <label htmlFor="parentId" className="mb-1 block text-2xs font-medium text-steel-700">
                  والد (اختیاری)
                </label>
                <select id="parentId" name="parentId" className="w-full rounded-lg border border-steel-300 px-3 py-2 text-xs">
                  <option value="">بدون والد</option>
                  {topLevel.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.label}
                    </option>
                  ))}
                </select>
              </div>
              <Field label="ترتیب" name="sortOrder" type="number" defaultValue={0} dir="ltr" />
              <Checkbox label="فعال" name="isActive" defaultChecked />
              <SubmitButton>افزودن</SubmitButton>
            </form>
          </Card>
        </div>
      </div>
    </>
  );
}
