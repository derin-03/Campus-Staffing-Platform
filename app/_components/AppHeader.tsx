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
    <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Logo />
          <nav className="hidden items-center gap-6 sm:flex">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm font-medium text-slate-600 transition-colors duration-150 hover:text-emerald-900"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        {name && (
          <div className="flex items-center gap-4">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-900">{name}</p>
              {roleLabel && <p className="text-[13px] text-slate-500">{roleLabel}</p>}
            </div>
            <button
              type="button"
              onClick={signOut}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
