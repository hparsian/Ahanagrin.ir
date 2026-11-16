import Link from "next/link";
import type { InquiryStatus, InquiryType, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState } from "@/components/admin/form";
import { Flash } from "@/components/admin/ui";
import {
  INQUIRY_STATUS_LABEL,
  INQUIRY_STATUS_STYLE,
  INQUIRY_TYPE_LABEL,
} from "@/lib/constants";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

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

  return (
    <>
      <AdminPageHeader
        title="استعلام‌ها و درخواست‌ها"
        description="همهٔ درخواست‌های ثبت‌شده از سایت: استعلام قیمت، پیش‌فاکتور، پیگیری سفارش و پیام تماس."
      />
      <Flash success={params.success} error={params.error} />

      <div className="mb-4 flex flex-wrap gap-1.5">
        <Link
          href={linkFor({ status: undefined, page: undefined })}
          className={`rounded-lg border px-3 py-1.5 text-2xs ${
            !params.status ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 bg-white text-steel-600"
          }`}
        >
          همه ({formatNumber(statusCounts.reduce((sum, row) => sum + row._count._all, 0))})
        </Link>
        {(Object.keys(INQUIRY_STATUS_LABEL) as InquiryStatus[]).map((status) => (
          <Link
            key={status}
            href={linkFor({ status, page: undefined })}
            className={`rounded-lg border px-3 py-1.5 text-2xs ${
              params.status === status ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 bg-white text-steel-600"
            }`}
          >
            {INQUIRY_STATUS_LABEL[status]} ({formatNumber(countFor(status))})
          </Link>
        ))}
      </div>

      <form method="get" className="mb-4 flex flex-wrap gap-2">
        {params.status ? <input type="hidden" name="status" value={params.status} /> : null}
        <input
          name="q"
          defaultValue={term}
          placeholder="جست‌وجو: نام، تلفن، کد پیگیری، محصول"
          className="min-w-[16rem] flex-1 rounded-lg border border-steel-300 bg-white px-3 py-2 text-xs focus:border-ember-500 focus:outline-none"
        />
        <select name="type" defaultValue={params.type ?? ""} className="rounded-lg border border-steel-300 px-3 py-2 text-xs">
          <option value="">همهٔ انواع</option>
          {(Object.keys(INQUIRY_TYPE_LABEL) as InquiryType[]).map((type) => (
            <option key={type} value={type}>
              {INQUIRY_TYPE_LABEL[type]}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-lg bg-ink-900 px-4 py-2 text-xs text-white">
          اعمال فیلتر
        </button>
      </form>

      {items.length ? (
        <>
          <AdminTable head={["کد پیگیری", "نوع", "نام / تلفن", "شرکت", "محصول", "مقدار", "شهر", "وضعیت", "تاریخ", ""]}>
            {items.map((inquiry) => (
              <tr key={inquiry.id} className="hover:bg-steel-50/60">
                <td className="px-3 py-2.5 font-mono text-2xs" dir="ltr">
                  {inquiry.trackingCode}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-steel-600">{INQUIRY_TYPE_LABEL[inquiry.type]}</td>
                <td className="px-3 py-2.5">
                  <span className="block text-ink-900">{inquiry.name}</span>
                  <span className="text-2xs text-steel-500" dir="ltr">
                    {inquiry.phone}
                  </span>
                </td>
                <td className="px-3 py-2.5 text-steel-600">{inquiry.company ?? "—"}</td>
                <td className="max-w-[12rem] truncate px-3 py-2.5 text-steel-600">{inquiry.productNameText ?? "—"}</td>
                <td className="whitespace-nowrap px-3 py-2.5 text-steel-600">
                  {inquiry.quantity ? `${formatNumber(inquiry.quantity)} ${inquiry.unit ?? ""}` : "—"}
                </td>
                <td className="px-3 py-2.5 text-steel-600">{inquiry.city ?? "—"}</td>
                <td className="px-3 py-2.5">
                  <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-2xs ring-1 ring-inset ${INQUIRY_STATUS_STYLE[inquiry.status]}`}>
                    {INQUIRY_STATUS_LABEL[inquiry.status]}
                  </span>
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-2xs text-steel-500">{formatJalali(inquiry.createdAt)}</td>
                <td className="px-3 py-2.5">
                  <Link href={`/admin/inquiries/${inquiry.id}`} className="text-2xs font-medium text-ember-700 hover:underline">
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
                    className={`flex h-8 w-8 items-center justify-center rounded-lg border text-2xs ${
                      pageNumber === page ? "border-ink-900 bg-ink-950 text-white" : "border-steel-300 bg-white text-steel-600"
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
        />
      )}
    </>
  );
}
