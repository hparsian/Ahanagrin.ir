import { Bot, CircleAlert, CircleCheck, Play, Upload } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, Card } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { latestRunAt, MANUAL_MATCH_SCORE, MIN_MATCH_SCORE } from "@/lib/price-bot";
import { CONSENSUS_BLOCK_LABEL, consensusFor, isFocusProduct, type ConsensusQuote } from "@/lib/price-consensus";
import {
  confirmQuoteAction,
  deletePriceSourceAction,
  ignoreQuoteAction,
  linkQuoteAction,
  publishAllQuotesAction,
  publishProductPriceAction,
  runPriceBotAction,
  savePriceSourceAction,
  togglePriceSourceAction,
} from "@/app/actions/price-bot";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

/** برچسب کوتاه مبنای قیمت منبع */
const BASIS_LABEL: Record<string, string> = { KILO: "کیلوگرم", UNIT: "شاخه/واحد" };

export default async function AdminPriceBotPage({
  searchParams,
}: {
  searchParams: Promise<{ success?: string; error?: string }>;
}) {
  await requirePermission("prices.manage");
  const flash = await searchParams;

  const [sources, pending, recent, settings, products] = await Promise.all([
    prisma.priceSource.findMany({ orderBy: { createdAt: "asc" } }),
    prisma.priceQuote.findMany({
      where: { status: "PENDING" },
      orderBy: [{ matchScore: "desc" }, { fetchedAt: "desc" }],
      take: 400,
      include: { source: { select: { name: true, url: true } } },
    }),
    prisma.priceQuote.findMany({ where: { status: "APPLIED" }, orderBy: { appliedAt: "desc" }, take: 10 }),
    prisma.siteSetting
      .findUnique({ where: { id: "singleton" }, select: { pricesEnabled: true, priceStaleHours: true } })
      .catch(() => null),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
      take: 300,
      select: { id: true, name: true, unitOfSale: true },
    }),
  ]);

  const sourceNameById = new Map(sources.map((source) => [source.id, source.name]));
  const productNameById = new Map(products.map((product) => [product.id, product.name]));

  const matched = pending.filter((quote) => quote.productId && quote.matchScore >= MIN_MATCH_SCORE);
  const unmatched = pending.length - matched.length;
  const lastRunAt = latestRunAt(sources);

  // میانگین قیمت هر محصول از مراجع مختلف؛ ورق و پروفیل اول فهرست می‌آیند
  const productInfoById = new Map(products.map((product) => [product.id, product]));
  const quoteGroups = new Map<string, typeof pending>();
  for (const quote of matched) {
    const productId = quote.productId as string;
    const list = quoteGroups.get(productId) ?? [];
    list.push(quote);
    quoteGroups.set(productId, list);
  }
  const consensusRows = [...quoteGroups.entries()]
    .map(([productId, group]) => {
      const product = productInfoById.get(productId);
      const decision = consensusFor(
        group.map<ConsensusQuote>((quote) => ({
          id: quote.id,
          sourceName: quote.source.name,
          sourceUrl: quote.source.url,
          amount: Number(quote.amount),
          matchScore: quote.matchScore,
          basis: quote.basis,
        })),
        product?.unitOfSale?.trim() || "شاخه",
      );
      return { productId, name: product?.name ?? "محصول", decision };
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
        description="ربات منابع معتبر را می‌خواند و قیمت‌ها را فقط به‌صورت «پیشنهاد» ثبت می‌کند. هیچ تغییری روی سایت زنده اعمال نمی‌شود تا خودتان دکمهٔ انتشار را بزنید."
      />
      <Flash success={flash.success} error={flash.error} />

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
                قیمت روز سایت {settings?.pricesEnabled ? "فعال است" : "غیرفعال است"}; اعتبار هر قیمت{" "}
                {formatNumber(settings?.priceStaleHours ?? 24)} ساعت.
              </span>
            </p>
            <form action={runPriceBotAction}>
              <SubmitButton variant="outline" size="sm">
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                بررسی منابع الان
              </SubmitButton>
            </form>
          </div>
        </Card>

        <Card title="انتشار روی سایت">
          <div className="space-y-3">
            <p className="text-2xs leading-6 text-[#343B36]">
              <strong className="tabular-nums">{formatNumber(matched.length)}</strong> قیمت آمادهٔ انتشار
              {unmatched > 0 ? (
                <span className="text-[#545A56]">
                  {" "}
                  · {formatNumber(unmatched)} پیشنهاد بدون تطبیق (منتشر نمی‌شوند)
                </span>
              ) : null}
            </p>
            <form action={publishAllQuotesAction}>
              <SubmitButton
                confirm={`${matched.length} قیمت روی سایت منتشر شود؟ قیمت‌های فعلی همین محصولات جایگزین می‌شوند.`}
              >
                <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                انتشار همهٔ قیمت‌ها
              </SubmitButton>
            </form>
            <p className="text-[0.65rem] leading-5 text-[#545A56]">
              با این دکمه «قیمت روز» سایت هم فعال می‌شود و برای هر قیمت سابقه در تاریخچه ثبت می‌شود.
            </p>
          </div>
        </Card>

        <Card title="اجرای روزانه">
          <p className="text-2xs leading-6 text-[#343B36]">
            گردش‌کار{" "}
            <code className="rounded bg-[#F0F0E9] px-1 py-0.5 text-[0.65rem]">Daily price bot</code> در گیت‌هاب هر
            روز ساعت ۶ صبح منابع را بررسی می‌کند. برای فعال شدن، مقدار{" "}
            <code className="rounded bg-[#F0F0E9] px-1 py-0.5 text-[0.65rem]">PRICE_BOT_SECRET</code> را در Settings
            → Secrets مخزن و همین مقدار را در فایل{" "}
            <code className="rounded bg-[#F0F0E9] px-1 py-0.5 text-[0.65rem]">.env</code> سرور بگذارید.
          </p>
        </Card>
      </div>

      <div className="space-y-4">
        <Card
          title="میانگین قیمت چند مرجع (اولویت: ورق و پروفیل)"
          description="قیمت هر محصول از چند سایت معتبر خوانده می‌شود. مبلغ پرت کنار می‌رود و میانگین مراجع هم‌خوان منتشر می‌شود. مبلغ اشتباه را می‌توانید همین‌جا اصلاح کنید."
        >
          {consensusRows.length ? (
            <AdminTable head={["محصول", "قیمت مراجع", "نتیجه", "انتشار"]}>
              {consensusRows.map((row) => (
                <tr key={row.productId} className="hover:bg-[#F0F0E9]/50">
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
                          <li key={item.sourceName}>
                            {item.sourceName}: {formatNumber(item.amount)}
                          </li>
                        ))}
                        {row.decision.dropped.map((item) => (
                          <li key={`dropped-${item.sourceName}`} className="text-amber-700 line-through">
                            {item.sourceName}: {formatNumber(item.amount)} (پرت)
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
                          {formatNumber(row.decision.amount)} تومان
                        </span>
                        <span className="block text-[0.62rem] text-[#545A56] tabular-nums">
                          {row.decision.manual
                            ? "انتخاب دستی شما"
                            : `${formatNumber(row.decision.used.length)} منبع · بازه ${formatNumber(row.decision.low)} تا ${formatNumber(row.decision.high)}`}
                        </span>
                      </>
                    ) : (
                      <span className="text-[0.62rem] text-amber-700">منتشر نمی‌شود</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <form action={publishProductPriceAction} className="flex items-end gap-1.5">
                      <input type="hidden" name="productId" value={row.productId} />
                      <label className="text-[0.6rem] text-[#545A56]">
                        مبلغ دلخواه
                        <input
                          name="amount"
                          inputMode="numeric"
                          dir="ltr"
                          placeholder={row.decision.ok ? String(row.decision.amount) : "مثلاً 160000"}
                          className="mt-0.5 block w-24 rounded-md border border-[#CFD2C8] px-1.5 py-1 text-[0.65rem] text-[#111412] tabular-nums focus:border-[#24382F] focus:outline-none"
                        />
                      </label>
                      <SubmitButton variant="outline" size="sm">
                        انتشار
                      </SubmitButton>
                    </form>
                  </td>
                </tr>
              ))}
            </AdminTable>
          ) : (
            <p className="text-2xs text-[#545A56]">
              هنوز قیمتی برای میانگین‌گیری آماده نیست؛ «بررسی منابع الان» را بزنید.
            </p>
          )}
          <p className="mt-2 text-[0.65rem] leading-5 text-[#545A56]">
            {focusCount > 0
              ? `${formatNumber(focusCount)} محصول ورق/پروفیل در اولویت است و پیش از بقیه بررسی می‌شود.`
              : "با اولین بررسی، صفحه‌های ورق و پروفیل اول خوانده می‌شوند."}
          </p>
        </Card>

        <Card
          title="منابع بررسی‌شده"
          description="نام و نشانی هر منبع را همین‌جا ویرایش کنید؛ ربات در اجرای بعدی از همین فهرست می‌خواند."
        >
          <AdminTable head={["نام و نشانی (قابل ویرایش)", "وضعیت", "آخرین اجرا", "تعداد قیمت", "خطا", ""]}>
            {sources.map((source) => (
              <tr key={source.id} className="hover:bg-[#F0F0E9]/50">
                <td className="px-3.5 py-2.5">
                  <form action={savePriceSourceAction} className="flex flex-wrap items-center gap-1.5">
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
                    <SubmitButton variant="outline" size="sm">
                      ذخیره
                    </SubmitButton>
                  </form>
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
                    <form action={togglePriceSourceAction}>
                      <input type="hidden" name="id" value={source.id} />
                      <SubmitButton variant="outline" size="sm">
                        {source.isActive ? "غیرفعال" : "فعال"}
                      </SubmitButton>
                    </form>
                    <form action={deletePriceSourceAction}>
                      <input type="hidden" name="id" value={source.id} />
                      <SubmitButton variant="outline" size="sm" confirm={`منبع «${source.name}» حذف شود؟`}>
                        حذف
                      </SubmitButton>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
            {!sources.length ? (
              <tr>
                <td colSpan={6} className="px-3.5 py-4 text-2xs text-[#545A56]">
                  هنوز منبعی ثبت نشده است؛ از فرم پایین اضافه کنید یا «بررسی منابع الان» را بزنید تا منابع پیش‌فرض ساخته شوند.
                </td>
              </tr>
            ) : null}
          </AdminTable>

          <form action={savePriceSourceAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-[#E7E8E1] pt-3">
            <label className="text-[0.65rem] text-[#545A56]">
              نام منبع جدید
              <input
                name="name"
                required
                placeholder="مثلاً آهن پرتو"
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
            <SubmitButton variant="accent" size="md">
              افزودن منبع
            </SubmitButton>
          </form>
        </Card>

        <Card
          title="قیمت‌های پیشنهادی در انتظار تأیید"
          description="ردیف‌های بدون تطبیق را می‌توانید دستی به یک محصول وصل کنید؛ سپس با دکمهٔ انتشار روی سایت می‌روند."
        >
          {pending.length ? (
            <AdminTable head={["منبع", "ردیف منبع", "مبلغ پیشنهادی", "مبنا", "محصول سایت", "امتیاز", ""]}>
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
                        </a>
                        {quote.matchScore < MIN_MATCH_SCORE ? (
                          <form action={confirmQuoteAction}>
                            <input type="hidden" name="id" value={quote.id} />
                            <SubmitButton variant="outline" size="sm">
                              تأیید تطبیق
                            </SubmitButton>
                          </form>
                        ) : null}
                      </div>
                    ) : (
                      <form action={linkQuoteAction} className="flex items-center gap-1.5">
                        <input type="hidden" name="id" value={quote.id} />
                        <select
                          name="productId"
                          defaultValue=""
                          required
                          aria-label="انتخاب محصول برای اتصال"
                          className="max-w-[12rem] rounded-md border border-[#CFD2C8] bg-white px-1.5 py-1 text-[0.65rem] text-[#111412] focus:border-[#24382F] focus:outline-none"
                        >
                          <option value="" disabled>
                            اتصال به محصول…
                          </option>
                          {products.map((product) => (
                            <option key={product.id} value={product.id}>
                              {product.name}
                            </option>
                          ))}
                        </select>
                        <SubmitButton variant="outline" size="sm">
                          اتصال
                        </SubmitButton>
                      </form>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5 text-2xs tabular-nums">
                    {quote.matchScore >= MANUAL_MATCH_SCORE ? (
                      <span className="text-emerald-700" title="انتخاب دستی مدیر؛ فقط همین پیشنهاد منتشر می‌شود">
                        دستی
                      </span>
                    ) : quote.matchScore >= MIN_MATCH_SCORE ? (
                      <span className="text-emerald-700">{quote.matchScore}</span>
                    ) : quote.matchScore > 0 ? (
                      <span className="text-amber-700" title="هم‌نوعی بدون تطبیق سایز؛ نیاز به تأیید دستی">
                        ضعیف
                      </span>
                    ) : (
                      <span className="text-[#545A56]">—</span>
                    )}
                  </td>
                  <td className="px-3.5 py-2.5">
                    <form action={ignoreQuoteAction}>
                      <input type="hidden" name="id" value={quote.id} />
                      <SubmitButton variant="outline" size="sm">
                        نادیده بگیر
                      </SubmitButton>
                    </form>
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
            <AdminTable head={["محصول", "مبلغ", "منبع", "زمان انتشار"]}>
              {recent.map((quote) => (
                <tr key={quote.id} className="hover:bg-[#F0F0E9]/50">
                  <td className="px-3.5 py-2.5 text-2xs font-medium text-[#111412]">
                    {quote.productId ? (productNameById.get(quote.productId) ?? "—") : "—"}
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
