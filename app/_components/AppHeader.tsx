"use client";

import Link from "next/link";
import { clearAuth } from "@/lib/api";
import { Logo } from "./Logo";

interface NavLink {
  href: string;
  label: string;
}

export function AppHeader({
  name,
  roleLabel,
  links = [],
}: {
  name?: string;
  roleLabel?: string;
  links?: NavLink[];
}) {
  function signOut() {
    clearAuth();
    window.location.href = "/auth";
  }

  return (
    <div className="sticky top-4 z-40 mx-auto max-w-6xl px-4 sm:px-6">
      <header className="nav-frosted flex h-16 items-center justify-between gap-4 rounded-full px-5 shadow-[0_8px_30px_-10px_rgba(26,29,46,0.08)] sm:px-7">
        <div className="flex items-center gap-6">
          <Logo tone="dark" />
          <nav className="hidden items-center gap-1 sm:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full px-4 py-2 text-sm font-medium text-[#1A1D2E]/75 transition-colors duration-150 hover:bg-[#1A1D2E]/[0.05] hover:text-[#1A1D2E]"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {name && (
          <div className="flex items-center gap-3.5">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-[#1A1D2E]">{name}</p>
              {roleLabel && (
                <p className="text-xs font-medium text-[#35ACBE]">{roleLabel}</p>
              )}
            </div>
            <button
              type="button"
              onClick={signOut}
              className="btn-tonal px-4 py-2 text-sm font-semibold"
            >
              Sign out
            </button>
          </div>
        )}
      </header>
    </div>
  );
}