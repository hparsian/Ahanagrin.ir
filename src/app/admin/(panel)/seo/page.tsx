import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getFullSettings, normalizeSearchConsoleToken } from "@/lib/settings";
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
  const normalizedToken = normalizeSearchConsoleToken(settings?.searchConsoleVerification);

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
              label="کد تأیید مالکیت (HTML meta tag)"
              name="searchConsoleVerification"
              defaultValue={normalizedToken ?? settings?.searchConsoleVerification}
              dir="ltr"
              placeholder="qdtLZFM0Di4PykpyuzM9ufgXnmiI0mvFiBFVEDAH-6c"
              hint="مقدار content یا رشتهٔ google-site-verification=... یا کل تگ <meta> را وارد کنید؛ به‌طور خودکار به توکن استاندارد تبدیل می‌شود."
            />
            {normalizedToken ? (
              <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-2xs text-emerald-900">
                <p className="font-semibold">متا تگ فعال در صفحات سایت:</p>
                <code className="mt-1 block overflow-x-auto font-mono text-[0.7rem]" dir="ltr">
                  {`<meta name="google-site-verification" content="${normalizedToken}" />`}
                </code>
              </div>
            ) : null}
            <p className="mt-2.5 text-[0.7rem] leading-6 text-steel-500">
              توجه: این تگ برای روش <strong>HTML tag</strong> (ملک نوع <strong>URL prefix</strong>) در Search Console
              استفاده می‌شود. برای روش <strong>Domain (DNS TXT)</strong> باید رکورد{" "}
              <code className="font-mono" dir="ltr">
                google-site-verification={normalizedToken ?? "TOKEN"}
              </code>{" "}
              را در پنل DNS دامنه ثبت کنید.
            </p>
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
