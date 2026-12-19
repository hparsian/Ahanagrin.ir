import Link from "next/link";
import { Bot, CircleAlert, CircleCheck } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { PriceBotApiForm, PriceBotRunnerButton } from "@/components/admin/PriceBotClient";
import {
  detectDeliveryLocation,
  detectTaxStatus,
  latestRunAt,
  MANUAL_MATCH_SCORE,
  MIN_MATCH_SCORE,
  sourceDefaultsFor,
} from "@/lib/price-bot";
import {
  CONSENSUS_BLOCK_LABEL,
  consensusForProductTarget,
  isFocusProduct,
  MIN_SOURCES,
  type ConsensusQuote,
} from "@/lib/price-consensus";
import { reviewedMarketPreview } from "@/lib/reviewed-market-publication";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const BASIS_LABEL: Record<string, string> = {
  KILO: "کیلوگرم",
  TON: "تن",
  SHEET: "برگ/شیت",
  BRANCH: "شاخه",
  METER: "متر",
  UNIT: "شاخه/واحد",
};

export default async function AdminPriceBotPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("prices.manage");
  const flash = await searchParams;

  const [sources, pending, pendingTotal, pendingMatched, recent, settings, products, latestRun, publication] = await Promise.all([
    prisma.priceSource.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.priceQuote.findMany({
      where: { status: "PENDING" },
      orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }],
      take: 400,
      include: { source: { select: { name: true, url: true } } },
    }),
    // عددهای واقعی صف مستقیماً از دیتابیس شمرده می‌شوند؛ فهرست پایین صفحه فقط ۴۰۰ ردیف اول است.
    prisma.priceQuote.count({ where: { status: "PENDING" } }),
    prisma.priceQuote.count({
      where: { status: "PENDING", productId: { not: null }, matchScore: { gte: MIN_MATCH_SCORE } },
    }),
    prisma.priceQuote.findMany({ where: { status: "APPLIED" }, orderBy: { appliedAt: "desc" }, take: 10 }),
    prisma.siteSetting
      .findUnique({ where: { id: "singleton" }, select: { pricesEnabled: true, priceStaleHours: true } })
      .catch(() => null),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      take: 300,
      select: {
        id: true,
        name: true,
        unitOfSale: true,
        variants: {
          where: { isActive: true },
          orderBy: [{ isDefault: "desc" }, { sortOrder: "asc" }],
          select: { id: true, sku: true, displayTitle: true, unitOfSale: true },
        },
      },
    }),
    prisma.auditLog.findFirst({
      where: { entity: "PriceQuote", action: "price_bot.run", entityId: { not: null } },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      select: { entityId: true, createdAt: true },
    }),
    reviewedMarketPreview(),
  ]);

  const sourceNameById = new Map(sources.map((source) => [source.id, source.name]));
  const productNameById = new Map(products.map((product) => [product.id, product.name]));
  const variantMap = new Map<string, { displayTitle: string; unitOfSale: string }>();
  for (const product of products) {
    for (const v of product.variants) {
      variantMap.set(v.id, { displayTitle: v.displayTitle, unitOfSale: v.unitOfSale });
    }
  }

  const unmatchedCount = pendingTotal - pendingMatched;
  // Only a completed collection batch can contribute evidence to this preview.
  // Empty or partial latest runs never fall back to older pending quotes.
  const matchedQuotes = latestRun?.entityId ? await prisma.priceQuote.findMany({
    where: {
      batchId: latestRun.entityId, status: "PENDING", productId: { not: null },
      matchScore: { gte: MIN_MATCH_SCORE }, source: { isActive: true },
    },
    orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }, { id: "desc" }],
    take: 2000,
    include: { source: { select: { name: true, url: true } } },
  }) : [];
  const lastRunAt = latestRun?.createdAt ?? latestRunAt(sources);
  const staleHours = settings?.priceStaleHours ?? 48;

  const productInfoById = new Map(products.map((product) => [product.id, product]));
  const quoteGroups = new Map<string, typeof pending>();
  for (const quote of matchedQuotes) {
    const key = `${quote.productId}::${quote.variantId ?? ""}`;
    const list = quoteGroups.get(key) ?? [];
    list.push(quote);
    quoteGroups.set(key, list);
  }

  const consensusRows = [...quoteGroups.entries()]
    .map(([key, group]) => {
      const [productId, rawVariantId] = key.split("::");
      const variantId = rawVariantId || null;
      const product = productInfoById.get(productId);
      const variant = variantId ? variantMap.get(variantId) : null;
      const targetName = variant ? `${product?.name ?? ""} — ${variant.displayTitle}` : (product?.name ?? "محصول");
      const unitOfSale = (variant?.unitOfSale ?? product?.unitOfSale)?.trim() || "شاخه";
      const decision = consensusForProductTarget(
        group.map<ConsensusQuote>((quote) => {
          const defaults = sourceDefaultsFor(quote.source.url);
          const rowTax = detectTaxStatus(quote.rawLabel);
          const rowDelivery = detectDeliveryLocation(quote.rawLabel);
          return {
            id: quote.id,
            sourceName: quote.source.name,
            sourceUrl: quote.source.url,
            amount: Number(quote.amount),
            matchScore: quote.matchScore,
            basis: quote.basis,
            taxStatus: rowTax !== "UNKNOWN" ? rowTax : (defaults?.defaultTaxStatus ?? "UNKNOWN"),
            deliveryLocation:
              rowDelivery !== "UNKNOWN" ? rowDelivery : (defaults?.defaultDeliveryLocation ?? "UNKNOWN"),
            fetchedAt: quote.fetchedAt,
            declaredAt: quote.declaredAt,
            declaredDateOnly: quote.declaredDateOnly,
          };
        }),
        unitOfSale,
        {
          maxAgeHours: Math.min(24, Math.max(1, staleHours)),
          productName: targetName,
          requireCurrentTehranDay: true,
          requireKnownTax: true,
          allowManual: false,
        },
      );
      return { key, productId, variantId, name: targetName, decision };
    })
    .sort(
      (left, right) =>
        Number(isFocusProduct(right.name)) - Number(isFocusProduct(left.name)) ||
        left.name.localeCompare(right.name, "fa"),
    );
  const focusCount = consensusRows.filter((row) => isFocusProduct(row.name)).length;

  return (
    <>
      <AdminPageHeader
        title="ربات قیمت روز"
        description={`ربات هر روز ساعت ۱۰:۰۰ به وقت تهران منابع را با حداقل ${formatNumber(MIN_SOURCES)} دامنهٔ مستقل و میانگین وزن‌دار بررسی می‌کند و قیمت‌های واجد شرایط اجماع را خودکار روی سایت به‌روز می‌کند. قیمت‌های دستیِ معتبر فروش حفظ می‌شوند.`}
      />
      <Flash success={flash.success} error={flash.error} />

      <section id="publish-today" className="mb-5">
        <Card title="انتشار یک‌کلیکی قیمت امروز" description="ربات هر روز ساعت ۱۰:۰۰ همین فهرست را خودکار روی سایت منتشر می‌کند. با دکمهٔ زیر هم می‌توانید همین حالا منتشر کنید. قیمت‌های دستیِ معتبر عوض نمی‌شوند.">
          {publication ? (
            <div className="space-y-3">
              <ul className="grid gap-2 sm:grid-cols-2" aria-label="قیمت‌های آمادهٔ انتشار">
                {publication.rows.map((row) => (
                  <li key={row.variantId ?? row.productId} className="min-w-0 break-words rounded-lg border p-3 text-2xs leading-6">
                    <strong className="block">{row.name}</strong>
                    <span>{formatNumber(row.amount)} تومان / {row.unit}</span>
                    <span className="block text-[#545A56]">
                      {formatNumber(row.domains.length)} منبع مستقل · {row.tax === "INCLUDED" ? "با مالیات" : "بدون مالیات"} · {row.delivery === "FACTORY" ? "تحویل کارخانه" : "تحویل انبار تهران"}
                    </span>
                  </li>
                ))}
              </ul>
              <PriceBotApiForm
                action="publish_reviewed_today"
                submitLabel={`انتشار ${formatNumber(publication.rows.length)} قیمت روی سایت`}
                submitVariant="primary"
                submitSize="md"
              >
                <input type="hidden" name="token" value={publication.token} />
              </PriceBotApiForm>
            </div>
          ) : (
            <p className="text-2xs leading-6 text-[#545A56]">
              قیمت جدیدِ آمادهٔ انتشار وجود ندارد. اگر نمایش عمومی قیمت فعال است، «بررسی منابع الان» را بزنید.
              فقط قیمت‌ امروز از دست‌کم سه منبع مستقل با مشخصات، واحد، مالیات و محل تحویل یکسان آماده می‌شود.
            </p>
          )}
        </Card>
      </section>

      <div className="mb-5 grid gap-4 lg:grid-cols-3">
        <Card title="وضعیت ربات">
          <div className="space-y-3">
            <p className="flex items-start gap-2 text-2xs leading-6 text-[#343B36]">
              <Bot className="mt-0.5 h-4 w-4 shrink-0 text-[#24382F]" aria-hidden="true" />
              <span>
                آخرین بررسی:{" "}
                <strong className="tabular-nums">
                  {lastRunAt ? formatJalali(lastRunAt, true) : "هنوز اجرا نشده"}
                </strong>
              </span>
            </p>
            <p className="flex items-start gap-2 text-2xs leading-6 text-[#343B36]">
              {settings?.pricesEnabled ? (
                <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              ) : (
                <CircleAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
              )}
              <span>
                نمایش عمومی قیمت روز {settings?.pricesEnabled ? "فعال است" : "غیرفعال است"}؛ اعتبار هر قیمت{" "}
                {formatNumber(staleHours)} ساعت.
              </span>
            </p>
            <PriceBotRunnerButton
              intent="run"
              returnPath="/admin/price-bot"
              label="بررسی منابع الان"
              variant="outline"
              size="sm"
            />
          </div>
        </Card>

        <Card title="صف بررسی نرخ بازار">
          <div className="space-y-3">
            <p className="text-2xs leading-6 text-[#343B36]">
              <strong className="tabular-nums">{formatNumber(pendingMatched)}</strong> پیشنهاد متصل
              {unmatchedCount > 0 ? (
                <span className="text-[#545A56]">
                  {" "}
                  · {formatNumber(unmatchedCount)} پیشنهاد بدون تطبیق
                </span>
              ) : null}
            </p>
            <p className="text-[0.7rem] leading-5 text-[#545A56]">
              قیمت قابل فروش را پس از تأیید در <Link href="/admin/prices" className="font-semibold underline">مدیریت قیمت‌ها</Link> ثبت کنید. نتایج ربات نرخ مرجع بازار هستند.
            </p>
          </div>
        </Card>

        <Card title="اجرای روزانه (Cron امن)">
          <p className="text-2xs leading-6 text-[#343B36]">
            گردش‌کار <code className="rounded bg-[#F0F0E9] px-1 py-0.5 text-[0.65rem]">Daily price bot</code> هر روز ساعت ۱۰:۰۰ به وقت تهران و فقط با متد{" "}
            <code className="rounded bg-[#F0F0E9] px-1 py-0.5 text-[0.65rem]">POST</code> و هدر{" "}
            <code className="rounded bg-[#F0F0E9] px-1 py-0.5 text-[0.65rem]">x-price-bot-secret</code> فراخوانی می‌شود و قیمت‌های واجد شرایط اجماع را روی سایت به‌روز می‌کند.
          </p>
        </Card>
      </div>

      <div className="space-y-4">
        <Card
          title="اجماع وزن‌دار چند مرجع مستقل (حداقل ۳ دامنه)"
          description="میانگین وزندار حداقل ۳ دامنهٔ مستقل با تاریخ اعلام امروز به وقت تهران و مالیات مشخص محاسبه می‌شود. مبلغ منتشرشده بدون مالیات ارزش افزوده است و کلید مالیات ۱۰٪ فقط برای همین قیمت‌های بازار در صفحهٔ محصول نمایش داده می‌شود."
        >
          {consensusRows.length ? (
            <AdminTable head={["محصول / تنوع", "منابع و وزن‌ها", "نتیجه اجماع", "ثبت قیمت فروش"]}>
              {consensusRows.map((row) => (
                <tr key={row.key} className="hover:bg-[#F0F0E9]/50">
                  <td className="px-3.5 py-2.5 text-2xs font-medium text-[#111412]">
                    <a href={`/admin/products/${row.productId}`} className="hover:underline">
                      {row.name}
                    </a>
                    {isFocusProduct(row.name) ? (
                      <span className="ms-1.5 rounded bg-[#24382F]/10 px-1.5 py-0.5 text-[0.6rem] text-[#24382F]">
                        اولویت
                      </span>
                    ) : null}
                  </td>
                  <td className="px-3.5 py-2.5 text-[0.65rem] leading-5 text-[#343B36] tabular-nums">
                    {row.decision.ok ? (
                      <ul className="space-y-0.5">
                        {row.decision.used.map((item) => (
                          <li key={`${item.domain}-${item.sourceName}`}>
                            {item.sourceName} ({Math.round(item.weight * 100)}٪): {formatNumber(item.amount)}
                          </li>
                        ))}
                        {row.decision.dropped.map((item) => (
                          <li key={`dropped-${item.sourceName}`} className="text-amber-700 line-through">
                            {item.sourceName}: {formatNumber(item.amount)} ({item.reason === "stale" ? "منقضی" : "پرت"})
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="text-[#545A56]">{CONSENSUS_BLOCK_LABEL[row.decision.reason]}</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-2xs">
                    {row.decision.ok ? (
                      <>
                        <span className="text-xs font-semibold text-[#111412] tabular-nums">
                          {formatNumber(row.decision.amount)} تومان / {row.decision.resolvedUnit}
                        </span>
                        <span className="block text-[0.62rem] text-[#545A56] tabular-nums">
                          {row.decision.manual
                            ? "انتخاب دستی تأییدشده"
                            : `${formatNumber(row.decision.used.length)} دامنه · بازه ${formatNumber(row.decision.low)} تا ${formatNumber(row.decision.high)}`}
                        </span>
                      </>
                    ) : (
                      <span className="text-[0.62rem] text-amber-700">پیشنهاد معتبر بازار ندارد</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <Link href="/admin/prices" className="text-[0.7rem] font-semibold underline">
                      مدیریت قیمت‌ها
                    </Link>
                  </td>
                </tr>
              ))}
            </AdminTable>
          ) : (
            <p className="text-2xs text-[#545A56]">
              برای آخرین بررسی دادهٔ قابل مقایسه‌ای پیدا نشد. نرخ‌های قدیمی به‌جای نتیجهٔ امروز نشان داده نمی‌شوند.
            </p>
          )}
          <p className="mt-2 text-[0.65rem] leading-5 text-[#545A56]">
            {focusCount > 0
              ? `${formatNumber(focusCount)} قلم ورق/پروفیل در اولویت قرار دارد.`
              : "صفحه‌های ورق و پروفیل در اولویت بررسی هستند."}
          </p>
        </Card>

        <Card
          title="منابع بررسی‌شده"
          description="فقط نشانی‌های عمومی HTTP/HTTPS مجاز هستند (آدرس‌های شبکهٔ داخلی مسدود می‌شوند)."
        >
          <AdminTable head={["نام و نشانی (قابل ویرایش)", "وضعیت", "آخرین اجرا", "تعداد قیمت", "خطا", ""]}>
            {sources.map((source) => (
              <tr key={source.id} className="hover:bg-[#F0F0E9]/50">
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
                      className="w-24 rounded-md border border-[#CFD2C8] px-1.5 py-1 text-[0.65rem] text-[#111412] focus:border-[#24382F] focus:outline-none"
                    />
                    <input
                      name="url"
                      defaultValue={source.url}
                      required
                      dir="ltr"
                      aria-label="نشانی منبع"
                      className="w-56 rounded-md border border-[#CFD2C8] px-1.5 py-1 text-[0.65rem] text-[#111412] focus:border-[#24382F] focus:outline-none"
                    />
                  </PriceBotApiForm>
                </td>
                <td className="px-3.5 py-2.5 text-2xs">
                  <span className={source.isActive ? "font-medium text-emerald-700" : "text-[#545A56]"}>
                    {source.isActive ? "فعال" : "غیرفعال"}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                  {source.lastRunAt ? formatJalali(source.lastRunAt, true) : "—"}
                </td>
                <td className="px-3.5 py-2.5 text-2xs text-[#111412] tabular-nums">
                  {formatNumber(source.lastCount)}
                  {source.basis ? (
                    <span className="ms-1 text-[0.62rem] text-[#545A56]">
                      ({BASIS_LABEL[source.basis] ?? "نامشخص"})
                    </span>
                  ) : null}
                </td>
                <td className="px-3.5 py-2.5 text-2xs text-red-700">
                  {source.lastError ? <span title={source.lastError}>{source.lastError.slice(0, 60)}</span> : "—"}
                </td>
                <td className="px-3.5 py-2.5">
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
                <td colSpan={6} className="px-3.5 py-4 text-2xs text-[#545A56]">
                  هنوز منبعی ثبت نشده است؛ از فرم پایین اضافه کنید یا «بررسی منابع الان» را بزنید.
                </td>
              </tr>
            ) : null}
          </AdminTable>

          <PriceBotApiForm
            action="save_source"
            submitLabel="افزودن منبع"
            submitVariant="accent"
            submitSize="md"
            className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#E7E8E1] pt-3"
          >
            <label className="text-[0.65rem] text-[#545A56]">
              نام منبع جدید
              <input
                name="name"
                required
                placeholder="مثلاً آهن آسا"
                className="mt-1 block w-40 rounded-md border border-[#CFD2C8] px-2 py-1.5 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
              />
            </label>
            <label className="text-[0.65rem] text-[#545A56]">
              نشانی صفحهٔ قیمت
              <input
                name="url"
                required
                dir="ltr"
                placeholder="https://example.com/prices"
                className="mt-1 block w-72 rounded-md border border-[#CFD2C8] px-2 py-1.5 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
              />
            </label>
          </PriceBotApiForm>
        </Card>

        <Card
          title="قیمت‌های پیشنهادی در انتظار تأیید"
          description={`ردیف‌های بدون تطبیق را می‌توانید دستی به محصول یا تنوع مشخص وصل کنید.${pendingTotal > pending.length ? ` (${formatNumber(pending.length)} ردیف نخست از ${formatNumber(pendingTotal)} ردیف در صف)` : ""}`}
        >
          {pending.length ? (
            <AdminTable head={["منبع", "ردیف منبع", "تاریخ اعلام / دریافت", "مبلغ پیشنهادی", "مبنا", "محصول / تنوع سایت", "امتیاز", ""]}>
              {pending.map((quote) => (
                <tr key={quote.id} className="hover:bg-[#F0F0E9]/50">
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56]">
                    {sourceNameById.get(quote.sourceId) ?? "—"}
                  </td>
                  <td className="max-w-[20rem] px-3.5 py-2.5 text-2xs text-[#343B36]">
                    <span className="block truncate" title={quote.rawLabel}>
                      {quote.rawLabel}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs tabular-nums">
                    <div>اعلام: {quote.declaredAt ? formatJalali(quote.declaredAt, !quote.declaredDateOnly) : "نامشخص"}</div>
                    <div className="text-[#545A56]">دریافت: {formatJalali(quote.fetchedAt, true)}</div>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-xs font-semibold text-[#111412] tabular-nums">
                    {formatNumber(Number(quote.amount))}{" "}
                    <span className="text-[0.65rem] font-normal text-[#545A56]">{quote.unit}</span>
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs">
                    {quote.basis ? (
                      <span className="text-[#343B36]">{BASIS_LABEL[quote.basis] ?? "نامشخص"}</span>
                    ) : (
                      <span className="text-amber-700" title="مبنای قیمت منبع روشن نیست؛ منتشر نمی‌شود">
                        نامشخص
                      </span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-2xs">
                    {quote.productId ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <a
                          href={`/admin/products/${quote.productId}`}
                          className="font-medium text-[#24382F] hover:underline"
                          title="ویرایش محصول در پنل"
                        >
                          {productNameById.get(quote.productId) ?? "محصول"}
                          {quote.variantId && variantMap.get(quote.variantId)
                            ? ` (${variantMap.get(quote.variantId)?.displayTitle})`
                            : ""}
                        </a>
                        {quote.matchScore < MIN_MATCH_SCORE ? (
                          <PriceBotApiForm
                            action="confirm_quote"
                            submitLabel="تأیید تطبیق"
                            submitVariant="outline"
                            submitSize="sm"
                          >
                            <input type="hidden" name="id" value={quote.id} />
                          </PriceBotApiForm>
                        ) : null}
                      </div>
                    ) : (
                      <PriceBotApiForm
                        action="link_quote"
                        submitLabel="اتصال"
                        submitVariant="outline"
                        submitSize="sm"
                        className="flex items-center gap-1.5"
                      >
                        <input type="hidden" name="id" value={quote.id} />
                        <select
                          name="productId"
                          defaultValue=""
                          required
                          aria-label="انتخاب محصول یا تنوع برای اتصال"
                          className="max-w-[13rem] rounded-md border border-[#CFD2C8] bg-white px-1.5 py-1 text-[0.65rem] text-[#111412] focus:border-[#24382F] focus:outline-none"
                        >
                          <option value="" disabled>
                            اتصال به محصول/تنوع…
                          </option>
                          {products.map((product) => (
                            <optgroup key={product.id} label={product.name}>
                              <option value={product.id}>{product.name} (کلی)</option>
                              {product.variants.map((v) => (
                                <option key={v.id} value={`${product.id}::${v.id}`}>
                                  {v.displayTitle} ({v.sku})
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </PriceBotApiForm>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-2xs tabular-nums">
                    {quote.matchScore >= MANUAL_MATCH_SCORE ? (
                      <span className="text-emerald-700" title="انتخاب دستی مدیر">
                        دستی
                      </span>
                    ) : quote.matchScore >= MIN_MATCH_SCORE ? (
                      <span className="text-emerald-700">{quote.matchScore}</span>
                    ) : quote.matchScore > 0 ? (
                      <span className="text-amber-700" title="هم‌نوعی بدون تطبیق سایز">
                        ضعیف
                      </span>
                    ) : (
                      <span className="text-[#545A56]">—</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <PriceBotApiForm
                      action="ignore_quote"
                      submitLabel="نادیده بگیر"
                      submitVariant="outline"
                      submitSize="sm"
                    >
                      <input type="hidden" name="id" value={quote.id} />
                    </PriceBotApiForm>
                  </td>
                </tr>
              ))}
            </AdminTable>
          ) : (
            <p className="text-2xs text-[#545A56]">
              پیشنهادی در انتظار نیست. دکمهٔ «بررسی منابع الان» را بزنید تا ربات منابع را بخواند.
            </p>
          )}
        </Card>

        <Card title="آخرین قیمت‌های منتشرشده با ربات">
          {recent.length ? (
            <AdminTable head={["محصول / تنوع", "مبلغ", "منبع", "زمان انتشار"]}>
              {recent.map((quote) => (
                <tr key={quote.id} className="hover:bg-[#F0F0E9]/50">
                  <td className="px-3.5 py-2.5 text-2xs font-medium text-[#111412]">
                    {quote.productId ? (productNameById.get(quote.productId) ?? "—") : "—"}
                    {quote.variantId && variantMap.get(quote.variantId)
                      ? ` — ${variantMap.get(quote.variantId)?.displayTitle}`
                      : ""}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-xs font-semibold text-[#111412] tabular-nums">
                    {formatNumber(Number(quote.amount))} {quote.unit}
                  </td>
                  <td className="px-3.5 py-2.5 text-2xs text-[#545A56]">
                    {sourceNameById.get(quote.sourceId) ?? "—"}
                  </td>
                  <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                    {quote.appliedAt ? formatJalali(quote.appliedAt, true) : "—"}
                  </td>
                </tr>
              ))}
            </AdminTable>
          ) : (
            <p className="text-2xs text-[#545A56]">هنوز قیمتی با ربات منتشر نشده است.</p>
          )}
        </Card>
      </div>
    </>
  );
}
