import Link from "next/link";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { getSettings } from "@/lib/settings";
import { AdminPageHeader, AdminTable, Card } from "@/components/admin/form";
import { SubmitButton } from "@/components/admin/ui";
import { refreshPricesAction } from "@/app/actions/price-bot";
import { MIN_MATCH_SCORE } from "@/lib/price-bot";
import { RefreshCw } from "lucide-react";
import { AdminPriceForm } from "@/components/admin/AdminPriceForm";
import { BulkPriceUpdater } from "@/components/admin/BulkPriceUpdater";
import { CurrentPricesPanel, type CurrentPriceProductItem } from "@/components/admin/CurrentPricesPanel";
import { Flash } from "@/components/admin/ui";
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

  const lastBotRun = botSources.reduce<Date | null>((latest, source) => {
    if (!source.lastRunAt) return latest;
    return !latest || source.lastRunAt > latest ? source.lastRunAt : latest;
  }, null);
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
            className="rounded-lg border border-[#CFD2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111412] hover:border-[#24382F]"
          >
            تنظیمات قیمت روز
          </Link>
        }
      />
      <Flash success={flash.success} error={flash.error} />

      <div className="mb-5 rounded-xl border border-[#CFD2C8] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold text-[#111412]">
              <RefreshCw className="h-4 w-4 text-[#24382F]" aria-hidden="true" />
              به‌روزرسانی قیمت‌ها از منابع معتبر
            </p>
            <p className="mt-1.5 text-2xs leading-6 text-[#545A56]">
              منابع را می‌خواند، قیمت‌های تطبیق‌خورده را منتشر می‌کند و «قیمت روز» سایت را فعال می‌کند. هر ساعتی که
              خواستید بزنید؛ مقادیر خارج از محدوده یا مبهم منتشر نمی‌شوند.
            </p>
            <p className="mt-1.5 text-[0.68rem] text-[#545A56] tabular-nums">
              {activeSources ? `${formatNumber(activeSources)} منبع فعال` : "هنوز منبعی فعال نیست"}
              {failingSources ? ` · ${formatNumber(failingSources)} منبع خطا دارد` : ""}
              {" · "}آخرین بررسی: {lastBotRun ? formatJalali(lastBotRun, true) : "هنوز اجرا نشده"}
              {" · "}
              <span className="font-medium text-[#24382F]">{formatNumber(readyQuotes)} قیمت آمادهٔ انتشار</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <form action={refreshPricesAction}>
              <SubmitButton confirm="منابع بررسی و قیمت‌های تطبیق‌خورده روی سایت زنده منتشر شوند؟">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                به‌روزرسانی قیمت‌ها
              </SubmitButton>
            </form>
            <Link
              href="/admin/price-bot"
              className="rounded-lg border border-[#CFD2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111412] hover:border-[#24382F]"
            >
              مدیریت منابع و پیشنهادها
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
                    <tr key={entry.id} className="hover:bg-[#F0F0E9]/50">
                      <td className="px-3.5 py-2.5">
                        <Link
                          href={`/admin/products/${entry.productId}`}
                          className="font-medium text-[#111412] hover:text-[#24382F] hover:underline"
                        >
                          {entry.product.name}
                        </Link>
                        {entry.variant ? (
                          <span className="mt-0.5 block text-[0.65rem] text-[#545A56]">
                            {entry.variant.displayTitle} ({entry.variant.sku})
                          </span>
                        ) : null}
                      </td>
                      <td className="px-3.5 py-2.5 font-semibold text-[#111412] tabular-nums">
                        {formatNumber(Number(entry.amount))}
                      </td>
                      <td className="px-3.5 py-2.5 text-[#545A56]">{entry.unit}</td>
                      <td className="px-3.5 py-2.5 text-[#545A56]">{entry.source ?? "—"}</td>
                      <td className="px-3.5 py-2.5 text-2xs">
                        <span
                          className={
                            entry.published
                              ? isExpired
                                ? "font-medium text-amber-700"
                                : "font-medium text-emerald-700"
                              : "text-[#545A56]"
                          }
                        >
                          {entry.published ? (isExpired ? "منقضی‌شده" : "منتشرشده") : "پیش‌نویس"}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                        {entry.expiresAt ? formatJalali(entry.expiresAt, true) : "—"}
                      </td>
                      <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                        {formatJalali(entry.createdAt, true)}
                      </td>
                      <td className="px-3.5 py-2.5 text-2xs text-[#545A56]">{entry.createdBy?.name ?? "—"}</td>
                    </tr>
                  );
                })}
              </AdminTable>
            ) : (
              <p className="text-2xs text-[#545A56]">هنوز قیمتی ثبت نشده است.</p>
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
