import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { AdminPageHeader, AdminTable, Card } from "@/components/admin/form";
import { AdminPriceForm } from "@/components/admin/AdminPriceForm";
import { BulkPriceUpdater } from "@/components/admin/BulkPriceUpdater";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { unpublishPriceAction } from "@/app/actions/admin";
import { formatJalali, formatNumber } from "@/lib/format";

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
        priceExpiresAt: true,
        category: { select: { name: true } },
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          select: {
            id: true,
            sku: true,
            displayTitle: true,
            priceMode: true,
            pricePublished: true,
            priceAmount: true,
            priceUnit: true,
            priceUpdatedAt: true,
            priceExpiresAt: true,
          },
        },
      },
    }),
    prisma.priceEntry.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: {
        product: { select: { name: true, slug: true } },
        variant: { select: { sku: true, displayTitle: true } },
        createdBy: { select: { name: true } },
      },
    }),
  ]);

  const nowMs = Date.now();
  const publishedCount = products.filter(
    (product) =>
      product.pricePublished || product.variants.some((variant) => variant.pricePublished),
  ).length;

  const productOptions = products.map((p) => ({
    id: p.id,
    name: p.name,
    categoryName: p.category.name,
    variants: p.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      displayTitle: v.displayTitle,
    })),
  }));

  return (
    <>
      <AdminPageHeader
        title="قیمت‌ها"
        description="هر قیمت باید مبلغ، واحد، منبع و تاریخ انقضا داشته باشد. پس از پایان مدت اعتبار، سیستم به‌صورت خودکار قیمت را به وضعیت «نیازمند استعلام» بازمی‌گرداند."
      />
      <Flash success={flash.success} error={flash.error} />

      <div
        className={`mb-4 rounded-md border p-4 text-2xs leading-6 ${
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
            ? `قیمت‌های منتشرشده تا زمان انقضای ثبت‌شده (و حداکثر ${formatNumber(settings.priceStaleHours)} ساعت) در سایت نمایش داده می‌شوند؛ پس از آن خودکار استعلامی می‌شوند.`
            : "تا زمان فعال‌سازی در تنظیمات، هیچ قیمتی در سایت نمایش داده نمی‌شود و همهٔ محصولات استعلامی هستند. می‌توانید قیمت‌ها را ثبت و به‌صورت پیش‌نویس نگه دارید."}{" "}
          <Link href="/admin/settings" className="underline">
            تنظیمات قیمت
          </Link>
        </p>
        <p className="mt-1">
          {formatNumber(publishedCount)} محصول (یا تنوع) دارای قیمت منتشرشده است.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="ثبت قیمت تکی (محصول یا تنوع مشخص)">
            <AdminPriceForm products={productOptions} />
          </Card>

          <Card
            title="به‌روزرسانی گروهی قیمت‌ها"
            description="اعمال یک نرخ، منبع و تاریخ انقضا روی چند محصول یا سایز به‌صورت هم‌زمان"
          >
            <BulkPriceUpdater products={productOptions} />
          </Card>

          <Card title="تاریخچهٔ قیمت‌ها" description="بیست‌وپنج رکورد آخر همراه با تاریخ انقضا">
            {entries.length ? (
              <AdminTable head={["محصول / تنوع", "مبلغ", "واحد", "منبع", "وضعیت", "انقضا", "زمان ثبت", "ثبت‌کننده"]}>
                {entries.map((entry) => {
                  const isExpired = entry.expiresAt != null && nowMs > new Date(entry.expiresAt).getTime();
                  return (
                    <tr key={entry.id}>
                      <td className="px-3 py-2.5">
                        <Link href={`/admin/products/${entry.productId}`} className="text-ink-900 hover:text-ember-700">
                          {entry.product.name}
                        </Link>
                        {entry.variant ? (
                          <span className="mt-0.5 block text-[0.65rem] text-steel-500">
                            {entry.variant.displayTitle} ({entry.variant.sku})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-ink-900 tabular-nums">
                        {formatNumber(Number(entry.amount))}
                      </td>
                      <td className="px-3 py-2.5 text-steel-600">{entry.unit}</td>
                      <td className="px-3 py-2.5 text-steel-600">{entry.source ?? "—"}</td>
                      <td className="px-3 py-2.5">
                        <span className={entry.published ? (isExpired ? "text-amber-700" : "text-emerald-700") : "text-steel-500"}>
                          {entry.published ? (isExpired ? "منقضی‌شده" : "منتشرشده") : "پیش‌نویس"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">
                        {entry.expiresAt ? formatJalali(entry.expiresAt, true) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">
                        {formatJalali(entry.createdAt, true)}
                      </td>
                      <td className="px-3 py-2.5 text-2xs text-steel-500">{entry.createdBy?.name ?? "—"}</td>
                    </tr>
                  );
                })}
              </AdminTable>
            ) : (
              <p className="text-2xs text-steel-500">هنوز قیمتی ثبت نشده است.</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="قیمت‌های جاری محصولات و تنوع‌ها" description="وضعیت نمایش قیمت و تاریخ انقضا در سایت">
            <div className="max-h-[34rem] space-y-2 overflow-y-auto pe-1">
              {products.map((product) => {
                const productExpired =
                  product.priceExpiresAt != null && nowMs > new Date(product.priceExpiresAt).getTime();
                return (
                  <div key={product.id} className="rounded-md border border-steel-200 p-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-2xs font-medium text-ink-900">{product.name}</p>
                        <p className="text-[0.6rem] text-steel-400">{product.category.name}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded px-1.5 py-0.5 text-[0.6rem] ${
                          product.pricePublished
                            ? productExpired
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                            : product.priceMode === "FIXED"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-steel-100 text-steel-500"
                        }`}
                      >
                        {product.pricePublished
                          ? productExpired
                            ? "منقضی‌شده"
                            : "منتشرشده"
                          : product.priceMode === "FIXED"
                            ? "بدون انتشار"
                            : "استعلامی"}
                      </span>
                    </div>

                    {product.pricePublished && product.priceAmount ? (
                      <div className="mt-1.5 flex items-end justify-between">
                        <p className="text-xs font-semibold text-ink-900 tabular-nums">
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
                        به‌روزرسانی: {formatJalali(product.priceUpdatedAt, true)}
                        {product.priceExpiresAt ? ` · انقضا: ${formatJalali(product.priceExpiresAt, true)}` : ""}
                      </p>
                    ) : null}

                    {product.variants.some((v) => v.pricePublished && v.priceAmount) ? (
                      <div className="mt-2 space-y-1.5 border-t border-steel-100 pt-2">
                        {product.variants
                          .filter((v) => v.pricePublished && v.priceAmount)
                          .map((v) => {
                            const vExpired = v.priceExpiresAt != null && nowMs > new Date(v.priceExpiresAt).getTime();
                            return (
                              <div key={v.id} className="rounded bg-steel-50 px-2 py-1.5 text-[0.65rem]">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="truncate font-medium text-ink-900">{v.displayTitle}</span>
                                  <span className={vExpired ? "text-amber-700" : "text-emerald-700"}>
                                    {vExpired ? "منقضی" : "فعال"}
                                  </span>
                                </div>
                                <div className="mt-1 flex items-center justify-between gap-2">
                                  <span className="font-semibold text-ink-950 tabular-nums">
                                    {formatNumber(Number(v.priceAmount))} {v.priceUnit}
                                  </span>
                                  <form action={unpublishPriceAction}>
                                    <input type="hidden" name="productId" value={product.id} />
                                    <input type="hidden" name="variantId" value={v.id} />
                                    <SubmitButton variant="outline" className="!px-1.5 !py-0.5 !text-[0.58rem]">
                                      توقف
                                    </SubmitButton>
                                  </form>
                                </div>
                              </div>
                            );
                          })}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
