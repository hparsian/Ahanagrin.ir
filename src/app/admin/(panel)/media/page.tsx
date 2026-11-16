import Image from "next/image";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, EmptyState, Field } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { deleteMediaAction, uploadMediaAction } from "@/app/actions/admin";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("media.manage");
  const flash = await searchParams;
  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
    take: 120,
    include: { uploadedBy: { select: { name: true } } },
  });

  return (
    <>
      <AdminPageHeader
        title="رسانه و تصاویر"
        description="فایل‌ها روی همان سرور شما ذخیره می‌شوند (پوشهٔ public/media) و به هیچ سرویس ابری وابسته نیستند."
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title="بارگذاری فایل جدید">
          <form action={uploadMediaAction} encType="multipart/form-data" className="space-y-3">
            <div>
              <label htmlFor="file" className="mb-1 block text-2xs font-medium text-steel-700">
                فایل تصویر (JPG، PNG، WebP، AVIF — حداکثر ۵ مگابایت)
              </label>
              <input
                id="file"
                name="file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                required
                className="block w-full cursor-pointer rounded-lg border border-dashed border-steel-300 bg-steel-50/60 px-3 py-3 text-xs file:me-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-1.5 file:text-xs file:shadow-sm"
              />
            </div>
            <Field label="متن جایگزین (alt)" name="alt" hint="برای سئو و دسترس‌پذیری ضروری است." />
            <SubmitButton>بارگذاری</SubmitButton>
          </form>
          <p className="mt-3 text-[0.65rem] leading-5 text-steel-400">
            برای تصویر هر محصول، آدرس فایل را در فرم محصول در فیلد «آدرس تصویر» قرار دهید. اگر تصویر واقعی محصول
            موجود نیست، نقشهٔ شماتیک نمایش داده می‌شود.
          </p>
        </Card>

        <div className="xl:col-span-2">
          <Card title={`کتابخانهٔ رسانه (${formatNumber(assets.length)})`}>
            {assets.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {assets.map((asset) => (
                  <div key={asset.id} className="overflow-hidden rounded-lg border border-steel-200">
                    <div className="relative h-32 bg-steel-50">
                      <Image
                        src={asset.url}
                        alt={asset.alt ?? asset.filename}
                        fill
                        sizes="200px"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-2.5">
                      <p className="truncate font-mono text-[0.6rem] text-steel-600" dir="ltr">
                        {asset.url}
                      </p>
                      <p className="mt-1 text-[0.6rem] text-steel-400">
                        {formatNumber(Math.round(asset.sizeBytes / 1024))} KB ·{" "}
                        {formatJalali(asset.createdAt)}
                        {asset.uploadedBy ? ` · ${asset.uploadedBy.name}` : ""}
                      </p>
                      <form action={deleteMediaAction} className="mt-2">
                        <input type="hidden" name="id" value={asset.id} />
                        <SubmitButton variant="danger" confirm="این فایل حذف شود؟" className="!px-2 !py-1 !text-[0.6rem]">
                          حذف
                        </SubmitButton>
                      </form>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState
                title="فایلی بارگذاری نشده است"
                body="تصاویر محصولات، ورق‌ها و مقاطع را اینجا اضافه کنید. در نبود تصویر، نقشهٔ شماتیک جایگزین می‌شود."
              />
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
