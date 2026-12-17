import { formatNumber } from "@/lib/format";
import type { EditorialChart } from "@/lib/article-editorial";

export function ArticleEditorialChart({ chart }: { chart: EditorialChart }) {
  const max = chart.kind === "bars" ? Math.max(...chart.items.map((row) => row.value)) : 0;
  return (
    <figure aria-labelledby="editorial-chart-title" className="mt-8 rounded-xl border border-steel-200 bg-[#F7F7F3] p-3 sm:p-5">
      <h2 id="editorial-chart-title" className="text-base font-bold text-ink-950">{chart.title}</h2>
      {chart.kind === "bars" ? (
        <ul className="mt-4 space-y-3">
          {chart.items.map((row) => (
            <li key={row.label} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-1 text-xs leading-5 text-ink-900">
              <span>{row.label}</span>
              <span className="font-bold tabular-nums">{formatNumber(row.value, 2)} {chart.unit}</span>
              <span aria-hidden="true" className="col-span-2 block h-2 rounded-full bg-[#D9DFD3]">
                <span className="block h-full rounded-full bg-[#345443]" style={{ width: `${(row.value / max) * 100}%` }} />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <ol className="mt-4 grid min-w-0 gap-2 sm:grid-cols-3">
          {chart.items.map((row, index) => (
            <li key={row.label} className="min-w-0 rounded-lg border border-[#CFD8CF] bg-white p-3">
              <p className="text-sm font-bold text-[#24382F]"><span aria-hidden="true">{formatNumber(index + 1)}. </span>{row.label}</p>
              <p className="mt-1 text-xs leading-6 text-steel-700">{row.detail}</p>
            </li>
          ))}
        </ol>
      )}
      <figcaption className="mt-4 text-xs leading-6 text-steel-700">{chart.caption}</figcaption>
    </figure>
  );
}
