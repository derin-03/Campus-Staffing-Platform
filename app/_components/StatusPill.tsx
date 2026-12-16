const STATUS_STYLES: Record<string, { label: string; className: string; dot: string }> = {
  DRAFT: {
    label: "Awaiting payment",
    className: "bg-amber-100/80 text-amber-900",
    dot: "bg-amber-500",
  },
  FUNDED_OPEN: {
    label: "Funded · Open",
    className: "bg-[#7DE2DF]/35 text-[#1A1D2E]",
    dot: "bg-[#35ACBE]",
  },
  HELD: {
    label: "Held in escrow",
    className: "bg-[#1A1D2E] text-[#F9FAFB]",
    dot: "bg-[#7DE2DF]",
  },
  PARTIALLY_RELEASED: {
    label: "Disbursing escrow",
    className: "bg-[#35ACBE]/20 text-[#1A1D2E]",
    dot: "bg-[#35ACBE]",
  },
  RELEASED: {
    label: "Escrow settled",
    className: "bg-[#35ACBE] text-white",
    dot: "bg-[#7DE2DF]",
  },
  CONFIRMED: {
    label: "Slot confirmed",
    className: "bg-[#1A1D2E]/[0.06] text-[#1A1D2E]",
    dot: "bg-[#1A1D2E]/50",
  },
  CHECKED_IN: {
    label: "Checked in",
    className: "bg-[#7DE2DF]/35 text-[#1A1D2E]",
    dot: "bg-[#35ACBE]",
  },
  COMPLETED: {
    label: "Completed",
    className: "bg-[#35ACBE] text-white",
    dot: "bg-white",
  },
  FULL: {
    label: "Fully staffed",
    className: "bg-[#1A1D2E]/[0.06] text-[#1A1D2E]/70",
    dot: "bg-[#1A1D2E]/40",
  },
};

export function StatusPill({ status }: { status?: string | null }) {
  const key = (status ?? "").toUpperCase();
  const style = STATUS_STYLES[key] ?? {
    label: status || "Unknown",
    className: "bg-[#1A1D2E]/[0.06] text-[#1A1D2E]",
    dot: "bg-[#1A1D2E]/40",
  };
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-semibold ${style.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {style.label}
    </span>
  );
}