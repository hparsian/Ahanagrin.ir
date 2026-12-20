const DAY_MS = 86_400_000;
const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Tehran",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Integer Gregorian day in Tehran; only for grouping and chart spacing. */
export function tehranDay(date: Date): number {
  const parts = dayFormatter.formatToParts(date);
  const number = (type: "year" | "month" | "day") =>
    Number(parts.find((part) => part.type === type)?.value);
  return Date.UTC(number("year"), number("month") - 1, number("day")) / DAY_MS;
}

export type PriceHistoryPoint = {
  id: string;
  amount: number;
  day: number;
  dateLabel: string;
};

export type PriceHistorySeries = {
  label: string;
  unit: string;
  currencyLabel: "ریال" | "تومان";
  source: string;
  kind: "market" | "seller";
  throughDay: number;
  points: PriceHistoryPoint[];
};

/** A missing Tehran date breaks the line rather than implying a known price. */
export function splitPriceGaps(points: readonly PriceHistoryPoint[]): PriceHistoryPoint[][] {
  const segments: PriceHistoryPoint[][] = [];
  for (const point of points) {
    const current = segments.at(-1);
    if (current && point.day === current[current.length - 1].day + 1) current.push(point);
    else segments.push([point]);
  }
  return segments;
}
