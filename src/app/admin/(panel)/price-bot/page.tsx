import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card, StatCard } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import {
  PriceBotApiForm,
  PriceBotRunnerButton,
  PricesEnabledToggleButton,
} from "@/components/admin/PriceBotClient";
import {
  PriceBotProductsTable,
  type PriceBotProductRow,
} from "@/components/admin/PriceBotProductsTable";
import { latestRunAt, MIN_MATCH_SCORE } from "@/lib/price-bot";
import {
  consensusForProductTarget,
  type ConsensusQuote,
  type DeliveryLocation,
  CONSENSUS_BLOCK_LABEL,
} from "@/lib/price-consensus";
import {
  hasActiveManualPrice,
  isMarketSource,
  PUBLICATION_MAX_DEVIATION,
  PUBLICATION_MAX_SPREAD,
  PUBLICATION_MIN_SOURCES,
  reviewedMarketPreview,
} from "@/lib/reviewed-market-publication";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminPriceBotPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("prices.manage");
  const flash = await searchParams;
  const now = new Date();

  const [sources, settings, products, latestRun, publication, nonCatalogCount] = await Promise.all([
    prisma.priceSource.findMany({ orderBy: [{ isActive: "desc" }, { lastCount: "desc" }, { createdAt: "asc" }] }),
    prisma.siteSetting
      .findUnique({ where: { id: "singleton" }, select: { pricesEnabled: true, priceStaleHours: true } })
      .catch(() => null),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: [{ category: { sortOrder: "asc" } }, { name: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        unitOfSale: true,
        pricePublished: true,
        priceAmount: true,
        priceUnit: true,
        priceSource: true,
        priceUpdatedAt: true,
        priceExpiresAt: true,
        category: { select: { name: true, isActive: true } },
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          select: {
            id: true,
            sku: true,
            displayTitle: true,
            unitOfSale: true,
            pricePublished: true,
            priceAmount: true,
            priceUnit: true,
            priceSource: true,
            priceUpdatedAt: true,
            priceExpiresAt: true,
          },
        },
      },
    }),
    prisma.auditLog.findFirst({
      where: { entity: "PriceQuote", action: "price_bot.run", entityId: { not: null } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { entityId: true, createdAt: true },
    }),
    reviewedMarketPreview(prisma, now),
    prisma.priceQuote.count({
      where: { OR: [{ productId: null }, { matchScore: { lt: MIN_MATCH_SCORE } }] },
    }),
  ]);

  const activeProducts = products.filter((p) => p.category?.isActive !== false);
  const pricesEnabled = Boolean(settings?.pricesEnabled);
  const staleHours = Math.max(24, Math.min(168, settings?.priceStaleHours ?? 72));
  const lastRunAt = latestRun?.createdAt ?? latestRunAt(sources);
  const activeSourcesCount = sources.filter((s) => s.isActive).length;
  const errorSourcesCount = sources.filter((s) => s.isActive && s.lastError).length;

  // فقط قیمت‌های مرتبط با محصولات داخل سایت از آخرین اجرای ربات خوانده می‌شوند.
  const latestMatchedQuotes = latestRun?.entityId
    ? await prisma.priceQuote.findMany({
        where: {
          batchId: latestRun.entityId,
          productId: { not: null },
          matchScore: { gte: MIN_MATCH_SCORE },
        },
        orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }, { id: "desc" }],
        select: {
          id: true,
          productId: true,
          variantId: true,
          amount: true,
          observedBasis: true,
          basis: true,
          observedTax: true,
          observedDelivery: true,
          matchScore: true,
          fetchedAt: true,
          declaredAt: true,
          declaredDateOnly: true,
          source: { select: { name: true, url: true, isActive: true } },
        },
      })
    : [];

  const quotesByTarget = new Map<string, ConsensusQuote[]>();
  for (const q of latestMatchedQuotes) {
    if (!q.productId || !q.source?.isActive) continue;
    const basis = q.observedBasis ?? q.basis;
    if (!basis) continue;
    const key = q.variantId ?? q.productId;
    const list = quotesByTarget.get(key) ?? [];
    list.push({
      id: q.id,
      sourceName: q.source.name,
      sourceUrl: q.source.url,
      amount: Number(q.amount),
      matchScore: q.matchScore,
      basis,
      taxStatus: q.observedTax === "INCLUDED" || q.observedTax === "EXCLUDED" ? q.observedTax : "UNKNOWN",
      deliveryLocation: (q.observedDelivery ?? "UNKNOWN") as DeliveryLocation,
      fetchedAt: q.fetchedAt,
      declaredAt: q.declaredAt,
      declaredDateOnly: q.declaredDateOnly,
    });
    quotesByTarget.set(key, list);
  }

  const readyTargetIds = new Set(
    (publication?.rows ?? []).map((row) => row.variantId ?? row.productId),
  );

  // فهرست فقط محصولات و تنوع‌های فعال داخل سایت
  const productRows: PriceBotProductRow[] = [];
  for (const product of activeProducts) {
    const baseManual = hasActiveManualPrice(product, now);
    const targets =
      product.variants.length > 0
        ? product.variants.map((v) => ({
            key: v.id,
            name: `${product.name} — ${v.displayTitle}`,
            unitOfSale: v.unitOfSale,
            pricePublished: v.pricePublished,
            priceAmount: v.priceAmount ? Number(v.priceAmount) : null,
            priceUnit: v.priceUnit,
            priceSource: v.priceSource,
            priceUpdatedAt: v.priceUpdatedAt,
            priceExpiresAt: v.priceExpiresAt,
            blockedByBaseManual: baseManual,
          }))
        : [
            {
              key: product.id,
              name: product.name,
              unitOfSale: product.unitOfSale,
              pricePublished: product.pricePublished,
              priceAmount: product.priceAmount ? Number(product.priceAmount) : null,
              priceUnit: product.priceUnit,
              priceSource: product.priceSource,
              priceUpdatedAt: product.priceUpdatedAt,
              priceExpiresAt: product.priceExpiresAt,
              blockedByBaseManual: false,
            },
          ];

    for (const t of targets) {
      const isExpired = t.priceExpiresAt != null && t.priceExpiresAt <= now;
      const isManual = hasActiveManualPrice(
        {
          pricePublished: t.pricePublished,
          priceSource: t.priceSource,
          priceExpiresAt: t.priceExpiresAt,
        },
        now,
      );
      const liveKind: PriceBotProductRow["liveKind"] =
        t.pricePublished && t.priceAmount !== null
          ? isExpired
            ? "expired"
            : isMarketSource(t.priceSource)
              ? "bot"
              : "manual"
          : "none";

      const evidence = quotesByTarget.get(t.key) ?? [];
      const decision =
        evidence.length > 0
          ? consensusForProductTarget(evidence, t.unitOfSale, {
              now,
              minSources: PUBLICATION_MIN_SOURCES,
              maxAgeHours: staleHours,
              maxDeviation: PUBLICATION_MAX_DEVIATION,
              maxSpread: PUBLICATION_MAX_SPREAD,
              productName: t.name,
              requireCurrentTehranDay: false,
              requireKnownTax: false,
              allowManual: false,
            })
          : null;

      const botAmount = decision?.ok ? decision.amount : null;
      const botUnit = decision?.ok ? decision.resolvedUnit : null;
      const botSourceCount = decision?.ok ? decision.used.length : 0;
      const botSourcesSummary = decision?.ok
        ? [...new Set(decision.used.map((u) => u.sourceName.split("—")[0]?.trim() || u.sourceName))].join("، ")
        : "";

      let botStatusLabel = "بدون نرخ";
      let botStatusTone: PriceBotProductRow["botStatusTone"] = "missing";
      let botNote: string | null = null;

      if (isManual || t.blockedByBaseManual) {
        botStatusLabel = "دستی محفوظ";
        botStatusTone = "manual";
      } else if (readyTargetIds.has(t.key)) {
        botStatusLabel = "آماده انتشار";
        botStatusTone = "ready";
      } else if (liveKind === "bot") {
        botStatusLabel = "به‌روز (زنده)";
        botStatusTone = "ok";
      } else if (botAmount !== null) {
        botStatusLabel = pricesEnabled ? "دریافت شده" : "نمایش غیرفعال";
        botStatusTone = "ready";
      } else if (evidence.length > 0 && decision && !decision.ok) {
        // دلیل دقیق رد اجماع (کهنگی تاریخ، مبنای واحد، اختلاف منابع و …) برای رفع مشکل لازم است.
        const reasonLabel = CONSENSUS_BLOCK_LABEL[decision.reason] ?? "واحد/بازه نامعتبر";
        const sample = evidence
          .slice(0, 3)
          .map((q) => `${q.sourceName.split("—")[0]?.trim() || q.sourceName}: ${Math.round(q.amount).toLocaleString("fa-IR")} (${q.basis ?? "؟"}${q.declaredAt ? `، ${formatJalali(q.declaredAt, false)}` : ""})`)
          .join(" · ");
        botNote = `تطبیق داشت ولی منتشر نشد: ${reasonLabel}${sample ? ` — ${sample}` : ""}`;
        botStatusLabel = "نیازمند بررسی";
        botStatusTone = "missing";
      }

      productRows.push({
        key: t.key,
        productId: product.id,
        slug: product.slug,
        name: t.name,
        categoryName: product.category.name,
        liveAmount: t.pricePublished ? t.priceAmount : null,
        liveUnit: t.priceUnit ?? t.unitOfSale,
        liveKind,
        liveUpdatedLabel: t.priceUpdatedAt ? formatJalali(t.priceUpdatedAt, false) : null,
        botAmount,
        botUnit,
        botSourceCount,
        botSourcesSummary,
        botStatusLabel,
        botStatusTone,
        botNote,
      });
    }
  }

  const liveBotCount = productRows.filter((r) => r.liveKind === "bot").length;
  const liveManualCount = productRows.filter((r) => r.liveKind === "manual").length;
  const botMatchedCount = productRows.filter((r) => r.botAmount !== null).length;

  return (
    <div className="space-y-5">
      <AdminPageHeader
        title="ربات قیمت محصولات"
        description="فقط قیمت محصولات داخل سایت بررسی و به‌صورت زنده روی سایت قرار می‌گیرد. وقتی چند منبع هم‌خوان باشند، میانگین وزندار محاسبه می‌شود و قیمت‌های دستیِ مدیر محفوظ می‌مانند."
        action={
          <div className="flex flex-wrap items-center gap-2">
            <PriceBotRunnerButton
              intent="run"
              returnPath="/admin/price-bot"
              label="اجرای ربات و به‌روزرسانی قیمت‌ها"
              variant="primary"
              size="md"
            />
          </div>
        }
      />

      <Flash success={flash.success} error={flash.error} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="flex h-full flex-col justify-between rounded-xl border border-[#CFD2C8] bg-white p-4">
          <div className="flex items-start justify-between gap-2">
            <p className="text-2xs font-medium text-[#545A56]">نمایش قیمت در سایت</p>
            <span
              className={`text-[0.72rem] font-semibold ${pricesEnabled ? "text-emerald-700" : "text-amber-700"}`}
            >
              {pricesEnabled ? "فعال" : "غیرفعال"}
            </span>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="text-[0.7rem] leading-5 text-[#545A56] tabular-nums">
              اعتبار هر قیمت: {formatNumber(staleHours)} ساعت
            </p>
            <PricesEnabledToggleButton enabled={pricesEnabled} />
          </div>
        </div>

        <StatCard
          label="محصولات قیمت‌دار زنده"
          value={`${formatNumber(liveBotCount + liveManualCount)} از ${formatNumber(productRows.length)}`}
          hint={`${formatNumber(liveBotCount)} ربات · ${formatNumber(liveManualCount)} دستی · ${formatNumber(botMatchedCount)} تطبیق در آخرین اجرا`}
          tone={liveBotCount + liveManualCount > 0 ? "green" : "amber"}
        />

        <StatCard
          label="آخرین بررسی و منابع"
          value={`${formatNumber(activeSourcesCount)} منبع فعال`}
          hint={`آخرین اجرا: ${lastRunAt ? formatJalali(lastRunAt, true) : "هنوز اجرا نشده"}${
            errorSourcesCount > 0 ? ` · ${formatNumber(errorSourcesCount)} منبع خطا دارد` : ""
          }`}
          tone="default"
        />
      </div>

      {nonCatalogCount > 0 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300/80 bg-amber-50/70 px-4 py-3 text-xs text-amber-950">
          <p className="tabular-nums">
            <strong>{formatNumber(nonCatalogCount)}</strong> رکورد قدیمی غیرمرتبط با محصولات سایت در پایگاه‌داده باقی مانده است.
          </p>
          <PriceBotApiForm
            action="cleanup_non_catalog"
            submitLabel="حذف رکوردهای غیرمرتبط"
            submitVariant="outline"
            submitSize="sm"
          />
        </div>
      ) : null}

      {publication ? (
        <section id="publish-today" className="rounded-xl border border-[#3A5A3E]/40 bg-[#F3F7EC] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-[#111412]">
                {formatNumber(publication.rows.length)} قیمت جدید آمادهٔ انتشار روی سایت
              </h2>
              <p className="mt-0.5 text-[0.72rem] text-[#343B36]">
                ربات با اجرای روزانه (ساعت ۱۰:۰۰ تهران) یا همین دکمه این قیمت‌ها را زنده می‌کند. قیمت‌های دستی محفوظ می‌مانند.
              </p>
            </div>
            <PriceBotApiForm
              action="publish_reviewed_today"
              submitLabel={`انتشار ${formatNumber(publication.rows.length)} قیمت روی سایت`}
              submitVariant="primary"
              submitSize="md"
            >
              <input type="hidden" name="token" value={publication.token} />
            </PriceBotApiForm>
          </div>
          <ul
            className="mt-3 grid gap-2 border-t border-[#CFD6CA] pt-3 sm:grid-cols-2 lg:grid-cols-3"
            aria-label="قیمت‌های آمادهٔ انتشار"
          >
            {publication.rows.map((row) => (
              <li
                key={row.variantId ?? row.productId}
                className="min-w-0 break-words rounded-lg border border-[#CFD6CA] bg-white px-3 py-2 text-[0.72rem] leading-5"
              >
                <strong className="block truncate text-[#111412]">{row.name}</strong>
                <span className="font-medium text-[#24382F] tabular-nums">
                  {formatNumber(row.amount)} تومان / {row.unit}
                </span>
                <span className="block text-[0.66rem] text-[#545A56] tabular-nums">
                  از {formatNumber(row.domains.length)} منبع مستقل
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <div id="publish-today" className="sr-only" />
      )}

      <Card
        title="قیمت محصولات داخل سایت"
        description="فقط محصولات و تنوع‌های فعال فروشگاه نمایش داده می‌شوند؛ هیچ قیمت متفرقه یا نامرتبطی ذخیره یا نشان داده نمی‌شود."
        headerAction={
          <Link href="/admin/prices" className="text-xs font-medium text-[#24382F] hover:underline">
            ثبت دستی قیمت
          </Link>
        }
      >
        <PriceBotProductsTable rows={productRows} />
      </Card>

      <details className="group rounded-xl border border-[#CFD2C8] bg-white">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3.5 text-sm font-semibold text-[#111412]">
          <span>
            مدیریت منابع قیمت{" "}
            <span className="ms-1 text-[0.72rem] font-normal text-[#545A56] tabular-nums">
              ({formatNumber(activeSourcesCount)} فعال از {formatNumber(sources.length)})
            </span>
          </span>
          <ChevronDown className="h-4 w-4 text-[#545A56] transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="space-y-4 border-t border-[#E7E8E1] p-4">
          <AdminTable head={["نام و نشانی", "وضعیت", "تطبیق در آخرین اجرا", "آخرین اجرا", "خطا", ""]}>
            {sources.map((source) => (
              <tr key={source.id} className="hover:bg-[#F7F8F4]">
                <td className="px-3.5 py-2.5">
                  <PriceBotApiForm
                    action="save_source"
                    submitLabel="ذخیره"
                    submitVariant="outline"
                    submitSize="sm"
                    className="flex flex-wrap items-center gap-1.5"
                  >
                    <input type="hidden" name="id" value={source.id} />
                    <input
                      name="name"
                      defaultValue={source.name}
                      required
                      aria-label="نام منبع"
                      className="w-36 rounded-md border border-[#CFD2C8] px-2 py-1 text-[0.7rem] text-[#111412] focus:border-[#24382F] focus:outline-none"
                    />
                    <input
                      name="url"
                      defaultValue={source.url}
                      required
                      dir="ltr"
                      aria-label="نشانی منبع"
                      className="w-60 rounded-md border border-[#CFD2C8] px-2 py-1 text-[0.7rem] text-[#111412] focus:border-[#24382F] focus:outline-none"
                    />
                  </PriceBotApiForm>
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-[0.72rem]">
                  <span className={source.isActive ? "font-medium text-emerald-700" : "text-[#545A56]"}>
                    {source.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-[0.72rem] text-[#111412] tabular-nums">
                  {formatNumber(source.lastCount)} محصول
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-[0.7rem] text-[#545A56] tabular-nums">
                  {source.lastRunAt ? formatJalali(source.lastRunAt, true) : "—"}
                </td>
                <td className="max-w-[14rem] truncate px-3.5 py-2.5 text-[0.7rem] text-red-700">
                  {source.lastError ? <span title={source.lastError}>{source.lastError}</span> : "—"}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <PriceBotApiForm
                      action="toggle_source"
                      submitLabel={source.isActive ? "غیرفعال" : "فعال"}
                      submitVariant="outline"
                      submitSize="sm"
                    >
                      <input type="hidden" name="id" value={source.id} />
                    </PriceBotApiForm>
                    <PriceBotApiForm
                      action="delete_source"
                      submitLabel="حذف"
                      submitVariant="outline"
                      submitSize="sm"
                      confirm={`منبع «${source.name}» حذف شود؟`}
                    >
                      <input type="hidden" name="id" value={source.id} />
                    </PriceBotApiForm>
                  </div>
                </td>
              </tr>
            ))}
            {!sources.length ? (
              <tr>
                <td colSpan={6} className="px-3.5 py-4 text-center text-xs text-[#545A56]">
                  هنوز منبعی ثبت نشده است؛ با زدن دکمهٔ «اجرای ربات و به‌روزرسانی قیمت‌ها» منابع پیش‌فرض اضافه و بررسی می‌شوند.
                </td>
              </tr>
            ) : null}
          </AdminTable>

          <PriceBotApiForm
            action="save_source"
            submitLabel="افزودن منبع"
            submitVariant="accent"
            submitSize="md"
            className="flex flex-wrap items-end gap-2 border-t border-[#E7E8E1] pt-3"
          >
            <label className="text-[0.7rem] text-[#545A56]">
              نام منبع جدید
              <input
                name="name"
                required
                placeholder="مثلاً پیوان — میلگرد"
                className="mt-1 block w-44 rounded-md border border-[#CFD2C8] px-2.5 py-1.5 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
              />
            </label>
            <label className="text-[0.7rem] text-[#545A56]">
              نشانی صفحهٔ قیمت
              <input
                name="url"
                required
                dir="ltr"
                placeholder="https://example.com/prices"
                className="mt-1 block w-72 rounded-md border border-[#CFD2C8] px-2.5 py-1.5 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
              />
            </label>
          </PriceBotApiForm>
        </div>
      </details>
    </div>
  );
}
