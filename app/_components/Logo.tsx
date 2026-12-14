import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="#10B981" />
      <path
        d="M9 17.5l4.5 4.5L23 11"
        fill="none"
        stroke="#064E3B"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Logo({ tone = "dark", href = "/" }: { tone?: "dark" | "light"; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="OAU Campus Staffing home">
      <LogoMark />
      <span
        className={`text-lg font-extrabold tracking-tight ${tone === "light" ? "text-white" : "text-emerald-950"}`}
      >
        OAU Staffing
      </span>
    </Link>
  );
}
