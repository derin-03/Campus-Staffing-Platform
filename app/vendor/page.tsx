"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiListShifts, getCheckoutUrl, getUser, Shift, User } from "@/lib/api";
import { computeEscrow } from "@/lib/validation";
import { formatNaira, formatTimeRange } from "@/lib/format";
import { AppHeader } from "@/app/_components/AppHeader";
import { StatusPill } from "@/app/_components/StatusPill";

function OtpDigits({ code, label }: { code: string; label: string }) {
  return (
    <div className="rounded-2xl bg-emerald-950 px-4 py-3 text-white">
      <p className="text-[13px] font-medium text-emerald-200">{label}</p>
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
        urls[s.id] = getCheckoutUrl(s.id);
      }
      setCheckoutUrls(urls);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shifts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setUser(getUser());
    setMounted(true);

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
    } else {
      load();
    }
  }, [load]);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-stone-50">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
          <p className="text-sm text-slate-500">Loading vendor workspace...</p>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-stone-50">
        <AppHeader />
        <main className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
          <div className="w-full rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-2xl font-extrabold text-emerald-950">Vendor access required</h1>
            <p className="mt-2 text-base text-slate-600">
              Sign in with your vendor account to post shifts, fund Novac escrow, and view on-site OTP codes.
            </p>
            <Link
              href="/auth"
              className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-emerald-900 px-5 py-3 text-base font-bold text-white transition-colors duration-150 hover:bg-emerald-800"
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
  const totalEscrowLocked = fundedShifts.reduce(
    (sum, s) => sum + computeEscrow(s.pay_per_student, s.slots_total).total,
    0
  );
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
          { href: "/student", label: "Student feed" },
        ]}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-emerald-950">Vendor Operations</h1>
            <p className="mt-1 text-base text-slate-600">
              Manage funded convocation shifts, escrow status, and on-site student OTP handshakes.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={load}
              disabled={loading}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors duration-150 hover:bg-slate-50 disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "Refresh"}
            </button>
            <Link
              href="/vendor/shifts/new"
              className="rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-emerald-800"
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
        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-emerald-950 p-6 text-white">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-emerald-200">Total Escrow Locked</p>
              <StatusPill status="HELD" />
            </div>
            <p className="tabular mt-3 text-3xl font-extrabold tracking-tight">
              {formatNaira(totalEscrowLocked)}
            </p>
            <p className="mt-1 text-[13px] text-emerald-200/80">
              Includes worker pay + 10% platform escrow fee
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Active Open Shifts</p>
            <p className="tabular mt-3 text-3xl font-extrabold tracking-tight text-emerald-950">
              {fundedShifts.length}
            </p>
            <p className="mt-1 text-[13px] text-slate-500">
              {allShifts.length} total shifts posted on campus
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <p className="text-sm font-medium text-slate-500">Filled Student Slots</p>
            <p className="tabular mt-3 text-3xl font-extrabold tracking-tight text-emerald-950">
              {totalSlotsFilled} <span className="text-lg font-semibold text-slate-400">/ {totalSlotsCapacity}</span>
            </p>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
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
              className="mt-6 inline-flex items-center rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-emerald-800"
            >
              + Post your first shift
            </Link>
          </div>
        )}

        {allShifts.length > 0 && (
          <section className="mt-8 space-y-4">
            <h2 className="text-xl font-bold text-emerald-950">Shift Roster &amp; On-Site OTP Codes</h2>
            <div className="grid gap-5 lg:grid-cols-2">
              {allShifts.map((shift) => {
                const checkoutUrl = checkoutUrls[shift.id] ?? null;
                const filled = shift.slots_filled ?? 0;
                const pct = shift.slots_total > 0 ? Math.min(100, Math.round((filled / shift.slots_total) * 100)) : 0;
                const escrow = computeEscrow(shift.pay_per_student, shift.slots_total);
                const isFunded = shift.status === "FUNDED_OPEN";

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
                          {isFunded && <StatusPill status="HELD" />}
                          <StatusPill status={shift.status} />
                        </div>
                      </div>

                      <p className="mt-2 text-sm text-slate-500">
                        {formatTimeRange(shift.start_time, shift.end_time)}
                      </p>

                      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-4 border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-[13px] text-slate-500">Pay per student</p>
                          <p className="tabular text-xl font-extrabold text-emerald-950">
                            {formatNaira(shift.pay_per_student)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[13px] text-slate-500">Escrow total (incl. 10% fee)</p>
                          <p className="tabular text-base font-bold text-slate-800">{formatNaira(escrow.total)}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[13px] text-slate-500">Slots claimed</p>
                          <p className="tabular text-base font-bold text-slate-800">
                            {filled} / {shift.slots_total}
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-emerald-500 transition-[width] duration-200"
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
                      <button
                        type="button"
                        onClick={() => window.open(checkoutUrl, "_blank")}
                        className="mt-5 w-full rounded-xl bg-emerald-600 py-2.5 text-sm font-bold text-white transition-colors duration-150 hover:bg-emerald-500"
                      >
                        Complete Novac escrow payment →
                      </button>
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
