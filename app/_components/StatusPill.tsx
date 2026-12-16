const STATUS_STYLES: Record<string, { label: string; className: string; dot: string }> = {
  DRAFT: {
    label: "Waiting for payment",
    className: "bg-amber-100/80 text-amber-900",
    dot: "bg-amber-500",
  },
  FUNDED_OPEN: {
    label: "Open for students",
    className: "bg-[#7DE2DF]/35 text-[#1A1D2E]",
    dot: "bg-[#35ACBE]",
  },
  HELD: {
    label: "Money held safely",
    className: "bg-[#1A1D2E] text-[#F9FAFB]",
    dot: "bg-[#7DE2DF]",
  },
  PARTIALLY_RELEASED: {
    label: "Paying out",
    className: "bg-[#35ACBE]/20 text-[#1A1D2E]",
    dot: "bg-[#35ACBE]",
  },
  RELEASED: {
    label: "All paid out",
    className: "bg-[#35ACBE] text-white",
    dot: "bg-[#7DE2DF]",
  },
  CONFIRMED: {
    label: "Spot booked",
    className: "bg-[#1A1D2E]/[0.06] text-[#1A1D2E]",
    dot: "bg-[#1A1D2E]/50",
  },
  CHECKED_IN: {
    label: "Working",
    className: "bg-[#7DE2DF]/35 text-[#1A1D2E]",
    dot: "bg-[#35ACBE]",
  },
  COMPLETED: {
    label: "Paid",
    className: "bg-[#35ACBE] text-white",
    dot: "bg-white",
  },
  FULL: {
    label: "Full",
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