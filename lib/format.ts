export function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function formatNaira(value: unknown): string {
  return `₦${Math.round(toNumber(value)).toLocaleString("en-NG")}`;
}

export function formatDateTime(value: string): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString("en-NG", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function formatTimeRange(start: string, end: string): string {
  const s = new Date(start);
  const e = new Date(end);
  if (isNaN(s.getTime()) || isNaN(e.getTime())) return `${start} to ${end}`;
  const sameDay = s.toDateString() === e.toDateString();
  const endLabel = sameDay
    ? e.toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" })
    : formatDateTime(end);
  return `${formatDateTime(start)} to ${endLabel}`;
}
