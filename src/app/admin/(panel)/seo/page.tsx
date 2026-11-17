import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getFullSettings } from "@/lib/settings";
import { AdminPageHeader, Card, Checkbox, Field, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveSeoAction } from "@/app/actions/admin";
import { SITE_URL } from "@/lib/constants";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("seo.manage");
  const flash = await searchParams;
  const [settings, unpublishedProducts, missingSeo, missingCategorySeo] = await Promise.all([
    getFullSettings(),
    prisma.product.count({ where: { isActive: true, OR: [{ seoTitle: null }, { seoDescription: null }] } }),
    prisma.article.count({ where: { status: "PUBLISHED", OR: [{ seoTitle: null }, { seoDescription: null }] } }),
    prisma.category.count({ where: { isActive: true, OR: [{ seoTitle: null }, { seoDescription: null }] } }),
  ]);

  return (
    <>
      <AdminPageHeader
        title="سئو، تحلیل و ابزارهای وبمستر"
        description="ابزارهای خارجی تا زمانی که شناسه معتبر وارد نشود، بارگذاری نمی‌شوند."
      />
      <Flash success={flash.success} error={flash.error} />

      <form action={saveSeoAction} className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="Google Analytics و Tag Manager">
            <div className="space-y-3">
              <Checkbox
                label="فعال‌سازی اسکریپت‌های تحلیلی"
                name="analyticsEnabled"
                defaultChecked={settings?.analyticsEnabled ?? false}
                hint="تا زمانی که این گزینه فعال و شناسه معتبر نباشد، هیچ اسکریپت تحلیلی به صفحات اضافه نمی‌شود."
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  label="شناسهٔ GA4"
                  name="gaMeasurementId"
                  defaultValue={settings?.gaMeasurementId}
                  dir="ltr"
                  placeholder="G-XXXXXXXXXX"
                />
                <Field
                  label="شناسهٔ GTM"
                  name="gtmContainerId"
                  defaultValue={settings?.gtmContainerId}
                  dir="ltr"
                  placeholder="GTM-XXXXXXX"
                  hint="اگر GTM تنظیم شود، GA4 از طریق GTM نیز قابل مدیریت است."
                />
              </div>
            </div>
          </Card>

          <Card title="Search Console">
            <Field
              label="کد تأیید مالکیت (meta tag)"
              name="searchConsoleVerification"
              defaultValue={settings?.searchConsoleVerification}
              dir="ltr"
              hint="مقدار content در تگ google-site-verification را وارد کنید."
            />
          </Card>

          <Card title="متن سلب مسئولیت قیمت">
            <Textarea
              label="متن نمایش‌داده‌شده در صفحات قیمت و محصول"
              name="priceDisclaimer"
              defaultValue={settings?.priceDisclaimer}
              rows={3}
              hint="اگر خالی باشد، متن پیش‌فرض استفاده می‌شود. هیچ‌گاه قیمت کهنه را به‌عنوان قیمت روز معرفی نکنید."
            />
            <div className="mt-3">
              <SubmitButton>ذخیرهٔ تنظیمات سئو</SubmitButton>
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="بهداشت سئو">
            <ul className="space-y-2 text-2xs tabular-nums">
              <li className="flex items-center justify-between gap-2">
                <span className="text-steel-500">محصولات فعال بدون متای کامل سئو</span>
                <span className={unpublishedProducts > 0 ? "font-semibold text-amber-700" : "font-semibold text-emerald-700"}>
                  {new Intl.NumberFormat("fa-IR").format(unpublishedProducts)}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-steel-500">گروه‌های فعال بدون متای کامل سئو</span>
                <span className={missingCategorySeo > 0 ? "font-semibold text-amber-700" : "font-semibold text-emerald-700"}>
                  {new Intl.NumberFormat("fa-IR").format(missingCategorySeo)}
                </span>
              </li>
              <li className="flex items-center justify-between gap-2">
                <span className="text-steel-500">مقالات منتشرشده بدون متای سئو</span>
                <span className={missingSeo > 0 ? "font-semibold text-amber-700" : "font-semibold text-emerald-700"}>
                  {new Intl.NumberFormat("fa-IR").format(missingSeo)}
                </span>
              </li>
            </ul>
            <p className="mt-3 text-[0.65rem] leading-5 text-steel-400">
              عنوان و توضیح متای خالی به‌صورت خودکار از نام و توضیحات محصول ساخته می‌شود، اما نوشتن دستی نتیجهٔ
              بهتری دارد.
            </p>
            <div className="mt-3 space-y-1.5">
              <Link href="/admin/products" className="block text-2xs text-ember-700 hover:underline">
                ویرایش متای محصولات
              </Link>
              <Link href="/admin/articles" className="block text-2xs text-ember-700 hover:underline">
                ویرایش متای مقالات
              </Link>
              <Link href="/admin/redirects" className="block text-2xs text-ember-700 hover:underline">
                مدیریت ریدایرکت‌ها
              </Link>
            </div>
          </Card>

          <Card title="فایل‌های سئو">
            <ul className="space-y-2 text-2xs">
              <li>
                <a href="/sitemap.xml" target="_blank" className="text-ember-700 hover:underline">
                  sitemap.xml (نمایهٔ اصلی)
                </a>
              </li>
              <li>
                <a href="/sitemaps/pages" target="_blank" className="text-ember-700 hover:underline">
                  سايت‌مپ صفحه‌های ثابت و فرود
                </a>
              </li>
              <li>
                <a href="/sitemaps/catalog" target="_blank" className="text-ember-700 hover:underline">
                  سايت‌مپ محصولات و گروه‌ها
                </a>
              </li>
              <li>
                <a href="/sitemaps/content" target="_blank" className="text-ember-700 hover:underline">
                  سايت‌مپ مقالات
                </a>
              </li>
              <li>
                <a href="/robots.txt" target="_blank" className="text-ember-700 hover:underline">
                  robots.txt
                </a>
              </li>
              <li>
                <a href="/opengraph-image" target="_blank" className="text-ember-700 hover:underline">
                  تصویر اشتراک‌گذاری اجتماعی (OpenGraph)
                </a>
              </li>
            </ul>
            <p className="mt-3 text-[0.65rem] leading-5 text-steel-400">
              آدرس پایه: <span dir="ltr">{SITE_URL}</span> — برای تغییر دامنه، متغیر محیطی
              NEXT_PUBLIC_SITE_URL را تنظیم کنید.
            </p>
          </Card>
        </div>
      </form>
    </>
  );
}
