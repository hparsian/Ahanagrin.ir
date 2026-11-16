import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Checkbox, Field, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveHomeSectionAction } from "@/app/actions/admin";
import { DEFAULT_HOME } from "@/lib/home";

export const dynamic = "force-dynamic";

const SECTIONS = [
  {
    key: "hero",
    label: "هیرو (بالای صفحه)",
    hint: 'عنوان در فیلد «عنوان»، عبارت تأکیدی در «متن»، و دادهٔ JSON شامل subtitle، primaryCta و secondaryCta است.',
    example: { subtitle: "توضیح زیر عنوان", primaryCta: "درخواست استعلام قیمت", secondaryCta: "تماس با واحد فروش" },
  },
  {
    key: "why",
    label: "چرا آهن آگرین",
    hint: 'دادهٔ JSON شامل آرایهٔ items با title، body و icon (network|warehouse|truck|quote|layers|support).',
    example: { items: [{ title: "تمرکز بر پروفیل و ورق", body: "توضیح واقعی و قابل اثبات", icon: "layers" }] },
  },
  { key: "categories", label: "عنوان بخش گروه‌ها", hint: "عنوان و زیرعنوان بخش.", example: null },
  { key: "quote", label: "بخش استعلام", hint: "عنوان و زیرعنوان فرم استعلام.", example: null },
  { key: "calculator", label: "بخش محاسبه‌گر", hint: "عنوان و زیرعنوان.", example: null },
  { key: "articles", label: "بخش مقالات", hint: "عنوان و زیرعنوان.", example: null },
  { key: "coverage", label: "پوشش فروش و ارسال", hint: "متن این بخش در «متن» ذخیره می‌شود.", example: null },
];

export default async function AdminHomepagePage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("homepage.manage");
  const flash = await searchParams;
  const rows = await prisma.homeSection.findMany();
  const byKey = new Map(rows.map((row) => [row.key, row]));

  return (
    <>
      <AdminPageHeader
        title="محتوای صفحهٔ اصلی"
        description="هر بخش را می‌توانید بازنویسی کنید. اگر بخشی خالی بماند، متن پیش‌فرض کد نمایش داده می‌شود."
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-2xs leading-6 text-amber-900">
        <p className="font-semibold">قاعدهٔ محتوا</p>
        <p className="mt-1">
          فقط ادعاهای قابل اثبات بنویسید. آمار ساختگی، نظر مشتری جعلی، گواهی ناموجود یا شمارهٔ تماس غیرواقعی در
          صفحهٔ اصلی قرار ندهید. اطلاعات تماس از بخش «تنظیمات کسب‌وکار» خوانده می‌شود.
        </p>
      </div>

      <div className="mt-4 space-y-3">
        {SECTIONS.map((section) => {
          const row = byKey.get(section.key);
          const titleDefault =
            section.key === "hero"
              ? DEFAULT_HOME.hero.title
              : section.key === "why"
                ? DEFAULT_HOME.why.title
                : section.key === "categories"
                  ? DEFAULT_HOME.categories.title
                  : section.key === "quote"
                    ? DEFAULT_HOME.quote.title
                    : section.key === "calculator"
                      ? DEFAULT_HOME.calculator.title
                      : section.key === "articles"
                        ? DEFAULT_HOME.articles.title
                        : DEFAULT_HOME.coverage.title;
          const dataText = row?.data ? JSON.stringify(row.data, null, 2) : "";
          return (
            <details key={section.key} className="rounded-xl border border-steel-200 bg-white p-4">
              <summary className="flex cursor-pointer items-center justify-between gap-2 text-sm font-medium text-ink-900">
                <span>{section.label}</span>
                <span className="font-mono text-[0.6rem] text-steel-400" dir="ltr">
                  {section.key}
                </span>
              </summary>
              <form action={saveHomeSectionAction} className="mt-3 space-y-3">
                <input type="hidden" name="key" value={section.key} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="عنوان" name="title" defaultValue={row?.title ?? ""} placeholder={titleDefault} />
                  <Field label="زیرعنوان / برچسب" name="subtitle" defaultValue={row?.subtitle ?? ""} />
                </div>
                <Textarea label="متن" name="body" defaultValue={row?.body ?? ""} rows={3} />
                <Textarea
                  label="داده‌های تکمیلی (JSON)"
                  name="data"
                  defaultValue={dataText}
                  rows={5}
                  dir="ltr"
                  hint={section.example ? `نمونه: ${JSON.stringify(section.example)}` : section.hint}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Checkbox label="فعال" name="isActive" defaultChecked={row?.isActive ?? true} />
                  <SubmitButton>ذخیرهٔ بخش</SubmitButton>
                </div>
              </form>
            </details>
          );
        })}
      </div>
    </>
  );
}
