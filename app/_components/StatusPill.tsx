const STATUS_STYLES: Record<string, { label: string; className: string; dot: string }> = {
  DRAFT: {
    label: "Awaiting payment",
    className: "bg-amber-50 text-amber-800 ring-amber-200",
    dot: "bg-amber-500",
  },
  FUNDED_OPEN: {
    label: "Funded · Open",
    className: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    dot: "bg-emerald-500",
  },
  HELD: {
    label: "Held in escrow",
    className: "bg-emerald-950 text-emerald-100 ring-emerald-900",
    dot: "bg-emerald-400",
  },
  PARTIALLY_RELEASED: {
    label: "Disbursing escrow",
    className: "bg-teal-950 text-teal-100 ring-teal-900",
    dot: "bg-emerald-400",
  },
  RELEASED: {
    label: "Escrow settled",
    className: "bg-emerald-900 text-white ring-emerald-900",
    dot: "bg-emerald-300",
  },
  CONFIRMED: {
    label: "Slot confirmed",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-500",
  },
  CHECKED_IN: {
    label: "Checked in",
    className: "bg-sky-50 text-sky-800 ring-sky-200",
    dot: "bg-sky-500",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-emerald-900 text-white ring-emerald-900",
    dot: "bg-emerald-300",
  },
  FULL: {
    label: "Fully staffed",
    className: "bg-slate-100 text-slate-600 ring-slate-200",
    dot: "bg-slate-400",
  },
};

export function StatusPill({ status }: { status?: string | null }) {
  const key = (status ?? "").toUpperCase();
  const style = STATUS_STYLES[key] ?? {
    label: status || "Unknown",
    className: "bg-slate-100 text-slate-700 ring-slate-200",
    dot: "bg-slate-400",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[13px] font-semibold ring-1 ring-inset ${style.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}
