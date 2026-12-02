import Link from "next/link";
import { RotateCcw, Search } from "lucide-react";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState, StatCard } from "@/components/admin/form";
import { CopyTextButton } from "@/components/admin/ui";
import { formatJalali, formatNumber } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function CustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await requirePermission("customers.view");
  const params = await searchParams;
  const term = (params.q ?? "").trim().slice(0, 80);

  const customers = await prisma.customer.findMany({
    where: term
      ? {
          OR: [
            { name: { contains: term, mode: "insensitive" } },
            { phone: { contains: term } },
            { company: { contains: term, mode: "insensitive" } },
          ],
        }
      : {},
    orderBy: { lastInquiryAt: "desc" },
    take: 100,
  });

  const totalInquiries = customers.reduce((sum, customer) => sum + customer.inquiryCount, 0);
  const repeat = customers.filter((customer) => customer.inquiryCount > 1).length;

  return (
    <>
      <AdminPageHeader
        title="مشتریان"
        description="پروندهٔ مشتریان بر اساس شمارهٔ تماس ساخته می‌شود. اطلاعات تماس فقط در پنل قابل مشاهده است."
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <StatCard label="مشتریان" value={formatNumber(customers.length)} icon="users" />
        <StatCard label="کل درخواست‌ها" value={formatNumber(totalInquiries)} icon="inbox" />
        <StatCard label="مشتریان با بیش از یک درخواست" value={formatNumber(repeat)} tone="green" icon="activity" />
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-[#CFD2C8] bg-white p-3">
        <div className="relative min-w-[16rem] flex-1">
          <Search className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#858B87]" aria-hidden="true" />
          <input
            name="q"
            defaultValue={term}
            placeholder="جست‌وجو: نام، تلفن یا شرکت..."
            className="w-full rounded-lg border border-[#CFD2C8] bg-[#F0F0E9]/40 py-2 pe-3 ps-9 text-xs text-[#111412] focus:border-[#24382F] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-lg bg-[#24382F] px-4 py-2 text-xs font-medium text-[#F0F0E9] transition-colors hover:bg-[#111412]"
        >
          جست‌وجو
        </button>
        {term ? (
          <Link
            href="/admin/customers"
            className="inline-flex items-center gap-1 rounded-lg border border-[#CFD2C8] px-3 py-2 text-2xs text-[#545A56] hover:border-[#24382F] hover:text-[#111412]"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>پاک کردن</span>
          </Link>
        ) : null}
      </form>

      {customers.length ? (
        <AdminTable head={["نام", "تلفن", "شرکت", "شهر", "تعداد درخواست", "آخرین درخواست", ""]}>
          {customers.map((customer) => (
            <tr key={customer.id} className="hover:bg-[#F0F0E9]/50">
              <td className="px-3.5 py-2.5 font-medium text-[#111412]">{customer.name}</td>
              <td className="px-3.5 py-2.5">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-2xs text-[#111412] tabular-nums" dir="ltr">
                    {customer.phone}
                  </span>
                  <CopyTextButton value={customer.phone} label="کپی" />
                </div>
              </td>
              <td className="px-3.5 py-2.5 text-[#545A56]">{customer.company ?? "—"}</td>
              <td className="px-3.5 py-2.5 text-[#545A56]">{customer.city ?? "—"}</td>
              <td className="px-3.5 py-2.5 font-medium text-[#111412] tabular-nums">
                {formatNumber(customer.inquiryCount)}
              </td>
              <td className="px-3.5 py-2.5 text-2xs text-[#545A56] tabular-nums">
                {customer.lastInquiryAt ? formatJalali(customer.lastInquiryAt, true) : "—"}
              </td>
              <td className="px-3.5 py-2.5">
                <Link
                  href={`/admin/inquiries?q=${encodeURIComponent(customer.phone)}`}
                  className="inline-flex rounded-md border border-[#CFD2C8] bg-white px-2.5 py-1 text-2xs font-medium text-[#24382F] hover:border-[#24382F]"
                >
                  درخواست‌ها
                </Link>
              </td>
            </tr>
          ))}
        </AdminTable>
      ) : (
        <EmptyState title="مشتری‌ای یافت نشد" body="با ثبت اولین استعلام، پروندهٔ مشتری به‌صورت خودکار ساخته می‌شود." />
      )}
    </>
  );
}
