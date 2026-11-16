import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, Field, Select, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { saveArticleAction } from "@/app/actions/admin";
import { formatJalali } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminArticleEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("content.manage");
  const { id } = await params;
  const flash = await searchParams;
  const isNew = id === "new";

  const article = isNew ? null : await prisma.article.findUnique({ where: { id } });
  if (!isNew && !article) notFound();

  return (
    <>
      <AdminPageHeader
        breadcrumb={{ label: "بازگشت به مقاله‌ها", href: "/admin/articles" }}
        title={isNew ? "مقالهٔ جدید" : `ویرایش مقاله: ${article?.title}`}
        description="متن با Markdown سبک پشتیبانی می‌شود: ## عنوان، ### زیرعنوان، - لیست، **پررنگ**، [لینک](/مسیر)، > نقل‌قول."
        action={
          article?.status === "PUBLISHED" ? (
            <Link href={`/blog/${article.slug}`} target="_blank" className="rounded-lg border border-steel-300 px-3 py-1.5 text-2xs">
              مشاهدهٔ عمومی ↗
            </Link>
          ) : null
        }
      />
      <Flash success={flash.success} error={flash.error} />

      <form action={saveArticleAction} className="grid gap-4 xl:grid-cols-3">
        {article ? <input type="hidden" name="id" value={article.id} /> : null}
        <div className="space-y-4 xl:col-span-2">
          <Card title="محتوای مقاله">
            <div className="space-y-3">
              <Field label="عنوان" name="title" defaultValue={article?.title} required />
              <Field label="نامک" name="slug" defaultValue={article?.slug} required dir="ltr" />
              <Textarea label="خلاصه" name="excerpt" defaultValue={article?.excerpt} rows={2} required />
              <Textarea
                label="متن مقاله"
                name="contentMd"
                defaultValue={article?.contentMd}
                rows={22}
                required
                hint="حداقل ۲۰۰ کاراکتر. محتوای تکراری یا کم‌ارزش منتشر نکنید."
              />
            </div>
          </Card>

          <Card title="سئو">
            <div className="space-y-3">
              <Field label="عنوان سئو" name="seoTitle" defaultValue={article?.seoTitle} maxLength={120} />
              <Textarea label="توضیح متا" name="seoDescription" defaultValue={article?.seoDescription} rows={2} maxLength={300} />
              <Field label="برچسب‌ها" name="tags" defaultValue={article?.tags.join("، ")} hint="با ویرگول جدا کنید." />
              <Field
                label="نامک محصولات مرتبط"
                name="relatedProductSlugs"
                defaultValue={article?.relatedProductSlugs.join("، ")}
                dir="ltr"
                hint="مثال: ghoti-40-40-2"
              />
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="انتشار">
            <div className="space-y-3">
              <Select
                label="وضعیت"
                name="status"
                defaultValue={article?.status ?? "DRAFT"}
                options={[
                  { value: "DRAFT", label: "پیش‌نویس" },
                  { value: "PUBLISHED", label: "منتشر شده" },
                  { value: "ARCHIVED", label: "بایگانی" },
                ]}
              />
              <Field label="زمان مطالعه (دقیقه)" name="readMinutes" type="number" defaultValue={article?.readMinutes ?? 5} dir="ltr" />
              <Field label="خوشهٔ موضوعی" name="cluster" defaultValue={article?.cluster} placeholder="راهنمای خرید پروفیل" />
              <Field label="نام نویسنده" name="authorName" defaultValue={article?.authorName} />
              {article?.publishedAt ? (
                <p className="text-[0.65rem] text-steel-500">انتشار: {formatJalali(article.publishedAt, true)}</p>
              ) : null}
            </div>
          </Card>

          <Card title="تصویر شاخص">
            <div className="space-y-3">
              <Field label="آدرس تصویر" name="coverImageUrl" defaultValue={article?.coverImageUrl} dir="ltr" />
              <Field label="متن جایگزین" name="coverAlt" defaultValue={article?.coverAlt} />
              <p className="text-[0.65rem] leading-5 text-steel-400">
                فایل را در{" "}
                <Link href="/admin/media" className="text-ember-700 underline">
                  رسانه
                </Link>{" "}
                بارگذاری کنید.
              </p>
            </div>
          </Card>

          <div className="sticky bottom-3 rounded-xl border border-steel-200 bg-white p-3 shadow-card">
            <SubmitButton className="w-full py-2.5">ذخیرهٔ مقاله</SubmitButton>
            <p className="mt-2 text-center text-[0.6rem] text-steel-400">
              برای انتشار، وضعیت را «منتشر شده» انتخاب کنید.
            </p>
          </div>
        </div>
      </form>
    </>
  );
}
