import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getFullSettings } from "@/lib/settings";
import { AdminPageHeader, Card, Checkbox, Field, Select, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveSettingsAction } from "@/app/actions/admin";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("settings.manage");
  const flash = await searchParams;
  const settings = await getFullSettings();

  return (
    <>
      <AdminPageHeader
        title="تنظیمات کسب‌وکار و سایت"
        description="هر اطلاعاتی که در سایت نمایش داده می‌شود از همین صفحه می‌آید. فیلد خالی در سایت نمایش داده نمی‌شود."
      />
      <Flash success={flash.success} error={flash.error} />

      <form action={saveSettingsAction} className="space-y-4">
        <div className="grid gap-4 xl:grid-cols-3">
          <div className="space-y-4 xl:col-span-2">
            <Card title="هویت برند">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="نام برند" name="brandName" defaultValue={settings?.brandName ?? "آهن آگرین"} required />
                <Field label="نام لاتین" name="brandLatin" defaultValue={settings?.brandLatin ?? "Ahan Agrin"} dir="ltr" />
                <Field label="شعار (اختیاری)" name="slogan" defaultValue={settings?.slogan} hint="فقط شعار واقعی خودتان؛ شعار تبلیغاتی نسازید." />
                <Field label="آدرس لوگو" name="logoUrl" defaultValue={settings?.logoUrl} dir="ltr" placeholder="/media/logo.svg" hint="در نبود لوگو، نشانهٔ تایپوگرافیک نمایش داده می‌شود." />
                <div className="sm:col-span-2">
                  <Textarea label="معرفی کوتاه (برای فوتر و سئو)" name="aboutShort" defaultValue={settings?.aboutShort} rows={3} />
                </div>
              </div>
            </Card>

            <Card title="اطلاعات تماس">
              <div className="rounded-lg bg-amber-50 p-3 text-2xs leading-6 text-amber-900">
                تنها اطلاعاتی را وارد کنید که واقعی و تأییدشده است. تا زمانی که شماره‌ای ثبت نشود، دکمه‌های تماس و
                واتس‌اپ در سایت نمایش داده نمی‌شوند.
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <Field label="نام مدیر فروش" name="managerName" defaultValue={settings?.managerName} />
                <Field label="ایمیل" name="email" type="email" defaultValue={settings?.email} dir="ltr" />
                <Field label="تلفن فروش" name="phone" defaultValue={settings?.phone} dir="ltr" placeholder="021-00000000" />
                <Field label="موبایل" name="mobile" defaultValue={settings?.mobile} dir="ltr" />
                <Field label="واتس‌اپ" name="whatsapp" defaultValue={settings?.whatsapp} dir="ltr" hint="برای لینک wa.me" />
                <Field label="موبایل دوم (اختیاری)" name="mobile2" defaultValue={settings?.mobile2} dir="ltr" />
                <Field label="واتس‌اپ دوم (اختیاری)" name="whatsapp2" defaultValue={settings?.whatsapp2} dir="ltr" hint="شمارهٔ واتس‌اپ یا پیام‌رسان دوم" />
                <Field label="تلفن ثابت دفتر" name="landline" defaultValue={settings?.landline} dir="ltr" />
                <Field label="ساعات کاری" name="officeHours" defaultValue={settings?.officeHours} placeholder="شنبه تا پنجشنبه ۹ تا ۱۷" />
                <Field
                  label="متن پیش‌فرض پیام واتس‌اپ"
                  name="whatsappMessageTemplate"
                  defaultValue={settings?.whatsappMessageTemplate}
                  placeholder="سلام، برای استعلام قیمت تماس گرفتم."
                />
              </div>
            </Card>

            <Card title="دفتر، انبار و پوشش فروش">
              <div className="space-y-3">
                <Textarea label="نشانی دفتر مرکزی" name="officeAddress" defaultValue={settings?.officeAddress} rows={2} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="کد پستی دفتر" name="officePostalCode" defaultValue={settings?.officePostalCode} dir="ltr" />
                  <Field label="لینک نقشهٔ دفتر" name="officeMapUrl" defaultValue={settings?.officeMapUrl} dir="ltr" />
                  <Field label="نشانی انبار" name="warehouseAddress" defaultValue={settings?.warehouseAddress} />
                  <Field label="لینک نقشهٔ انبار" name="warehouseMapUrl" defaultValue={settings?.warehouseMapUrl} dir="ltr" />
                </div>
                <Textarea label="یادداشت انبار" name="warehouseNote" defaultValue={settings?.warehouseNote} rows={2} />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Field label="پوشش فروش" name="salesCoverage" defaultValue={settings?.salesCoverage} />
                  <Field label="توضیح ارسال" name="deliveryNote" defaultValue={settings?.deliveryNote} />
                </div>
              </div>
            </Card>
          </div>

          <div className="space-y-4">
            <Card title="پول و قیمت">
              <div className="space-y-3">
                <Select
                  label="واحد پول"
                  name="currency"
                  defaultValue={settings?.currency ?? "TOMAN"}
                  options={[
                    { value: "TOMAN", label: "تومان" },
                    { value: "RIAL", label: "ریال" },
                  ]}
                />
                <Checkbox
                  label="فعال‌سازی نمایش قیمت روز"
                  name="pricesEnabled"
                  defaultChecked={settings?.pricesEnabled ?? false}
                  hint="تا فعال نشود، همهٔ محصولات با متن «جهت استعلام قیمت تماس بگیرید» نمایش داده می‌شوند."
                />
                <Field
                  label="حداکثر عمر قیمت (ساعت)"
                  name="priceStaleHours"
                  type="number"
                  defaultValue={settings?.priceStaleHours ?? 48}
                  dir="ltr"
                  hint="قیمت قدیمی‌تر از این مقدار با برچسب «کهنه» نمایش داده می‌شود."
                />
                <Link href="/admin/prices" className="block text-2xs text-ember-700 hover:underline">
                  مدیریت قیمت‌ها
                </Link>
              </div>
            </Card>

            <Card title="اطلاع‌رسانی">
              <div className="space-y-3">
                <Checkbox
                  label="ارسال ایمیل هنگام ثبت استعلام"
                  name="emailNotificationsEnabled"
                  defaultChecked={settings?.emailNotificationsEnabled ?? false}
                  hint="نیازمند تنظیم SMTP در متغیرهای محیطی سرور است."
                />
                <Field label="ایمیل دریافت اعلان" name="notificationEmail" defaultValue={settings?.notificationEmail} dir="ltr" type="email" />
                <Checkbox
                  label="ارسال پیامک هنگام ثبت استعلام"
                  name="smsNotificationsEnabled"
                  defaultChecked={settings?.smsNotificationsEnabled ?? false}
                  hint="نیازمند پیکربندی درگاه پیامک در متغیرهای محیطی سرور است."
                />
                <p className="text-[0.65rem] leading-5 text-steel-400">
                  اگر اعتبارنامه‌ها تنظیم نشده باشند، ارسال انجام نمی‌شود و خطا فقط در لاگ سرور ثبت می‌گردد.
                </p>
              </div>
            </Card>

            <Card title="وضعیت نمایش سایت (به‌زودی)">
              <div className="space-y-3">
                <Checkbox
                  label="فعال‌سازی حالت در دست راه‌اندازی (Coming Soon)"
                  name="comingSoonEnabled"
                  defaultChecked={settings?.comingSoonEnabled ?? false}
                  hint="با فعال‌سازی، صفحات عمومی سایت پیام راه‌اندازی را نمایش می‌دهند؛ پنل مدیریت همچنان در دسترس می‌ماند."
                />
                <Textarea
                  label="پیام صفحهٔ «به‌زودی»"
                  name="comingSoonMessage"
                  defaultValue={settings?.comingSoonMessage}
                  rows={3}
                  hint="در صورت خالی بودن، متن پیش‌فرض معرفی و راه‌های تماس نمایش داده می‌شود."
                />
              </div>
            </Card>

            <Card title="متن سلب مسئولیت">
              <Textarea
                label="متن قیمت / مسئولیت"
                name="priceDisclaimer"
                defaultValue={settings?.priceDisclaimer}
                rows={4}
              />
            </Card>

            <div className="sticky bottom-3 rounded-xl border border-steel-200 bg-white p-3 shadow-card">
              <SubmitButton className="w-full py-2.5">ذخیرهٔ تنظیمات</SubmitButton>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
