import Link from "next/link";
import { INQUIRY_STATUS_LABEL } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import type { InquiryStatus } from "@prisma/client";

export type DailyInquiryPoint = {
  dateKey: string;
  label: string;
  count: number;
};

export type StatusSummaryPoint = {
  status: InquiryStatus;
  count: number;
};

const PIPELINE_TONE: Record<InquiryStatus, string> = {
  NEW: "bg-[#24382F]",
  IN_PROGRESS: "bg-[#3A5A3E]",
  WAITING_CUSTOMER: "bg-amber-600",
  QUOTED: "bg-emerald-600",
  CLOSED: "bg-[#858B87]",
  CANCELLED: "bg-[#B8BDB3]",
  SPAM: "bg-red-600",
};

export function InquiryTrendChart({
  days,
  pipeline,
  totalInquiries,
}: {
  days: DailyInquiryPoint[];
  pipeline: StatusSummaryPoint[];
  totalInquiries: number;
}) {
  const maxDay = Math.max(1, ...days.map((d) => d.count));
  const weekTotal = days.reduce((sum, d) => sum + d.count, 0);

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      <div className="lg:col-span-3">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <p className="text-xs font-semibold text-[#111412]">روند ۷ روز اخیر</p>
          <p className="text-2xs text-[#545A56] tabular-nums">
            مجموع ۷ روز: <span className="font-semibold text-[#111412]">{formatNumber(weekTotal)}</span> درخواست
          </p>
        </div>

        <div className="flex h-36 items-end gap-2 rounded-lg border border-[#E7E8E1] bg-[#F0F0E9]/45 px-3 pb-2.5 pt-6">
          {days.map((day) => {
            const heightPct = day.count === 0 ? 4 : Math.max(12, Math.round((day.count / maxDay) * 100));
            return (
              <div key={day.dateKey} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5">
                <span className="text-[0.65rem] font-semibold text-[#111412] tabular-nums">
                  {day.count > 0 ? formatNumber(day.count) : "۰"}
                </span>
                <div className="flex w-full flex-1 items-end justify-center">
                  <div
                    className={`w-full max-w-[2.25rem] rounded-t-md transition-all ${
                      day.count > 0 ? "bg-[#24382F]" : "bg-[#CFD2C8]/70"
                    }`}
                    style={{ height: `${heightPct}%` }}
                    title={`${day.label}: ${formatNumber(day.count)} درخواست`}
                  />
                </div>
                <span className="truncate text-[0.62rem] text-[#545A56]">{day.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="lg:col-span-2">
        <div className="mb-3 flex items-baseline justify-between gap-2">
          <p className="text-xs font-semibold text-[#111412]">توزیع وضعیت‌ها</p>
          <p className="text-2xs text-[#545A56] tabular-nums">کل: {formatNumber(totalInquiries)}</p>
        </div>

        <div className="space-y-2.5">
          {pipeline.map((row) => {
            const pct = totalInquiries > 0 ? Math.round((row.count / totalInquiries) * 100) : 0;
            return (
              <Link
                key={row.status}
                href={`/admin/inquiries?status=${row.status}`}
                className="group block rounded-md px-1 py-0.5 transition-colors hover:bg-[#F0F0E9]/70"
              >
                <div className="mb-1 flex items-center justify-between text-[0.7rem]">
                  <span className="font-medium text-[#343B36] group-hover:text-[#111412]">
                    {INQUIRY_STATUS_LABEL[row.status]}
                  </span>
                  <span className="font-mono text-[#545A56] tabular-nums">
                    {formatNumber(row.count)} ({formatNumber(pct)}٪)
                  </span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#E7E8E1]">
                  <div
                    className={`h-full rounded-full ${PIPELINE_TONE[row.status]}`}
                    style={{ width: `${Math.max(row.count > 0 ? 4 : 0, pct)}%` }}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
