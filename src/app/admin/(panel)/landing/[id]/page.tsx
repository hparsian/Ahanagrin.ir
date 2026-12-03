import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Checkbox, Field, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveLandingAction } from "@/app/actions/admin";
import { SEO_CLUSTERS } from "@/lib/seo-clusters";
import { formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

type FaqItem = { question: string; answer: string };

export default async function AdminLandingEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("landing.manage");
  const { id } = await params;
  const flash = await searchParams;
  const isNew = id === "new";
  const page = isNew ? null : await prisma.landingPage.findUnique({ where: { id } });
  if (!isNew && !page) notFound();

  const faqList = page && Array.isArray(page.faq) ? (page.faq as FaqItem[]) : [];
  const faqText = faqList.length ? JSON.stringify(faqList, null, 2) : "";
  const words = page ? page.contentMd.trim().split(/\s+/).filter(Boolean).length : 0;
  const h2Count = page ? (page.contentMd.match(/^##\s+/gm) ?? []).length : 0;
  const h3Count = page ? (page.contentMd.match(/^###\s+/gm) ?? []).length : 0;
  const metaTitleLen = page?.metaTitle.length ?? 0;
  const metaDescLen = page?.metaDescription.length ?? 0;

  return (
    <>
      <AdminPageHeader
        breadcrumb={{ label: "بازگشت به صفحه‌های فرود", href: "/admin/landing" }}
        title={isNew ? "صفحهٔ فرود جدید" : `ویرایش: ${page?.title}`}
        description="محتوای این صفحه باید به نیت جست‌وجوی کاربر پاسخ دهد و به محصولات و مقالات مرتبط لینک بدهد."
        action={
          page?.isActive ? (
            <Link href={`/${page.slug}`} target="_blank" className="rounded-lg border border-steel-300 px-3 py-1.5 text-2xs">
              مشاهدهٔ عمومی ↗
            </Link>
          ) : null
        }
      />
      <Flash success={flash.success} error={flash.error} />

      <datalist id="landing-cluster-presets">
        {Object.values(SEO_CLUSTERS).map((c) => (
          <option key={c.key} value={c.clusterLabel} />
        ))}
      </datalist>

      <form action={saveLandingAction} className="grid gap-4 xl:grid-cols-3">
        {page ? <input type="hidden" name="id" value={page.id} /> : null}
        <div className="space-y-4 xl:col-span-2">
          <Card title="محتوا">
            <div className="space-y-3">
              <Field label="عنوان صفحه (H1)" name="title" defaultValue={page?.title} required />
              <Field label="نامک" name="slug" defaultValue={page?.slug} required dir="ltr" hint="مثال: قیمت-قوطی-پروفیل" />
              <Field
                label="عنوان سئو"
                name="metaTitle"
                defaultValue={page?.metaTitle}
                required
                maxLength={120}
                hint="طول بهینه برای نتایج جست‌وجو: ۳۰ تا ۶۰ کاراکتر."
              />
              <Textarea
                label="توضیح متا"
                name="metaDescription"
                defaultValue={page?.metaDescription}
                rows={2}
                required
                maxLength={300}
                hint="طول بهینه برای اسنیپت گوگل: ۱۲۰ تا ۱۶۰ کاراکتر."
              />
              <Textarea label="خلاصه (زیر عنوان)" name="summary" defaultValue={page?.summary} rows={2} required />
              <Textarea
                label="متن صفحه"
                name="contentMd"
                defaultValue={page?.contentMd}
                rows={22}
                required
                hint="Markdown سبک: ## عنوان، - لیست، **پررنگ**، [لینک](/products/category/...)"
              />
            </div>
          </Card>

          <Card title="پرسش‌های متداول" description="قالب JSON آرایه‌ای از question و answer">
            <Textarea
              label="FAQ (JSON)"
              name="faq"
              defaultValue={faqText}
              rows={8}
              dir="ltr"
              hint={`نمونه: [{"question":"...","answer":"..."}] — فقط پرسش‌هایی که واقعاً پاسخ دارید.`}
            />
          </Card>
        </div>

        <div className="space-y-4">
          {page ? (
            <Card title="ممیزی سریع صفحه">
              <ul className="space-y-1.5 text-2xs tabular-nums">
                <li className="flex justify-between">
                  <span className="text-steel-500">تعداد کلمات</span>
                  <span className={words >= 300 ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>
                    {formatNumber(words)} کلمه
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-steel-500">ساختار تیتر (H2 / H3)</span>
                  <span className={h2Count >= 2 ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>
                    {formatNumber(h2Count)} / {formatNumber(h3Count)}
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-steel-500">پرسش متداول (FAQ)</span>
                  <span className={faqList.length >= 2 ? "font-semibold text-emerald-700" : "font-semibold text-amber-700"}>
                    {formatNumber(faqList.length)} مورد
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-steel-500">طول عنوان سئو</span>
                  <span
                    className={
                      metaTitleLen >= 30 && metaTitleLen <= 60
                        ? "font-semibold text-emerald-700"
                        : "font-semibold text-amber-700"
                    }
                  >
                    {formatNumber(metaTitleLen)} کاراکتر
                  </span>
                </li>
                <li className="flex justify-between">
                  <span className="text-steel-500">طول متای توضیح</span>
                  <span
                    className={
                      metaDescLen >= 115 && metaDescLen <= 162
                        ? "font-semibold text-emerald-700"
                        : "font-semibold text-amber-700"
                    }
                  >
                    {formatNumber(metaDescLen)} کاراکتر
                  </span>
                </li>
              </ul>
            </Card>
          ) : null}

          <Card title="لینک‌سازی داخلی">
            <div className="space-y-3">
              <Field
                label="نامک گروه‌های مرتبط"
                name="relatedCategorySlugs"
                defaultValue={page?.relatedCategorySlugs.join("، ")}
                dir="ltr"
                hint="با ویرگول جدا کنید."
              />
              <Field
                label="نامک مقالات مرتبط"
                name="relatedArticleSlugs"
                defaultValue={page?.relatedArticleSlugs.join("، ")}
                dir="ltr"
              />
              <Field
                label="خوشهٔ موضوعی"
                name="cluster"
                defaultValue={page?.cluster}
                placeholder="راهنمای خرید پروفیل"
                list="landing-cluster-presets"
              />
            </div>
          </Card>

          <Card title="انتشار">
            <div className="space-y-3">
              <Field label="ترتیب" name="sortOrder" type="number" defaultValue={page?.sortOrder ?? 0} dir="ltr" />
              <Checkbox label="فعال و قابل نمایش" name="isActive" defaultChecked={page?.isActive ?? true} />
            </div>
          </Card>

          <div className="sticky bottom-3 rounded-xl border border-steel-200 bg-white p-3 shadow-card">
            <SubmitButton className="w-full py-2.5">ذخیرهٔ صفحه</SubmitButton>
          </div>
        </div>
      </form>
    </>
  );
}
