import Link from "next/link";
import { Logo } from "./Logo";

export function AppFooter() {
  return (
    <footer className="mt-16 border-t border-[#1A1D2E]/[0.06] bg-white/70">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-7 text-sm sm:flex-row sm:px-6">
        <div className="flex items-center gap-3">
          <Logo tone="dark" />
          <span className="text-xs text-[#1A1D2E]/50">Short jobs. Instant pay.</span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full bg-[#1A1D2E] px-4 py-1.5 text-xs font-bold text-[#F9FAFB] shadow-sm">
          <span className="h-2 w-2 rounded-full bg-[#7DE2DF]" aria-hidden="true" />
          <span>Built by</span>
          <span className="text-gradient font-extrabold">Team Xception</span>
        </div>

        <div className="flex items-center gap-5 text-xs font-semibold text-[#1A1D2E]/60">
          <Link href="/" className="transition-colors hover:text-[#1A1D2E]">
            Home
          </Link>
          <Link href="/auth" className="transition-colors hover:text-[#1A1D2E]">
            Log in
          </Link>
          <Link href="/auth?mode=register" className="transition-colors hover:text-[#1A1D2E]">
            Sign up
          </Link>
        </div>
      </div>
    </footer>
  );
}
