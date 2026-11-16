import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { AdminPageHeader, AdminTable, Card, Checkbox, Field, Select, Textarea } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { savePriceAction, unpublishPriceAction } from "@/app/actions/admin";
import { formatJalali, formatNumber } from "@/lib/format";
import { UNITS } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default async function AdminPricesPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("prices.manage");
  const flash = await searchParams;
  const settings = await getSettings();

  const [products, entries] = await Promise.all([
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
      take: 300,
      select: {
        id: true,
        name: true,
        unitOfSale: true,
        priceMode: true,
        pricePublished: true,
        priceAmount: true,
        priceUnit: true,
        priceUpdatedAt: true,
        category: { select: { name: true } },
      },
    }),
    prisma.priceEntry.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        product: { select: { name: true, slug: true } },
        createdBy: { select: { name: true } },
      },
    }),
  ]);

  const publishedCount = products.filter((product) => product.pricePublished).length;

  return (
    <>
      <AdminPageHeader
        title="قیمت‌ها"
        description="هر قیمت باید مبلغ، واحد، منبع و زمان داشته باشد. قیمت منتشرشده پس از بازهٔ مجاز، «کهنه» علامت می‌خورد و مبنای فروش نیست."
      />
      <Flash success={flash.success} error={flash.error} />

      <div
        className={`mb-4 rounded-xl border p-4 text-2xs leading-6 ${
          settings.pricesEnabled
            ? "border-emerald-200 bg-emerald-50 text-emerald-800"
            : "border-amber-200 bg-amber-50 text-amber-900"
        }`}
      >
        <p className="font-semibold">
          سامانهٔ قیمت روز {settings.pricesEnabled ? "فعال است" : "غیرفعال است"}
        </p>
        <p className="mt-1">
          {settings.pricesEnabled
            ? `قیمت‌های منتشرشده تا ${formatNumber(settings.priceStaleHours)} ساعت معتبر نمایش داده می‌شوند؛ بعد از آن به‌عنوان «قیمت کهنه» علامت می‌خورند.`
            : "تا زمان فعال‌سازی در تنظیمات، هیچ قیمتی در سایت نمایش داده نمی‌شود و همهٔ محصولات استعلامی هستند. می‌توانید قیمت‌ها را ثبت و به‌صورت پیش‌نویس نگه دارید."}{" "}
          <Link href="/admin/settings" className="underline">
            تنظیمات قیمت
          </Link>
        </p>
        <p className="mt-1">
          {formatNumber(publishedCount)} محصول دارای قیمت منتشرشده است.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <Card title="ثبت قیمت جدید">
            <form action={savePriceAction} className="grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="productId" className="mb-1 block text-2xs font-medium text-steel-700">
                  محصول <span className="text-ember-600">*</span>
                </label>
                <select
                  id="productId"
                  name="productId"
                  required
                  className="w-full rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="">انتخاب محصول…</option>
                  {products.map((product) => (
                    <option key={product.id} value={product.id}>
                      {product.category.name} — {product.name}
                    </option>
                  ))}
                </select>
              </div>
              <Field label="مبلغ (عدد صحیح، بدون جداکننده)" name="amount" required dir="ltr" placeholder="48500000" />
              <Select
                label="واحد قیمت"
                name="unit"
                options={[
                  ...UNITS.map((unit) => ({ value: unit, label: unit })),
                  { value: "تومان / کیلوگرم", label: "تومان / کیلوگرم" },
                  { value: "تومان / شاخه", label: "تومان / شاخه" },
                  { value: "تومان / برگ", label: "تومان / برگ" },
                  { value: "تومان / تن", label: "تومان / تن" },
                ]}
                defaultValue="تومان / شاخه"
              />
              <Field
                label="منبع قیمت"
                name="source"
                required
                placeholder="بازار آهن شادآباد / تأمین‌کننده / تماس تلفنی"
                hint="بدون منبع، قیمت قابل پیگیری نیست."
              />
              <Textarea label="یادداشت (اختیاری)" name="note" rows={2} />
              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-steel-50 p-3">
                <Checkbox
                  label="انتشار فوری در سایت"
                  name="published"
                  hint="اگر تیک نخورد، قیمت فقط به‌صورت پیش‌نویس ثبت می‌شود."
                />
                <SubmitButton>ثبت قیمت</SubmitButton>
              </div>
            </form>
          </Card>

          <div className="mt-4">
            <Card title="تاریخچهٔ قیمت‌ها" description="بیست‌وپنج رکورد آخر">
              {entries.length ? (
                <AdminTable head={["محصول", "مبلغ", "واحد", "منبع", "وضعیت", "زمان ثبت", "ثبت‌کننده"]}>
                  {entries.map((entry) => (
                    <tr key={entry.id}>
                      <td className="px-3 py-2.5">
                        <Link href={`/admin/products/${entry.productId}`} className="text-ink-900 hover:text-ember-700">
                          {entry.product.name}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 font-medium text-ink-900">{formatNumber(Number(entry.amount))}</td>
                      <td className="px-3 py-2.5 text-steel-600">{entry.unit}</td>
                      <td className="px-3 py-2.5 text-steel-600">{entry.source ?? "—"}</td>
                      <td className="px-3 py-2.5">
                        <span className={entry.published ? "text-emerald-700" : "text-steel-500"}>
                          {entry.published ? "منتشرشده" : "پیش‌نویس"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">
                        {formatJalali(entry.createdAt, true)}
                      </td>
                      <td className="px-3 py-2.5 text-2xs text-steel-500">{entry.createdBy?.name ?? "—"}</td>
                    </tr>
                  ))}
                </AdminTable>
              ) : (
                <p className="text-2xs text-steel-500">هنوز قیمتی ثبت نشده است.</p>
              )}
            </Card>
          </div>
        </div>

        <div className="space-y-4">
          <Card title="قیمت‌های جاری محصولات" description="وضعیت نمایش قیمت در سایت">
            <div className="max-h-[30rem] space-y-2 overflow-y-auto pe-1">
              {products.map((product) => (
                <div key={product.id} className="rounded-lg border border-steel-200 p-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-2xs font-medium text-ink-900">{product.name}</p>
                      <p className="text-[0.6rem] text-steel-400">{product.category.name}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-1.5 py-0.5 text-[0.6rem] ${
                        product.pricePublished
                          ? "bg-emerald-50 text-emerald-700"
                          : product.priceMode === "FIXED"
                            ? "bg-amber-50 text-amber-700"
                            : "bg-steel-100 text-steel-500"
                      }`}
                    >
                      {product.pricePublished ? "منتشرشده" : product.priceMode === "FIXED" ? "بدون انتشار" : "استعلامی"}
                    </span>
                  </div>
                  {product.pricePublished && product.priceAmount ? (
                    <div className="mt-1.5 flex items-end justify-between">
                      <p className="text-xs font-semibold text-ink-900">
                        {formatNumber(Number(product.priceAmount))}{" "}
                        <span className="text-[0.6rem] font-normal text-steel-500">{product.priceUnit}</span>
                      </p>
                      <form action={unpublishPriceAction}>
                        <input type="hidden" name="productId" value={product.id} />
                        <SubmitButton variant="outline" className="!px-2 !py-1 !text-[0.6rem]">
                          توقف انتشار
                        </SubmitButton>
                      </form>
                    </div>
                  ) : null}
                  {product.priceUpdatedAt ? (
                    <p className="mt-1 text-[0.6rem] text-steel-400">
                      آخرین به‌روزرسانی: {formatJalali(product.priceUpdatedAt, true)}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
