import Image from "next/image";
import { Upload } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, Card, EmptyState, Field } from "@/components/admin/form";
import { CopyTextButton, Flash, SubmitButton } from "@/components/admin/ui";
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
              <label htmlFor="file" className="mb-1.5 block text-2xs font-medium text-[#343B36]">
                فایل تصویر (JPG، PNG، WebP، AVIF — حداکثر ۵ مگابایت)
              </label>
              <div className="rounded-lg border border-dashed border-[#CFD2C8] bg-[#F0F0E9]/45 p-3">
                <div className="mb-2 flex items-center gap-2 text-2xs text-[#545A56]">
                  <Upload className="h-3.5 w-3.5 text-[#24382F]" aria-hidden="true" />
                  <span>انتخاب تصویر از دستگاه</span>
                </div>
                <input
                  id="file"
                  name="file"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  required
                  className="block w-full cursor-pointer text-xs text-[#343B36] file:me-3 file:rounded-md file:border file:border-[#CFD2C8] file:bg-white file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-[#111412]"
                />
              </div>
            </div>
            <Field label="متن جایگزین (alt)" name="alt" hint="برای سئو و دسترس‌پذیری ضروری است." />
            <SubmitButton>بارگذاری تصویر</SubmitButton>
          </form>
          <p className="mt-3 text-[0.68rem] leading-5 text-[#545A56]">
            پس از بارگذاری، آدرس تصویر را با یک کلیک کپی کرده و در فرم محصول یا گروه قرار دهید. در نبود تصویر واقعی،
            نقشهٔ شماتیک مقطع نمایش داده می‌شود.
          </p>
        </Card>

        <div className="xl:col-span-2">
          <Card title={`کتابخانهٔ رسانه (${formatNumber(assets.length)})`}>
            {assets.length ? (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {assets.map((asset) => (
                  <div key={asset.id} className="overflow-hidden rounded-xl border border-[#CFD2C8] bg-white">
                    <div className="relative h-36 bg-[#F0F0E9]">
                      <Image
                        src={asset.url}
                        alt={asset.alt ?? asset.filename}
                        fill
                        sizes="240px"
                        className="object-cover"
                      />
                    </div>
                    <div className="p-3">
                      <p className="truncate font-mono text-[0.65rem] text-[#343B36]" dir="ltr">
                        {asset.url}
                      </p>
                      <p className="mt-1 text-[0.65rem] text-[#545A56] tabular-nums">
                        {formatNumber(Math.round(asset.sizeBytes / 1024))} KB · {formatJalali(asset.createdAt)}
                        {asset.uploadedBy ? ` · ${asset.uploadedBy.name}` : ""}
                      </p>
                      <div className="mt-2.5 flex items-center justify-between gap-2">
                        <CopyTextButton value={asset.url} label="کپی آدرس" />
                        <form action={deleteMediaAction}>
                          <input type="hidden" name="id" value={asset.id} />
                          <SubmitButton variant="danger" size="sm" confirm="این فایل حذف شود؟">
                            حذف
                          </SubmitButton>
                        </form>
                      </div>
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
