import Link from "next/link";
import type { InquiryStatus, InquiryType, Prisma } from "@prisma/client";
import { Download, RotateCcw, Search } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import { INQUIRY_STATUS_LABEL, INQUIRY_TYPE_LABEL } from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

const STATUS_DOT_COLOR: Record<InquiryStatus, string> = {
  NEW: "text-[#24382F] font-semibold",
  IN_PROGRESS: "text-[#3A5A3E] font-medium",
  WAITING_CUSTOMER: "text-amber-700 font-medium",
  QUOTED: "text-emerald-700 font-medium",
  CLOSED: "text-[#545A56]",
  CANCELLED: "text-[#858B87]",
  SPAM: "text-red-700 font-medium",
};

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; type?: string; q?: string; page?: string; success?: string; error?: string }>;
}) {
  await requirePermission("inquiries.view");
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1) || 1);
  const term = (params.q ?? "").trim().slice(0, 80);

  const where: Prisma.InquiryWhereInput = {
    ...(params.status && params.status in INQUIRY_STATUS_LABEL ? { status: params.status as InquiryStatus } : {}),
    ...(params.type && params.type in INQUIRY_TYPE_LABEL ? { type: params.type as InquiryType } : {}),
    ...(term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { phone: { contains: term } },
            { trackingCode: { contains: term, mode: "insensitive" } },
            { productNameText: { contains: term, mode: "insensitive" } },
            { company: { contains: term, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total, statusCounts] = await Promise.all([
    prisma.inquiry.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        trackingCode: true,
        type: true,
        status: true,
        name: true,
        phone: true,
        company: true,
        city: true,
        productNameText: true,
        quantity: true,
        unit: true,
        createdAt: true,
      },
    }),
    prisma.inquiry.count({ where }),
    prisma.inquiry.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const totalAll = statusCounts.reduce((sum, row) => sum + row._count._all, 0);
  const countFor = (status: InquiryStatus) =>
    statusCounts.find((row) => row.status === status)?._count._all ?? 0;

  const linkFor = (overrides: Record<string, string | undefined>) => {
    const query = new URLSearchParams();
    const merged = { status: params.status, type: params.type, q: params.q, page: params.page, ...overrides };
    for (const [key, value] of Object.entries(merged)) {
      if (value) query.set(key, value);
    }
    return `/admin/inquiries${query.size ? `?${query.toString()}` : ""}`;
  };

  const exportParams = new URLSearchParams();
  if (params.status) exportParams.set("status", params.status);
  if (params.type) exportParams.set("type", params.type);
  if (term) exportParams.set("q", term);

  const hasFilters = Boolean(params.status || params.type || term);

  return (
    <>
      <AdminPageHeader
        title="استعلام‌ها و درخواست‌ها"
        description="همهٔ درخواست‌های ثبت‌شده از سایت: استعلام قیمت، پیش‌فاکتور، پیگیری سفارش و پیام تماس."
        meta={`تعداد کل: ${formatNumber(totalAll)} مورد · نمایش‌داده‌شده در این فیلتر: ${formatNumber(total)} مورد`}
        action={
          <a
            href={`/admin/inquiries/export${exportParams.size ? `?${exportParams.toString()}` : ""}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#CFD2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111412] transition-colors hover:border-[#24382F]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>خروجی CSV</span>
          </a>
        }
      />
      <Flash success={params.success} error={params.error} />

      <div className="mb-4 flex flex-wrap gap-1.5" role="navigation" aria-label="فیلتر وضعیت استعلام">
        <Link
          href={linkFor({ status: undefined, page: undefined })}
          className={`rounded-lg border px-3 py-1.5 text-2xs font-medium transition-colors tabular-nums ${
            !params.status
              ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
              : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F] hover:text-[#111412]"
          }`}
        >
          همه ({formatNumber(totalAll)})
        </Link>
        {(Object.keys(INQUIRY_STATUS_LABEL) as InquiryStatus[]).map((status) => (
          <Link
            key={status}
            href={linkFor({ status, page: undefined })}
            className={`rounded-lg border px-3 py-1.5 text-2xs font-medium transition-colors tabular-nums ${
              params.status === status
                ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F] hover:text-[#111412]"
            }`}
          >
            {INQUIRY_STATUS_LABEL[status]} ({formatNumber(countFor(status))})
          </Link>
        ))}
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#CFD2C8] bg-white p-3">
        {params.status ? <input type="hidden" name="status" value={params.status} /> : null}
        <div className="relative min-w-[16rem] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B87]" aria-hidden="true" />
          <input
            name="q"
            defaultValue={term}
            placeholder="جست‌وجو: نام، تلفن، کد پیگیری، شرکت یا محصول..."
            className="w-full rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/40 py-2 pe-3 ps-9 text-xs text-[#111412] focus:border-[#24382F] focus:bg-white focus:outline-none"
          />
        </div>
        <select
          name="type"
          defaultValue={params.type ?? ""}
          className="rounded-lg border border-[#CFD2C8] bg-white px-3 py-2 text-xs text-[#111412] focus:border-[#24382F] focus:outline-none"
        >
          <option value="">همهٔ انواع درخواست</option>
          {(Object.keys(INQUIRY_TYPE_LABEL) as InquiryType[]).map((type) => (
            <option key={type} value={type}>
              {INQUIRY_TYPE_LABEL[type]}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-[#24382F] px-4 py-2 text-xs font-medium text-[#F0F0E9] transition-colors hover:bg-[#111412]"
        >
          اعمال فیلتر
        </button>
        {hasFilters ? (
          <Link
            href="/admin/inquiries"
            className="inline-flex items-center gap-1 rounded-lg border border-[#CFD2C8] px-3 py-2 text-2xs text-[#545A56] hover:border-[#24382F] hover:text-[#111412]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>پاک کردن</span>
          </Link>
        ) : null}
      </form>

      {items.length ? (
        <>
          <AdminTable head={["کد پیگیری", "نوع", "نام / تلفن", "شرکت", "محصول", "مقدار", "شهر", "وضعیت", "تاریخ", ""]}>
            {items.map((inquiry) => (
              <tr key={inquiry.id} className="hover:bg-[#F0F0E9]/50">
                <td className="px-3.5 py-2.5 font-mono text-2xs" dir="ltr">
                  <Link href={`/admin/inquiries/${inquiry.id}`} className="font-semibold text-[#24382F] hover:underline">
                    {inquiry.trackingCode}
                  </Link>
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-[#545A56]">{INQUIRY_TYPE_LABEL[inquiry.type]}</td>
                <td className="px-3.5 py-2.5">
                  <span className="block font-medium text-[#111412]">{inquiry.name}</span>
                  <span className="font-mono text-2xs text-[#545A56] tabular-nums" dir="ltr">
                    {inquiry.phone}
                  </span>
                </td>
                <td className="px-3.5 py-2.5 text-[#545A56]">{inquiry.company ?? "—"}</td>
                <td className="max-w-[12rem] truncate px-3.5 py-2.5 text-[#545A56]">{inquiry.productNameText ?? "—"}</td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-[#545A56] tabular-nums">
                  {inquiry.quantity ? `${formatNumber(inquiry.quantity)} ${inquiry.unit ?? ""}` : "—"}
                </td>
                <td className="px-3.5 py-2.5 text-[#545A56]">{inquiry.city ?? "—"}</td>
                <td className={`whitespace-nowrap px-3.5 py-2.5 text-2xs ${STATUS_DOT_COLOR[inquiry.status]}`}>
                  {INQUIRY_STATUS_LABEL[inquiry.status]}
                </td>
                <td className="whitespace-nowrap px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                  {formatJalali(inquiry.createdAt)}
                </td>
                <td className="px-3.5 py-2.5">
                  <Link
                    href={`/admin/inquiries/${inquiry.id}`}
                    className="inline-flex rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] transition-colors hover:border-[#24382F]"
                  >
                    بررسی
                  </Link>
                </td>
              </tr>
            ))}
          </AdminTable>

          {totalPages > 1 ? (
            <nav aria-label="صفحه‌بندی" className="mt-4 flex flex-wrap justify-center gap-1.5">
              {Array.from({ length: totalPages }).map((_, index) => {
                const pageNumber = index + 1;
                return (
                  <Link
                    key={pageNumber}
                    href={linkFor({ page: String(pageNumber) })}
                    aria-current={pageNumber === page ? "page" : undefined}
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-2xs tabular-nums ${
                      pageNumber === page
                        ? "border-[#24382F] bg-[#24382F] text-[#F0F0E9]"
                        : "border-[#CFD2C8] bg-white text-[#545A56] hover:border-[#24382F]"
                    }`}
                  >
                    {formatNumber(pageNumber)}
                  </Link>
                );
              })}
            </nav>
          ) : null}
        </>
      ) : (
        <EmptyState
          title="درخواستی با این فیلتر وجود ندارد"
          body="فیلترها را تغییر دهید یا عبارت جست‌وجو را کوتاه‌تر کنید."
          action={
            hasFilters ? (
              <Link
                href="/admin/inquiries"
                className="rounded-lg border border-[#CFD2C8] bg-white px-3.5 py-2 text-xs font-medium text-[#111412] hover:border-[#24382F]"
              >
                نمایش همهٔ درخواست‌ها
              </Link>
            ) : undefined
          }
        />
      )}
    </>
  );
}
