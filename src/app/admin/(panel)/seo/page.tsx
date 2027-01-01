import Link from "next/link";
import { requirePermission } from "@/lib/auth/session";
import { getFullSettings, normalizeSearchConsoleToken } from "@/lib/settings";
import { AdminPageHeader, Card, Checkbox, Field, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveSeoAction } from "@/app/actions/admin";
import { SITE_URL } from "@/lib/constants";
import { prisma } from "@/lib/db";
import {
  SEO_CLUSTERS,
  resolveArticleClusterContext,
  resolveCategoryClusterContext,
  resolveLandingClusterContext,
} from "@/lib/seo-clusters";

export const dynamic = "force-dynamic";

export default async function AdminSeoPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("seo.manage");
  const flash = await searchParams;
  const [settings, unpublishedProducts, activeCategories, activeLandings, publishedArticles] = await Promise.all([
    getFullSettings(),
    prisma.product.count({ where: { isActive: true, OR: [{ seoTitle: null }, { seoDescription: null }] } }),
    prisma.category.findMany({
      where: { isActive: true },
      select: { slug: true, name: true, seoTitle: true, seoDescription: true },
    }),
    prisma.landingPage.findMany({
      where: { isActive: true },
      select: { slug: true, title: true, cluster: true, metaTitle: true, metaDescription: true },
    }),
    prisma.article.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, cluster: true, tags: true, title: true, seoTitle: true, seoDescription: true },
    }),
  ]);
  const missingCategorySeo = activeCategories.filter((c) => !c.seoTitle || !c.seoDescription).length;
  const missingSeo = publishedArticles.filter((a) => !a.seoTitle || !a.seoDescription).length;
  const normalizedToken = normalizeSearchConsoleToken(settings?.searchConsoleVerification);

  const landingSlugSet = new Set(activeLandings.map((l) => l.slug));
  const categorySlugSet = new Set(activeCategories.map((c) => c.slug));
  const orphanCategories = activeCategories.filter((c) => !resolveCategoryClusterContext(c.slug).clusterDef);
  const orphanLandings = activeLandings.filter(
    (l) => !resolveLandingClusterContext({ slug: l.slug, cluster: l.cluster }).clusterDef,
  );
  const metaLengthIssues = [
    ...activeLandings
      .filter((l) => l.metaTitle.length > 60 || l.metaDescription.length < 110 || l.metaDescription.length > 165)
      .map((l) => `فرود ${l.slug}`),
    ...activeCategories
      .filter((c) => c.seoDescription && (c.seoDescription.length < 110 || c.seoDescription.length > 165))
      .map((c) => `دسته ${c.slug}`),
  ];

  const clusterAuditRows = Object.values(SEO_CLUSTERS).map((clusterDef) => {
    const coveredLandings = clusterDef.landingSlugs.filter((s) => landingSlugSet.has(s)).length;
    const coveredCategories = clusterDef.categorySlugs.filter((s) => categorySlugSet.has(s)).length;
    const linkedArticles = publishedArticles.filter(
      (a) =>
        resolveArticleClusterContext({ cluster: a.cluster, tags: a.tags, title: a.title }).clusterDef?.key ===
        clusterDef.key,
    ).length;
    return {
      ...clusterDef,
      hubReady: landingSlugSet.has(clusterDef.hubSlug),
      coveredLandings,
      coveredCategories,
      linkedArticles,
    };
  });
  const faNum = new Intl.NumberFormat("fa-IR");

  return (
    <>
      <AdminPageHeader
        title="سئو، تحلیل و ابزارهای وبمستر"
        description="ابزارهای خارجی تا زمانی که شناسه معتبر وارد نشود، بارگذاری نمی‌شوند."
      />
      <Flash success={flash.success} error={flash.error} />

      <form action={saveSeoAction} className="grid grid-cols-1 gap-4 xl:grid-cols-3">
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

      <div className="mt-4">
        <Card title="ممیزی معماری خوشه‌های کلمات کلیدی (Topic Clusters)">
          <div className="mb-3 grid gap-2 sm:grid-cols-3 text-2xs tabular-nums">
            <div className="rounded-lg border border-steel-200 bg-steel-50/70 px-3 py-2 flex items-center justify-between">
              <span className="text-steel-600">دسته‌بندی‌های بدون خوشه (یتیم)</span>
              <span className={orphanCategories.length > 0 ? "font-bold text-red-700" : "font-bold text-emerald-700"}>
                {faNum.format(orphanCategories.length)}
              </span>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50/70 px-3 py-2 flex items-center justify-between">
              <span className="text-steel-600">صفحات فرود بدون خوشه</span>
              <span className={orphanLandings.length > 0 ? "font-bold text-red-700" : "font-bold text-emerald-700"}>
                {faNum.format(orphanLandings.length)}
              </span>
            </div>
            <div className="rounded-lg border border-steel-200 bg-steel-50/70 px-3 py-2 flex items-center justify-between">
              <span className="text-steel-600">هشدار طول عنوان/توضیح متا</span>
              <span className={metaLengthIssues.length > 0 ? "font-bold text-amber-700" : "font-bold text-emerald-700"}>
                {faNum.format(metaLengthIssues.length)}
              </span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-2xs">
              <thead>
                <tr className="border-b border-steel-200 bg-steel-50 text-steel-500">
                  <th className="px-3 py-2 text-start font-semibold">خوشهٔ موضوعی</th>
                  <th className="px-3 py-2 text-start font-semibold">صفحهٔ مادر (Hub)</th>
                  <th className="px-3 py-2 text-start font-semibold">زیرصفحات فعال</th>
                  <th className="px-3 py-2 text-start font-semibold">گروه‌های محصول</th>
                  <th className="px-3 py-2 text-start font-semibold">مقالات متصل</th>
                  <th className="px-3 py-2 text-start font-semibold">ابزار خوشه</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-steel-100 tabular-nums">
                {clusterAuditRows.map((row) => (
                  <tr key={row.key} className="hover:bg-steel-50/50">
                    <td className="px-3 py-2.5 font-semibold text-ink-900">{row.name}</td>
                    <td className="px-3 py-2.5">
                      <a
                        href={row.hubHref}
                        target="_blank"
                        className={`hover:underline ${row.hubReady ? "text-emerald-700" : "text-red-700"}`}
                      >
                        /{row.hubSlug}
                      </a>
                    </td>
                    <td className="px-3 py-2.5 text-ink-800">
                      {faNum.format(row.coveredLandings)} از {faNum.format(row.landingSlugs.length)}
                    </td>
                    <td className="px-3 py-2.5 text-ink-800">
                      {row.categorySlugs.length
                        ? `${faNum.format(row.coveredCategories)} از ${faNum.format(row.categorySlugs.length)}`
                        : "خوشهٔ دانشی/ابزاری"}
                    </td>
                    <td className="px-3 py-2.5 text-ink-800">{faNum.format(row.linkedArticles)}</td>
                    <td className="px-3 py-2.5">
                      <a href={row.calculatorHref} target="_blank" className="text-ember-700 hover:underline" dir="ltr">
                        {row.calculatorHref}
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {metaLengthIssues.length ? (
            <p className="mt-2.5 text-[0.7rem] text-amber-800">
              موارد نیازمند بررسی طول متا: {metaLengthIssues.join("، ")}
            </p>
          ) : null}
        </Card>
      </div>
    </>
  );
}
