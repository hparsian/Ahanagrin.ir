import Link from "next/link";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/lib/auth/session";
import { AdminPageHeader, AdminTable, EmptyState, StatCard } from "@/components/admin/form";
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
        <StatCard label="مشتریان" value={formatNumber(customers.length)} />
        <StatCard label="کل درخواست‌ها" value={formatNumber(totalInquiries)} />
        <StatCard label="مشتریان با بیش از یک درخواست" value={formatNumber(repeat)} tone="green" />
      </div>

      <form method="get" className="mb-4 flex gap-2">
        <input
          name="q"
          defaultValue={term}
          placeholder="جست‌وجو: نام، تلفن یا شرکت"
          className="min-w-[16rem] flex-1 rounded-lg border border-steel-300 px-3 py-2 text-xs focus:border-ember-500 focus:outline-none"
        />
        <button type="submit" className="rounded-lg bg-ink-900 px-4 py-2 text-xs text-white">
          جست‌وجو
        </button>
      </form>

      {customers.length ? (
        <AdminTable head={["نام", "تلفن", "شرکت", "شهر", "تعداد درخواست", "آخرین درخواست", ""]}>
          {customers.map((customer) => (
            <tr key={customer.id} className="hover:bg-steel-50/60">
              <td className="px-3 py-2.5 text-ink-900">{customer.name}</td>
              <td className="px-3 py-2.5 font-mono text-2xs" dir="ltr">
                {customer.phone}
              </td>
              <td className="px-3 py-2.5 text-steel-600">{customer.company ?? "—"}</td>
              <td className="px-3 py-2.5 text-steel-600">{customer.city ?? "—"}</td>
              <td className="px-3 py-2.5 text-steel-600">{formatNumber(customer.inquiryCount)}</td>
              <td className="px-3 py-2.5 text-2xs text-steel-500">
                {customer.lastInquiryAt ? formatJalali(customer.lastInquiryAt, true) : "—"}
              </td>
              <td className="px-3 py-2.5">
                <Link
                  href={`/admin/inquiries?q=${encodeURIComponent(customer.phone)}`}
                  className="text-2xs text-ember-700 hover:underline"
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
