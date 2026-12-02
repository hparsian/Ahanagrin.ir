import Link from "next/link";
import { AlertTriangle, CheckCircle2, Plus, RotateCcw, Search, XCircle } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState, StatCard } from "@/components/admin/form";
import { Flash, SubmitButton } from "@/components/admin/ui";
import { toggleProductAction } from "@/app/actions/admin";
import { AVAILABILITY_LABEL, PRICE_MODE_LABEL } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";
import { evaluateProductPublishReadiness } from "@/lib/quality";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; state?: string; success?: string; error?: string }>;
}) {
  await requirePermission("products.manage");
  const params = await searchParams;
  const term = (params.q ?? "").trim().slice(0, 80);
  const categoryFilter = (params.category ?? "").trim();
  const stateFilter = (params.state ?? "").trim();

  const [categories, products] = await Promise.all([
    prisma.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
    prisma.product.findMany({
      where: {
        ...(categoryFilter ? { categoryId: categoryFilter } : {}),
        ...(stateFilter === "active" ? { isActive: true } : {}),
        ...(stateFilter === "inactive" ? { isActive: false } : {}),
        ...(term
          ? {
              OR: [
                { name: { contains: term, mode: "insensitive" } },
                { slug: { contains: term, mode: "insensitive" } },
                { brand: { contains: term, mode: "insensitive" } },
              ],
            }
          : {}),
      },
      orderBy: [{ isActive: "desc" }, { updatedAt: "desc" }],
      take: 250,
      select: {
        id: true,
        name: true,
        slug: true,
        categoryId: true,
        description: true,
        dimensions: true,
        thicknessMm: true,
        lengthMm: true,
        standard: true,
        unitWeightKg: true,
        specs: true,
        isActive: true,
        featured: true,
        availability: true,
        priceMode: true,
        pricePublished: true,
        priceAmount: true,
        priceSource: true,
        priceUpdatedAt: true,
        updatedAt: true,
        category: { select: { name: true } },
        _count: { select: { images: true, variants: { where: { isActive: true } } } },
      },
    }),
  ]);

  const enriched = products.map((product) => {
    const variantsCount = product._count?.variants ?? 0;
    const readiness = evaluateProductPublishReadiness({
      name: product.name,
      slug: product.slug,
      categoryId: product.categoryId,
      description: product.description,
      isActive: product.isActive,
      dimensions: product.dimensions,
      thicknessMm: product.thicknessMm?.toString(),
      lengthMm: product.lengthMm?.toString(),
      standard: product.standard,
      unitWeightKg: product.unitWeightKg?.toString(),
      specs: (product.specs ?? {}) as Record<string, string>,
      variantsCount,
      priceMode: product.priceMode,
      pricePublished: product.pricePublished,
      priceAmount: product.priceAmount?.toString(),
      priceSource: product.priceSource,
    });
    return { product, variantsCount, readiness };
  });

  const visibleRows =
    stateFilter === "incomplete"
      ? enriched.filter((row) => !row.readiness.ready || row.readiness.warnings.length > 0)
      : enriched;

  const activeCount = enriched.filter((r) => r.product.isActive).length;
  const readyCount = enriched.filter((r) => r.readiness.ready && r.readiness.warnings.length === 0).length;
  const issueCount = enriched.filter((r) => !r.readiness.ready).length;
  const pricedCount = enriched.filter((r) => r.product.pricePublished && r.product.priceAmount).length;

  const hasFilters = Boolean(term || categoryFilter || stateFilter);

  const linkForState = (nextState?: string) => {
    const q = new URLSearchParams();
    if (term) q.set("q", term);
    if (categoryFilter) q.set("category", categoryFilter);
    if (nextState) q.set("state", nextState);
    return `/admin/products${q.size ? `?${q.toString()}` : ""}`;
  };

  return (
    <>
      <AdminPageHeader
        title="محصولات"
        description={`${formatNumber(products.length)} محصول مطابق فیلتر فعلی. کنترل کیفیت پیش از فعال‌سازی به‌طور خودکار بررسی می‌شود.`}
        action={
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#24382F] px-3.5 py-2 text-xs font-semibold text-[#F0F0E9] transition-colors hover:bg-[#111412]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>محصول جدید</span>
          </Link>
        }
      />
      <Flash success={params.success} error={params.error} />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="محصولات فعال" value={formatNumber(activeCount)} icon="box" />
        <StatCard label="کامل و استاندارد" value={formatNumber(readyCount)} tone="green" icon="layers" />
        <StatCard label="نیازمند تکمیل" value={formatNumber(issueCount)} tone={issueCount > 0 ? "amber" : "default"} icon="activity" />
        <StatCard label="دارای قیمت روز" value={formatNumber(pricedCount)} icon="tag" />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        {[
          { key: "", label: `همه (${formatNumber(enriched.length)})` },
          { key: "active", label: "فقط فعال" },
          { key: "inactive", label: "فقط غیرفعال" },
          { key: "incomplete", label: "نیازمند تکمیل / هشدار" },
        ].map((tab) => {
          const active = stateFilter === tab.key;
          return (
            <Link
              key={tab.key || "all"}
              href={linkForState(tab.key || undefined)}
              className={`rounded-lg border px-3 py-1.5 text-2xs font-medium transition-colors tabular-nums ${
                active
                  ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                  : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F] hover:text-[#111412]"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#CFD2C8] bg-white p-3">
        {stateFilter ? <input type="hidden" name="state" value={stateFilter} /> : null}
        <div className="relative min-w-[16rem] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B87]" aria-hidden="true" />
          <input
            name="q"
            defaultValue={term}
            placeholder="جست‌وجو در نام، نامک یا برند..."
            className="w-full rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/40 py-2 pe-3 ps-9 text-xs text-[#111412] focus:border-[#24382F] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          name="category"
          defaultValue={categoryFilter}
          className="rounded-lg border border-[#CFD2C8] bg-white px-3 py-2 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
        >
          <option value="">همهٔ گروه‌ها</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-[#24382F] px-4 py-2 text-xs font-medium text-[#F0F0E9] transition-colors hover:bg-[#111412]"
        >
          جست‌وجو
        </button>
        {hasFilters ? (
          <Link
            href="/admin/products"
            className="inline-flex items-center gap-1 rounded-lg border border-[#CFD2C8] px-3 py-2 text-2xs text-[#545A56] hover:border-[#24382F] hover:text-[#111412]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>پاک کردن</span>
          </Link>
        ) : null}
      </form>

      {visibleRows.length ? (
        <AdminTable head={["محصول", "گروه", "تنوع‌ها", "کنترل کیفیت", "موجودی", "قیمت", "تصویر", "آخرین ویرایش", "وضعیت", ""]}>
          {visibleRows.map(({ product, variantsCount, readiness }) => (
            <tr key={product.id} className="hover:bg-[#F0F0E9]/50">
              <td className="px-3.5 py-2.5">
                <Link href={`/admin/products/${product.id}`} className="font-semibold text-[#111412] hover:text-[#24382F] hover:underline">
                  {product.name}
                </Link>
                <span className="mt-0.5 block font-mono text-[0.65rem] text-[#545A56]" dir="ltr">
                  /products/{product.slug}
                </span>
              </td>
              <td className="px-3.5 py-2.5 text-[#545A56]">{product.category.name}</td>
              <td className="px-3.5 py-2.5 text-2xs text-[#111412] tabular-nums">
                {formatNumber(variantsCount)} تنوع
              </td>
              <td className="px-3.5 py-2.5 text-2xs">
                {!readiness.ready ? (
                  <span
                    title={readiness.errors.join(" | ")}
                    className="inline-flex items-center gap-1 font-medium text-red-700"
                  >
                    <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>ناقص ({formatNumber(readiness.errors.length)})</span>
                  </span>
                ) : readiness.warnings.length ? (
                  <span
                    title={readiness.warnings.join(" | ")}
                    className="inline-flex items-center gap-1 font-medium text-amber-700"
                  >
                    <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>هشدار ({formatNumber(readiness.warnings.length)})</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>تکمیل</span>
                  </span>
                )}
              </td>
              <td className="px-3.5 py-2.5 text-2xs text-[#545A56]">{AVAILABILITY_LABEL[product.availability]}</td>
              <td className="px-3.5 py-2.5 text-2xs">
                {product.pricePublished && product.priceAmount ? (
                  <span className="font-semibold text-emerald-700 tabular-nums">
                    {formatNumber(Number(product.priceAmount))}
                    <span className="mt-0.5 block font-normal text-[0.65rem] text-[#545A56]">
                      {product.priceUpdatedAt ? formatJalali(product.priceUpdatedAt) : ""}
                    </span>
                  </span>
                ) : (
                  <span className="text-[#545A56]">{PRICE_MODE_LABEL[product.priceMode]}</span>
                )}
              </td>
              <td className="px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">{formatNumber(product._count.images)}</td>
              <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                {formatJalali(product.updatedAt)}
              </td>
              <td className="px-3.5 py-2.5 text-2xs">
                <span className={product.isActive ? "font-semibold text-emerald-700" : "text-[#858B87]"}>
                  {product.isActive ? "فعال" : "غیرفعال"}
                </span>
              </td>
              <td className="px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                  >
                    ویرایش
                  </Link>
                  <form action={toggleProductAction}>
                    <input type="hidden" name="id" value={product.id} />
                    <SubmitButton variant="outline" size="sm">
                      {product.isActive ? "غیرفعال" : "فعال"}
                    </SubmitButton>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState
          title="محصولی یافت نشد"
          body="محصول جدید اضافه کنید یا فیلترهای جست‌وجو را تغییر دهید."
        />
      )}
    </>
  );
}
