"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { clearAuth, getUser, User } from "@/lib/api";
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
  const [stored, setStored] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setStored(getUser());
    setReady(true);
  }, []);

  const displayName = name ?? stored?.full_name;
  const displayRole =
    roleLabel ?? (stored ? (stored.role === "STUDENT" ? "Student" : "Business") : undefined);
  const dashboardHref = stored?.role === "STUDENT" ? "/student" : "/vendor";

  function signOut() {
    clearAuth();
    window.location.href = "/";
  }

  return (
    <div className="sticky top-0 z-40 bg-gradient-to-b from-[#F9FAFB] via-[#F9FAFB]/85 to-transparent pb-2 pt-3">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <header className="nav-frosted flex h-16 items-center justify-between gap-4 rounded-full px-4 shadow-[0_8px_30px_-10px_rgba(26,29,46,0.18)] sm:px-6">
        <div className="flex items-center gap-6">
          <Logo tone="dark" />
          <nav className="hidden items-center gap-1 md:flex">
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

        {displayName ? (
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold leading-tight text-[#1A1D2E]">{displayName}</p>
              {displayRole && <p className="text-xs font-medium text-[#35ACBE]">{displayRole}</p>}
            </div>
            {!name && (
              <Link href={dashboardHref} className="btn-laguna px-4 py-2 text-sm">
                My dashboard
              </Link>
            )}
            <button type="button" onClick={signOut} className="btn-tonal px-4 py-2 text-sm font-semibold">
              Log out
            </button>
          </div>
        ) : (
          ready && (
            <div className="flex items-center gap-2">
              <Link href="/auth" className="btn-tonal px-4 py-2 text-sm font-semibold">
                Log in
              </Link>
              <Link href="/auth?mode=register" className="btn-laguna px-4 py-2 text-sm">
                Sign up
              </Link>
            </div>
          )
        )}
        </header>
      </div>
    </div>
  );
}
