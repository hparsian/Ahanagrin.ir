import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { AdminPageHeader, AdminTable, Card } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { PriceBotRunnerButton } from "@/components/admin/PriceBotClient";
import { latestRunAt, MIN_MATCH_SCORE } from "@/lib/price-bot";
import { RefreshCw } from "lucide-react";
import { AdminPriceForm } from "@/components/admin/AdminPriceForm";
import { BulkPriceUpdater } from "@/components/admin/BulkPriceUpdater";
import { CurrentPricesPanel, type CurrentPriceProductItem } from "@/components/admin/CurrentPricesPanel";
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

  const [products, botSources, readyQuotes, entries] = await Promise.all([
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
    prisma.priceSource.findMany({ select: { lastRunAt: true, lastCount: true, isActive: true, lastError: true } }),
    prisma.priceQuote.count({ where: { status: "PENDING", matchScore: { gte: MIN_MATCH_SCORE } } }),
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

  const lastBotRun = latestRunAt(botSources);
  const activeSources = botSources.filter((source) => source.isActive).length;
  const failingSources = botSources.filter((source) => source.isActive && source.lastError).length;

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

  const currentItems: CurrentPriceProductItem[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    categoryName: p.category.name,
    priceMode: p.priceMode,
    pricePublished: p.pricePublished,
    priceAmount: p.priceAmount ? p.priceAmount.toString() : null,
    priceUnit: p.priceUnit,
    priceUpdatedAt: p.priceUpdatedAt ? p.priceUpdatedAt.toISOString() : null,
    priceExpiresAt: p.priceExpiresAt ? p.priceExpiresAt.toISOString() : null,
    isExpired: p.priceExpiresAt != null && nowMs > new Date(p.priceExpiresAt).getTime(),
    variants: p.variants.map((v) => ({
      id: v.id,
      sku: v.sku,
      displayTitle: v.displayTitle,
      pricePublished: v.pricePublished,
      priceAmount: v.priceAmount ? v.priceAmount.toString() : null,
      priceUnit: v.priceUnit,
      isExpired: v.priceExpiresAt != null && nowMs > new Date(v.priceExpiresAt).getTime(),
    })),
  }));

  return (
    <>
      <AdminPageHeader
        title="قیمت‌ها"
        description="هر قیمت باید مبلغ، واحد، منبع و تاریخ انقضا داشته باشد. پس از پایان مدت اعتبار، سیستم به‌صورت خودکار قیمت را به وضعیت «نیازمند استعلام» بازمی‌گرداند."
        action={
          <Link
            href="/admin/settings"
            className="rounded-lg border border-[#CDD1D6] bg-white px-3.5 py-2 text-xs font-medium text-[#15181C] hover:border-[#1E2228]"
          >
            تنظیمات قیمت روز
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="mb-5 rounded-xl border border-[#CDD1D6] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#15181C]">
              <RefreshCw className="h-4 w-4 text-[#1E2228]" aria-hidden="true" />
              بررسی نرخ‌های مرجع بازار
            </p>
            <p className="mt-1.5 text-2xs leading-6 text-[#5B6470]">
              ربات فقط قیمت محصولات داخل سایت را بررسی می‌کند و هر روز ساعت ۱۰:۰۰ یا با دکمهٔ روبه‌رو، قیمت‌های جدید را (با میانگین‌گیری خودکار وقتی چند منبع هم‌خوان باشند) روی سایت زنده قرار می‌دهد. قیمت‌های دستیِ معتبر عوض نمی‌شوند.
            </p>
            <p className="mt-1.5 text-[0.68rem] text-[#5B6470] tabular-nums">
              {activeSources ? `${formatNumber(activeSources)} منبع فعال` : "هنوز منبعی فعال نیست"}
              {failingSources ? ` · ${formatNumber(failingSources)} منبع خطا دارد` : ""}
              {" · "}آخرین بررسی: {lastBotRun ? formatJalali(lastBotRun, true) : "هنوز اجرا نشده"}
              {" · "}
              <span className="font-medium text-[#1E2228]">{formatNumber(readyQuotes)} پیشنهاد متصل بازار</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <PriceBotRunnerButton
              intent="refresh"
              returnPath="/admin/prices"
              label="بررسی منابع بازار"
              variant="primary"
              size="md"
            />
            <Link
              href="/admin/prices/torob"
              className="rounded-lg border border-[#CDD1D6] bg-white px-3.5 py-2 text-xs font-medium text-[#15181C] hover:border-[#1E2228]"
            >
              برداشت ترب
            </Link>
            <Link
              href="/admin/price-bot#publish-today"
              className="rounded-lg border border-[#CDD1D6] bg-white px-3.5 py-2 text-xs font-medium text-[#15181C] hover:border-[#1E2228]"
            >
              انتشار قیمت‌های امروز
            </Link>
          </div>
        </div>
      </div>

      <div
        className={`mb-5 flex items-start gap-3 rounded-xl border p-4 text-2xs leading-6 ${
          settings.pricesEnabled
            ? "border-emerald-300 bg-emerald-50/75 text-emerald-950"
            : "border-amber-300 bg-amber-50/80 text-amber-950"
        }`}
      >
        {settings.pricesEnabled ? (
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
        ) : (
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        )}
        <div>
          <p className="font-semibold">
            سامانهٔ قیمت روز {settings.pricesEnabled ? "فعال است" : "غیرفعال است"} ·{" "}
            <span className="tabular-nums">{formatNumber(publishedCount)} محصول/تنوع دارای قیمت منتشرشده</span>
          </p>
          <p className="mt-1">
            {settings.pricesEnabled
              ? `قیمت‌های منتشرشده تا زمان انقضای ثبت‌شده (و حداکثر ${formatNumber(settings.priceStaleHours)} ساعت) در سایت نمایش داده می‌شوند؛ پس از آن خودکار استعلامی می‌شوند.`
              : "تا زمان فعال‌سازی در تنظیمات، هیچ قیمتی در سایت نمایش داده نمی‌شود و همهٔ محصولات استعلامی هستند. می‌توانید قیمت‌ها را ثبت و به‌صورت پیش‌نویس نگه دارید."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <div className="space-y-4 xl:col-span-2">
          <Card title="ثبت قیمت تکی (محصول یا تنوع مشخص)">
            <AdminPriceForm products={productOptions} currency={settings.currency} />
          </Card>

          <Card
            title="به‌روزرسانی گروهی قیمت‌ها"
            description="اعمال یک نرخ، منبع و تاریخ انقضا روی چند محصول یا سایز به‌صورت هم‌زمان"
          >
            <BulkPriceUpdater products={productOptions} currency={settings.currency} />
          </Card>

          <Card title="تاریخچهٔ قیمت‌ها" description="بیست‌وپنج رکورد آخر همراه با تاریخ انقضا">
            {entries.length ? (
              <AdminTable head={["محصول / تنوع", "مبلغ", "واحد", "منبع", "وضعیت", "انقضا", "زمان ثبت", "ثبت‌کننده"]}>
                {entries.map((entry) => {
                  const isExpired = entry.expiresAt != null && nowMs > new Date(entry.expiresAt).getTime();
                  return (
                    <tr key={entry.id} className="hover:bg-[#FFFFFF]/50">
                      <td className="px-3.5 py-2.5">
                        <Link
                          href={`/admin/products/${entry.productId}`}
                          className="font-medium text-[#15181C] hover:text-[#1E2228] hover:underline"
                        >
                          {entry.product.name}
                        </Link>
                        {entry.variant ? (
                          <span className="mt-0.5 block text-[0.65rem] text-[#5B6470]">
                            {entry.variant.displayTitle} ({entry.variant.sku})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-[#15181C] tabular-nums">
                        {formatNumber(Number(entry.amount))}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#5B6470]">{entry.unit}</td>
                      <td className="px-3.5 py-2.5 text-[#5B6470]">{entry.source ?? "—"}</td>
                      <td className="px-3.5 py-2.5 text-2xs">
                        <span
                          className={
                            entry.published
                              ? isExpired
                                ? "font-medium text-amber-700"
                                : "font-medium text-emerald-700"
                              : "text-[#5B6470]"
                          }
                        >
                          {entry.published ? (isExpired ? "منقضی‌شده" : "منتشرشده") : "پیش‌نویس"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#5B6470] tabular-nums">
                        {entry.expiresAt ? formatJalali(entry.expiresAt, true) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#5B6470] tabular-nums">
                        {formatJalali(entry.createdAt, true)}
                      </td>
                      <td className="px-3.5 py-2.5 text-2xs text-[#5B6470]">{entry.createdBy?.name ?? "—"}</td>
                    </tr>
                  );
                })}
              </AdminTable>
            ) : (
              <p className="text-2xs text-[#5B6470]">هنوز قیمتی ثبت نشده است.</p>
            )}
          </Card>
        </div>

        <div className="space-y-4">
          <Card title="قیمت‌های جاری محصولات و تنوع‌ها" description="جست‌وجو و پایش وضعیت انتشار">
            <CurrentPricesPanel products={currentItems} />
          </Card>
        </div>
      </div>
    </>
  );
}
