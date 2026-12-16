"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiListShifts, getCheckoutUrl, getUser, Shift, User } from "@/lib/api";
import { computeEscrow } from "@/lib/validation";
import { formatNaira, formatTimeRange } from "@/lib/format";
import { AppHeader } from "@/app/_components/AppHeader";
import { AppFooter } from "@/app/_components/AppFooter";
import { StatusPill } from "@/app/_components/StatusPill";

function OtpDigits({ code, label }: { code: string; label: string }) {
  const [copied, setCopied] = useState(false);

  function copyCode() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(code).catch(() => {});
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    }
  }

  return (
    <div className="rounded-[32px] bg-[#1A1D2E] px-5 py-4 text-[#F9FAFB]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-bold text-[#7DE2DF]">{label}</p>
        <button
          type="button"
          onClick={copyCode}
          className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold text-[#F9FAFB] transition-colors duration-150 hover:bg-[#7DE2DF] hover:text-[#1A1D2E]"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <div className="mt-2 flex items-center gap-1.5">
        {code.split("").map((digit, idx) => (
          <span
            key={idx}
            className="tabular flex h-9 w-8 items-center justify-center rounded-full bg-white/10 text-base font-extrabold tracking-tight text-[#F9FAFB]"
          >
            {digit}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function VendorDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [shifts, setShifts] = useState<Shift[] | null>(null);
  const [checkoutUrls, setCheckoutUrls] = useState<Record<string, string | null>>({});
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiListShifts();
      setShifts(data);
      const urls: Record<string, string | null> = {};
      for (const s of data) {
        const saved = getCheckoutUrl(s.id);
        urls[s.id] =
          saved ||
          (s.escrow_reference
            ? `/payments/novac/mock?reference=${encodeURIComponent(s.escrow_reference)}&shift_id=${encodeURIComponent(s.id)}`
            : null);
      }
      setCheckoutUrls(urls);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shifts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const u = getUser();
    setUser(u);
    setMounted(true);

    // Strict role isolation: students cannot access the vendor workspace or OTPs.
    if (u && u.role === "STUDENT") {
      router.replace("/student");
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference");
    if (reference) {
      setVerifyingPayment(true);
      fetch(`/api/payments/novac/verify?reference=${encodeURIComponent(reference)}`)
        .catch(() => {})
        .finally(() => {
          window.history.replaceState({}, "", "/vendor");
          setVerifyingPayment(false);
          load();
        });
    } else if (u && u.role === "VENDOR") {
      load();
    } else {
      setLoading(false);
    }
  }, [load, router]);

  if (!mounted || (user && user.role === "STUDENT")) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-sm text-[#1A1D2E]/60">Loading workspace...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <AppHeader />
        <main className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
          <div className="enter-fade w-full rounded-[48px] bg-white p-9 shadow-[0_14px_40px_-14px_rgba(26,29,46,0.08)]">
            <h1 className="text-2xl font-extrabold text-[#1A1D2E]">Log in to continue</h1>
            <p className="mt-2 text-base text-[#1A1D2E]/65">
              Log in with your business account to post jobs and see your check-in codes.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/auth"
                className="btn-laguna inline-flex w-full items-center justify-center px-5 py-3.5 text-base"
              >
                Log in
              </Link>
              <Link
                href="/auth?mode=register&role=VENDOR"
                className="btn-tonal inline-flex w-full items-center justify-center px-5 py-3 text-sm"
              >
                New here? Create a business account
              </Link>
            </div>
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  const allShifts = shifts ?? [];
  const fundedShifts = allShifts.filter((s) => s.status === "FUNDED_OPEN");
  const totalEscrowRemaining = fundedShifts.reduce((sum, s) => {
    const workerTotal = s.worker_pay_total ?? s.pay_per_student * s.slots_total;
    const remaining = s.escrow_remaining ?? Math.max(0, workerTotal - (s.released_amount ?? 0));
    return sum + remaining;
  }, 0);
  const totalPaidOut = allShifts.reduce((sum, s) => sum + (s.released_amount ?? 0), 0);
  const totalSlotsFilled = allShifts.reduce((sum, s) => sum + (s.slots_filled ?? 0), 0);
  const totalSlotsCapacity = allShifts.reduce((sum, s) => sum + s.slots_total, 0);

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <AppHeader
        name={user.full_name}
        roleLabel="Business"
        links={[
          { href: "/vendor", label: "My jobs" },
          { href: "/vendor/shifts/new", label: "Post a job" },
        ]}
      />

      <main className="mx-auto max-w-6xl px-4 py-7 sm:px-6 sm:py-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1D2E]">Your jobs</h1>
            <p className="mt-1 text-base text-[#1A1D2E]/65">
              See who has joined your jobs, how much money is held, and the codes to give students on the day.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="btn-tonal px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <Link
              href="/vendor/shifts/new"
              className="btn-laguna px-6 py-2.5 text-sm"
            >
              + Post a job
            </Link>
          </div>
        </div>

        {verifyingPayment && (
          <div className="mt-6 rounded-full bg-[#7DE2DF]/30 px-6 py-3.5 text-center text-sm font-bold text-[#1A1D2E]">
            Confirming your payment...
          </div>
        )}

        {/* Top KPI Summary Capsule Cards */}
        <section className="enter-fade mt-8 grid gap-4 sm:grid-cols-3 sm:gap-5">
          <div className="rounded-[32px] bg-[#1A1D2E] p-6 text-[#F9FAFB] shadow-[0_16px_40px_-14px_rgba(26,29,46,0.22)] sm:rounded-[44px] sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#7DE2DF]">
                Money held for jobs
              </span>
              <StatusPill status="HELD" />
            </div>
            <p className="tabular mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              {formatNaira(totalEscrowRemaining)}
            </p>
            <p className="mt-2 text-xs text-[#F9FAFB]/70">
              Goes down as students get paid
            </p>
          </div>

          <div className="rounded-[32px] bg-white p-6 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)] sm:rounded-[44px] sm:p-8">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#1A1D2E]/60">Paid to students</span>
              <StatusPill status="COMPLETED" />
            </div>
            <p className="tabular mt-4 text-3xl font-extrabold tracking-tight text-[#1A1D2E] sm:text-4xl">
              {formatNaira(totalPaidOut)}
            </p>
            <p className="mt-2 text-xs text-[#1A1D2E]/55">
              Paid the moment they finish
            </p>
          </div>

          <div className="rounded-[32px] bg-white p-6 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)] sm:rounded-[44px] sm:p-8">
            <p className="text-xs font-bold text-[#1A1D2E]/60">Spots filled</p>
            <p className="tabular mt-4 text-3xl font-extrabold tracking-tight text-[#1A1D2E] sm:text-4xl">
              {totalSlotsFilled}{" "}
              <span className="text-lg font-semibold text-[#1A1D2E]/40">/ {totalSlotsCapacity}</span>
            </p>
            <p className="mt-2 text-xs text-[#1A1D2E]/55">
              {fundedShifts.length} open jobs ({allShifts.length} total)
            </p>
            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#F4F7F9]">
              <div
                className="h-full rounded-full bg-[#35ACBE] transition-[width] duration-300"
                style={{
                  width: `${totalSlotsCapacity > 0 ? Math.min(100, Math.round((totalSlotsFilled / totalSlotsCapacity) * 100)) : 0}%`,
                }}
              />
            </div>
          </div>
        </section>

        {error && (
          <div role="alert" className="mt-6 rounded-full bg-red-50 px-6 py-3.5 text-center text-sm font-semibold text-red-700">
            {error}
          </div>
        )}

        {loading && !shifts && (
          <div className="mt-8 rounded-[48px] bg-white p-12 text-center text-base text-[#1A1D2E]/60 shadow-[0_8px_24px_-12px_rgba(26,29,46,0.05)]">
            Loading your jobs...
          </div>
        )}

        {!loading && !error && allShifts.length === 0 && (
          <div className="mt-8 rounded-[48px] bg-white p-12 text-center shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)]">
            <h2 className="text-xl font-extrabold text-[#1A1D2E]">No jobs posted yet</h2>
            <p className="mx-auto mt-2 max-w-md text-base text-[#1A1D2E]/65">
              Post your first job. Pay once and students can start booking spots straight away.
            </p>
            <Link
              href="/vendor/shifts/new"
              className="btn-laguna mt-6 inline-flex items-center px-6 py-3 text-sm"
            >
              + Post your first job
            </Link>
          </div>
        )}

        {allShifts.length > 0 && (
          <section className="mt-10 space-y-5">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1D2E]">
              Your jobs and check-in codes
            </h2>
            <div className="grid gap-6 lg:grid-cols-2">
              {allShifts.map((shift) => {
                const checkoutUrl = checkoutUrls[shift.id] ?? null;
                const filled = shift.slots_filled ?? 0;
                const pct = shift.slots_total > 0 ? Math.min(100, Math.round((filled / shift.slots_total) * 100)) : 0;
                const escrow = computeEscrow(shift.pay_per_student, shift.slots_total);
                const workerPool = shift.worker_pay_total ?? escrow.workerSubtotal;
                const paidOut = shift.released_amount ?? 0;
                const escrowRemaining = shift.escrow_remaining ?? Math.max(0, workerPool - paidOut);
                const isFunded = shift.status === "FUNDED_OPEN";
                const escrowPill = isFunded ? shift.escrow_status || "HELD" : null;

                return (
                  <article
                    key={shift.id}
                    className="flex flex-col justify-between rounded-[32px] bg-white p-6 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)] sm:rounded-[44px] sm:p-8"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-[#1A1D2E]">{shift.title}</h3>
                          <p className="mt-0.5 text-sm font-medium text-[#1A1D2E]/60">{shift.campus_location}</p>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {escrowPill && <StatusPill status={escrowPill} />}
                          <StatusPill status={shift.status} />
                        </div>
                      </div>

                      <p className="mt-2 text-sm text-[#1A1D2E]/55">
                        {formatTimeRange(shift.start_time, shift.end_time)}
                      </p>

                      <div className="mt-5 grid grid-cols-3 gap-3 rounded-[32px] bg-[#F4F7F9] p-4">
                        <div>
                          <p className="text-xs font-medium text-[#1A1D2E]/55">Pay / student</p>
                          <p className="tabular text-base font-extrabold text-[#1A1D2E]">
                            {formatNaira(shift.pay_per_student)}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs font-medium text-[#1A1D2E]/55">Still held</p>
                          <p className="tabular text-base font-extrabold text-[#35ACBE]">
                            {formatNaira(isFunded ? escrowRemaining : 0)}
                          </p>
                          {paidOut > 0 && (
                            <p className="tabular text-[11px] font-bold text-[#1A1D2E]/65">
                              {formatNaira(paidOut)} paid
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-[#1A1D2E]/55">Spots filled</p>
                          <p className="tabular text-base font-extrabold text-[#1A1D2E]">
                            {filled} / {shift.slots_total}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F4F7F9]">
                        <div
                          className="h-full rounded-full bg-[#35ACBE] transition-[width] duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {(shift.checkin_otp || shift.checkout_otp) && (
                        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                          {shift.checkin_otp && <OtpDigits code={shift.checkin_otp} label="Check-in code" />}
                          {shift.checkout_otp && <OtpDigits code={shift.checkout_otp} label="Check-out code" />}
                        </div>
                      )}

                      {isFunded && (
                        <div className="mt-4 flex items-center justify-between gap-2 rounded-full bg-[#F4F7F9] px-4 py-2 text-xs">
                          <span className="font-bold text-[#1A1D2E]/70">Novac Split Settlement</span>
                          <span className="font-bold text-[#35ACBE]">
                            {shift.split_code ? `Active · ${shift.split_code.slice(-6)}` : "Active · 90/10 split"}
                          </span>
                        </div>
                      )}

                      {shift.roster && shift.roster.length > 0 && (
                        <div className="mt-5 rounded-[28px] bg-[#F4F7F9] p-4">
                          <div className="flex items-center justify-between px-1">
                            <p className="text-xs font-bold text-[#1A1D2E]">
                              Booked students ({shift.roster.length})
                            </p>
                            <span className="text-[11px] font-semibold text-[#1A1D2E]/50">Live attendance</span>
                          </div>
                          <ul className="mt-2.5 space-y-2">
                            {shift.roster.map((m) => (
                              <li
                                key={m.assignment_id}
                                className="flex items-center justify-between gap-2 rounded-full bg-white px-4 py-2 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="truncate font-bold text-[#1A1D2E]">{m.full_name}</p>
                                  <p className="truncate text-[11px] text-[#1A1D2E]/55">
                                    {[m.matric_number, m.phone].filter(Boolean).join(" · ")}
                                  </p>
                                </div>
                                <StatusPill status={m.status} />
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    {!isFunded && checkoutUrl && (
                      <Link
                        href={checkoutUrl}
                        className="btn-laguna mt-6 block w-full py-3.5 text-center text-sm"
                      >
                        Pay now to publish ({formatNaira(shift.total_amount ?? escrow.total)}) 
                      </Link>
                    )}

                    {!isFunded && !checkoutUrl && (
                      <p className="mt-5 rounded-full bg-amber-50 px-4 py-2.5 text-center text-xs font-semibold text-amber-800">
                        Waiting for payment before students can join.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
      <AppFooter />
    </div>
  );
}