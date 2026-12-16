"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getUser, User } from "@/lib/api";
import { AppHeader } from "@/app/_components/AppHeader";
import { Logo } from "@/app/_components/Logo";
import { HeroCapsuleField } from "@/app/_components/HeroCapsuleField";

const STEPS = [
  {
    step: "01",
    title: "Vendor posts & locks escrow",
    detail:
      "Create a convocation shift, set student pay and slots, and fund the exact total up front via Novac escrow.",
  },
  {
    step: "02",
    title: "OAU students claim slots",
    detail:
      "Verified students with valid matric numbers browse funded shifts and reserve slots in one click.",
  },
  {
    step: "03",
    title: "4-digit OTP check-in & payout",
    detail:
      "Students enter the vendor's private Check-In and Check-Out OTPs on site—releasing escrow straight to their wallet.",
  },
];

export default function HomePage() {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    setUser(getUser());
  }, []);

  const dashboardHref = user?.role === "STUDENT" ? "/student" : "/vendor";

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-[#1A1D2E]">
      <AppHeader
        name={user?.full_name}
        roleLabel={
          user
            ? user.role === "STUDENT"
              ? `OAU Student${user.matric_number ? ` · ${user.matric_number}` : ""}`
              : "Event Vendor"
            : undefined
        }
        links={[
          { href: "#how-it-works", label: "How it works" },
          { href: "#workspaces", label: "Workspaces" },
        ]}
      />

      <main>
        {/* Original Centered Hero with Smooth Background Capsule Animation */}
        <section className="relative overflow-hidden px-4 pb-20 pt-14 sm:px-6 sm:pb-28 sm:pt-20">
          <HeroCapsuleField />

          <div className="relative z-10 mx-auto max-w-4xl text-center">
            <div className="enter-fade inline-flex items-center gap-2.5 rounded-full bg-white px-5 py-2 text-xs font-bold tracking-wide text-[#1A1D2E] shadow-[0_8px_24px_-6px_rgba(26,29,46,0.07)]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#35ACBE]" aria-hidden="true" />
              Novac Escrow-Protected Campus Staffing
            </div>

            <h1 className="enter-fade enter-delay-1 mt-7 text-4xl font-extrabold tracking-tight text-[#1A1D2E] sm:text-6xl sm:leading-[1.08]">
              Verified OAU students{" "}
              <span className="text-[#35ACBE]">on demand.</span>
            </h1>

            <p className="enter-fade enter-delay-2 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[#1A1D2E]/75 sm:text-xl">
              Escrow-backed payouts via Novac. Vendors lock shift pay up front; students verify attendance on site with 4-digit codes and get paid the second they check out.
            </p>

            {/* Primary Pill Action Buttons */}
            <div className="enter-fade enter-delay-3 mt-10 flex flex-wrap items-center justify-center gap-4">
              {user ? (
                <Link
                  href={dashboardHref}
                  className="btn-laguna px-8 py-4 text-base"
                >
                  Open {user.role === "STUDENT" ? "Student" : "Vendor"} Workspace
                </Link>
              ) : (
                <>
                  <Link
                    href="/auth?mode=register"
                    className="btn-laguna px-8 py-4 text-base"
                  >
                    Create free account
                  </Link>
                  <Link
                    href="#how-it-works"
                    className="btn-surface px-8 py-4 text-base"
                  >
                    See how escrow works
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        {/* How It Works — Borderless Curved Capsules */}
        <section id="how-it-works" className="scroll-mt-24 px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-6xl">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-[#7DE2DF]/30 px-4 py-1.5 text-xs font-bold text-[#1A1D2E]">
                How it works
              </span>
              <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1A1D2E] sm:text-4xl">
                Three steps from shift post to instant wallet payout
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-3">
              {STEPS.map((item) => (
                <article
                  key={item.step}
                  className="rounded-[48px] bg-white p-9 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)] transition-transform duration-300 hover:-translate-y-1"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#7DE2DF]/35 text-sm font-extrabold text-[#1A1D2E]">
                    {item.step}
                  </span>
                  <h3 className="mt-6 text-xl font-bold text-[#1A1D2E]">{item.title}</h3>
                  <p className="mt-2.5 text-base leading-relaxed text-[#1A1D2E]/65">{item.detail}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Dual Workspaces — Airy Tonal Surfaces */}
        <section id="workspaces" className="scroll-mt-24 px-4 py-16 sm:px-6">
          <div className="mx-auto grid max-w-6xl gap-7 lg:grid-cols-2">
            {/* Vendor Workspace Capsule */}
            <div className="flex flex-col justify-between rounded-[48px] bg-[#1A1D2E] p-9 text-[#F9FAFB] shadow-[0_20px_50px_-15px_rgba(26,29,46,0.25)] sm:p-11">
              <div>
                <span className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-[#7DE2DF]">
                  For Event Vendors
                </span>
                <h3 className="mt-5 text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Staff convocation events with zero payment disputes
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#F9FAFB]/75">
                  Fund worker pay + 10% escrow fee via Novac, share your private 4-digit OTPs on site, and watch escrow deduct automatically as students check out.
                </p>
              </div>
              <div className="mt-9">
                <Link
                  href="/auth?mode=register&role=VENDOR"
                  className="btn-laguna inline-flex px-7 py-3.5 text-sm"
                >
                  Register as Vendor
                </Link>
              </div>
            </div>

            {/* Student Workspace Capsule */}
            <div className="flex flex-col justify-between rounded-[48px] bg-white p-9 shadow-[0_14px_40px_-14px_rgba(26,29,46,0.08)] sm:p-11">
              <div>
                <span className="inline-flex rounded-full bg-[#7DE2DF]/35 px-4 py-1.5 text-xs font-bold text-[#1A1D2E]">
                  For OAU Students
                </span>
                <h3 className="mt-5 text-2xl font-extrabold tracking-tight text-[#1A1D2E] sm:text-3xl">
                  Claim pre-funded shifts and get paid the second you finish
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[#1A1D2E]/65">
                  Sign up with your OAU matric number, claim open convocation slots, and enter the vendor&apos;s 4-digit codes on site for instant wallet credits.
                </p>
              </div>
              <div className="mt-9">
                <Link
                  href="/auth?mode=register&role=STUDENT"
                  className="btn-dark inline-flex px-7 py-3.5 text-sm"
                >
                  Register as OAU Student
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Borderless Minimal Footer */}
      <footer className="px-4 py-12 text-sm text-[#1A1D2E]/60 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 rounded-full bg-white px-7 py-4 shadow-[0_8px_24px_-12px_rgba(26,29,46,0.06)] sm:flex-row">
          <Logo tone="dark" />
          <p className="text-center text-xs sm:text-right">
            Built for Obafemi Awolowo University (OAU) · Escrow settlement powered by Novac.
          </p>
        </div>
      </footer>
    </div>
  );
}