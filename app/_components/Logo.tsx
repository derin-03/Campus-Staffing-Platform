import Link from "next/link";

export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="16" fill="#7DE2DF" />
      <path
        d="M9.5 17l4.2 4.2L22.5 11.5"
        fill="none"
        stroke="#1A1D2E"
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
        className={`text-lg font-extrabold tracking-tight ${
          tone === "light" ? "text-[#F9FAFB]" : "text-[#1A1D2E]"
        }`}
      >
        OAU Staffing
      </span>
    </Link>
  );
}