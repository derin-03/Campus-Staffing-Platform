"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiListShifts, getCheckoutUrl, getUser, Shift, User } from "@/lib/api";
import { computeEscrow } from "@/lib/validation";
import { formatNaira, formatTimeRange } from "@/lib/format";
import { AppHeader } from "@/app/_components/AppHeader";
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
    <div className="rounded-2xl bg-emerald-950 px-4 py-3 text-white">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-emerald-200">{label}</p>
        <button
          type="button"
          onClick={copyCode}
          className="text-[12px] font-semibold text-emerald-300 transition-colors duration-150 hover:text-white"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <div className="mt-1.5 flex items-center gap-1.5">
        {code.split("").map((digit, idx) => (
          <span
            key={idx}
            className="tabular flex h-9 w-8 items-center justify-center rounded-lg bg-emerald-900/90 text-lg font-extrabold tracking-tight text-emerald-50 ring-1 ring-emerald-700/60"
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
      <div className="min-h-screen bg-stone-50">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-sm text-slate-500">Loading workspace...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-stone-50">
        <AppHeader />
        <main className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
          <div className="enter-fade w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-extrabold text-emerald-950">Vendor access required</h1>
            <p className="mt-2 text-base text-slate-600">
              Sign in with your vendor account to post shifts, fund Novac escrow, and view on-site OTP codes.
            </p>
            <Link
              href="/auth"
              className="pressable mt-6 inline-flex w-full items-center justify-center rounded-xl bg-emerald-900 px-5 py-3 text-base font-bold text-white hover:bg-emerald-800"
            >
              Sign in to vendor account
            </Link>
          </div>
        </main>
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
    <div className="min-h-screen bg-stone-50">
      <AppHeader
        name={user.full_name}
        roleLabel="Verified Event Vendor"
        links={[
          { href: "/vendor", label: "Overview" },
          { href: "/vendor/shifts/new", label: "Post shift" },
        ]}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-emerald-950">Vendor Operations</h1>
            <p className="mt-1 text-base text-slate-600">
              Track live escrow deductions, active convocation shifts, and private on-site OTP codes.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="pressable rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <Link
              href="/vendor/shifts/new"
              className="pressable rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              + Post a new shift
            </Link>
          </div>
        </div>

        {verifyingPayment && (
          <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
            Verifying your Novac escrow payment...
          </div>
        )}

        {/* Top KPI Summary Cards */}
        <section className="enter-fade mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-emerald-950 p-6 text-white">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-emerald-200">Remaining in Escrow</p>
              <StatusPill status="HELD" />
            </div>
            <p className="tabular mt-3 text-3xl font-extrabold tracking-tight">
              {formatNaira(totalEscrowRemaining)}
            </p>
            <p className="mt-1 text-[13px] text-emerald-200/80">
              Auto-deducts as each student checks out
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Paid Out to Students</p>
              <StatusPill status="COMPLETED" />
            </div>
            <p className="tabular mt-3 text-3xl font-extrabold tracking-tight text-emerald-950">
              {formatNaira(totalPaidOut)}
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              Settled instantly via check-out OTP
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Filled Student Slots</p>
            <p className="tabular mt-3 text-3xl font-extrabold tracking-tight text-emerald-950">
              {totalSlotsFilled} <span className="text-lg font-semibold text-slate-400">/ {totalSlotsCapacity}</span>
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              {fundedShifts.length} active funded shifts ({allShifts.length} total)
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                style={{
                  width: `${totalSlotsCapacity > 0 ? Math.min(100, Math.round((totalSlotsFilled / totalSlotsCapacity) * 100)) : 0}%`,
                }}
              />
            </div>
          </div>
        </section>

        {error && (
          <div role="alert" className="mt-6 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading && !shifts && (
          <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-12 text-center text-base text-slate-500">
            Loading campus shifts...
          </div>
        )}

        {!loading && !error && allShifts.length === 0 && (
          <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center">
            <h2 className="text-xl font-bold text-emerald-950">No shifts posted yet</h2>
            <p className="mx-auto mt-2 max-w-md text-base text-slate-600">
              Create your first convocation shift and lock worker pay in Novac escrow to open slots to verified OAU students.
            </p>
            <Link
              href="/vendor/shifts/new"
              className="pressable mt-6 inline-flex items-center rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
            >
              + Post your first shift
            </Link>
          </div>
        )}

        {allShifts.length > 0 && (
          <section className="mt-8 space-y-4">
            <h2 className="text-xl font-bold text-emerald-950">Shift Roster &amp; Private On-Site OTPs</h2>
            <div className="grid gap-5 lg:grid-cols-2">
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
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{shift.title}</h3>
                          <p className="mt-1 text-sm font-medium text-slate-600">{shift.campus_location}</p>
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {escrowPill && <StatusPill status={escrowPill} />}
                          <StatusPill status={shift.status} />
                        </div>
                      </div>

                      <p className="mt-2 text-sm text-slate-500">
                        {formatTimeRange(shift.start_time, shift.end_time)}
                      </p>

                      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-[13px] text-slate-500">Pay / student</p>
                          <p className="tabular text-lg font-extrabold text-emerald-950">
                            {formatNaira(shift.pay_per_student)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[13px] text-slate-500">Escrow left</p>
                          <p className="tabular text-lg font-extrabold text-slate-900">
                            {formatNaira(isFunded ? escrowRemaining : 0)}
                          </p>
                          {paidOut > 0 && (
                            <p className="tabular text-[12px] font-semibold text-emerald-700">
                              {formatNaira(paidOut)} paid out
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-[13px] text-slate-500">Slots claimed</p>
                          <p className="tabular text-lg font-extrabold text-slate-900">
                            {filled} / {shift.slots_total}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-[width] duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      {(shift.checkin_otp || shift.checkout_otp) && (
                        <div className="mt-5 grid grid-cols-2 gap-3">
                          {shift.checkin_otp && <OtpDigits code={shift.checkin_otp} label="Check-in OTP" />}
                          {shift.checkout_otp && <OtpDigits code={shift.checkout_otp} label="Check-out OTP" />}
                        </div>
                      )}
                    </div>

                    {!isFunded && checkoutUrl && (
                      <Link
                        href={checkoutUrl}
                        className="pressable mt-5 block w-full rounded-xl bg-emerald-600 py-3 text-center text-sm font-bold text-white hover:bg-emerald-500"
                      >
                        Fund Escrow via Novac ({formatNaira(shift.total_amount ?? escrow.total)}) →
                      </Link>
                    )}

                    {!isFunded && !checkoutUrl && (
                      <p className="mt-4 text-[13px] text-amber-700">
                        Awaiting Novac escrow confirmation before students can claim slots.
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
