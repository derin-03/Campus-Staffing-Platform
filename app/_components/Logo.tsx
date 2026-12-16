import Link from "next/link";

export function LogoMark({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="stint-mark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7DE2DF" />
          <stop offset="1" stopColor="#35ACBE" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="10" fill="url(#stint-mark)" />
      <path d="M18.2 5 9 18.3h6l-1.2 8.7L23 13.7h-6z" fill="#1A1D2E" />
    </svg>
  );
}

export function Logo({ tone = "dark", href = "/" }: { tone?: "dark" | "light"; href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5" aria-label="Stint home">
      <LogoMark />
      <span
        className={`text-xl font-extrabold tracking-tight ${
          tone === "light" ? "text-white" : "text-[#1A1D2E]"
        }`}
      >
        Stint
      </span>
    </Link>
  );
}
