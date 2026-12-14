"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  apiCheckIn,
  apiCheckOut,
  apiClaimShift,
  apiListAssignments,
  apiListShifts,
  Assignment,
  getToken,
  getUser,
  setAuth,
  Shift,
  StudentProfile,
  User,
} from "@/lib/api";
import { validateOtp } from "@/lib/validation";
import { formatNaira, formatTimeRange } from "@/lib/format";
import { AppHeader } from "@/app/_components/AppHeader";
import { StatusPill } from "@/app/_components/StatusPill";

export default function StudentDashboard() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [banner, setBanner] = useState<string | null>(null);
  const [lastPayout, setLastPayout] = useState<number | null>(null);

  const [claimingId, setClaimingId] = useState<string | null>(null);
  const [otpInputs, setOtpInputs] = useState<Record<string, string>>({});
  const [otpErrors, setOtpErrors] = useState<Record<string, string | null>>({});
  const [otpBusyId, setOtpBusyId] = useState<string | null>(null);

  const loadAll = useCallback(async (currentUser: User | null) => {
    setLoading(true);
    setError(null);
    try {
      const shiftList = await apiListShifts();
      setShifts(shiftList);
      if (currentUser?.id) {
        const data = await apiListAssignments(currentUser.id);
        setProfile(data.student);
        setAssignments(data.assignments);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load student dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const u = getUser();
    setUser(u);
    setMounted(true);

    // Strict role isolation: vendors belong on /vendor, never /student.
    if (u && u.role === "VENDOR") {
      router.replace("/vendor");
      return;
    }

    if (u && u.role === "STUDENT") {
      loadAll(u);
    } else {
      setLoading(false);
    }
  }, [loadAll, router]);

  async function handleClaim(shiftId: string) {
    if (!user) return;
    setError(null);
    setBanner(null);
    setClaimingId(shiftId);
    try {
      await apiClaimShift(shiftId, user.id);
      setBanner("Slot confirmed! Ask the vendor for the 4-digit Check-In OTP when you arrive on site.");
      await loadAll(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not claim shift");
    } finally {
      setClaimingId(null);
    }
  }

  async function handleOtpSubmit(assignment: Assignment, action: "checkin" | "checkout") {
    const code = (otpInputs[assignment.id] ?? "").trim();
    const otpErr = validateOtp(code);
    if (otpErr) {
      setOtpErrors((prev) => ({ ...prev, [assignment.id]: otpErr }));
      return;
    }
    setOtpErrors((prev) => ({ ...prev, [assignment.id]: null }));
    setOtpBusyId(assignment.id);
    setBanner(null);

    try {
      if (action === "checkin") {
        await apiCheckIn(assignment.id, code);
        setOtpInputs((prev) => ({ ...prev, [assignment.id]: "" }));
        setBanner(`Checked in to "${assignment.title}". Enter the Check-Out OTP once your shift ends.`);
        await loadAll(user);
      } else {
        const res = await apiCheckOut(assignment.id, code);
        setOtpInputs((prev) => ({ ...prev, [assignment.id]: "" }));
        setProfile((prev) => (prev ? { ...prev, wallet_balance: res.new_wallet_balance } : prev));
        setLastPayout(res.paid_amount ?? assignment.pay_per_student);
        if (user) {
          const updatedUser = { ...user, wallet_balance: res.new_wallet_balance };
          setUser(updatedUser);
          setAuth(updatedUser, getToken() ?? user.id);
        }
        setBanner(
          `Paid! ${formatNaira(res.paid_amount ?? assignment.pay_per_student)} deducted from shift escrow and credited to your wallet.`
        );
        await loadAll(user);
      }
    } catch (err) {
      setOtpErrors((prev) => ({
        ...prev,
        [assignment.id]: err instanceof Error ? err.message : "OTP verification failed",
      }));
    } finally {
      setOtpBusyId(null);
    }
  }

  if (!mounted || (user && user.role === "VENDOR")) {
    return (
      <div className="min-h-screen bg-stone-50">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6 text-sm text-slate-500">
          Loading workspace...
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
            <h1 className="text-2xl font-extrabold text-emerald-950">Student sign-in required</h1>
            <p className="mt-2 text-base text-slate-600">
              Sign in or register with your OAU matric number to claim funded convocation shifts and receive instant payouts.
            </p>
            <Link
              href="/auth?mode=register&role=STUDENT"
              className="pressable mt-6 inline-flex w-full justify-center rounded-xl bg-emerald-900 px-5 py-3 text-base font-bold text-white hover:bg-emerald-800"
            >
              Sign in as OAU Student
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const displayName = profile?.full_name ?? user.full_name;
  const matricNumber = profile?.matric_number ?? user.matric_number ?? "OAU VERIFIED";
  const walletBalance = profile?.wallet_balance ?? Number(user.wallet_balance ?? 0);
  const claimedShiftIds = new Set(assignments.map((a) => a.shift_id));
  const completedCount = assignments.filter((a) => a.status === "COMPLETED").length;
  const marketplaceShifts = shifts.filter((s) => s.status === "FUNDED_OPEN");

  return (
    <div className="min-h-screen bg-stone-50">
      <AppHeader
        name={displayName}
        roleLabel={`OAU Student · ${matricNumber}`}
        links={[
          { href: "#my-shifts", label: "My shifts" },
          { href: "#marketplace", label: "Available shifts" },
        ]}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Top Student Identity & Live Wallet Card */}
        <section className="enter-fade grid gap-5 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-7 shadow-sm lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[13px] font-bold text-emerald-900 ring-1 ring-inset ring-emerald-200">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" aria-hidden="true" />
                  Verified OAU Matric · {matricNumber}
                </span>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-emerald-950">
                Welcome, {displayName}
              </h1>
              <p className="mt-1.5 text-base text-slate-600">
                Every shift below is pre-funded in Novac escrow. Claim a slot, enter the vendor&apos;s 4-digit codes on site, and get paid immediately on check-out.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-6 border-t border-slate-100 pt-4 text-sm text-slate-600">
              <span>
                Claimed shifts: <strong className="tabular text-slate-900">{assignments.length}</strong>
              </span>
              <span>
                Completed: <strong className="tabular text-slate-900">{completedCount}</strong>
              </span>
              <button
                type="button"
                onClick={() => loadAll(user)}
                disabled={loading}
                className="pressable ml-auto rounded-lg border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                {loading ? "Syncing..." : "Refresh feed"}
              </button>
            </div>
          </div>

          <div
            key={lastPayout ? `paid-${walletBalance}` : "wallet"}
            className={`flex flex-col justify-between rounded-3xl bg-emerald-950 p-7 text-white shadow-sm lg:col-span-5 ${
              lastPayout ? "wallet-flash" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-medium text-emerald-200">Wallet Balance (₦)</p>
              {lastPayout ? (
                <span className="tabular rounded-full bg-emerald-400 px-2.5 py-1 text-[13px] font-bold text-emerald-950">
                  +{formatNaira(lastPayout)} credited
                </span>
              ) : (
                <StatusPill status="HELD" />
              )}
            </div>
            <div className="my-4">
              <p className="tabular text-4xl font-extrabold tracking-tight sm:text-5xl">
                {formatNaira(walletBalance)}
              </p>
              <p className="mt-2 text-sm text-emerald-200/85">
                Instant escrow release on 4-digit check-out OTP verification.
              </p>
            </div>
            <div className="border-t border-emerald-800/80 pt-3 text-[13px] text-emerald-200/80">
              Zero withdrawal delays · Settled via Novac
            </div>
          </div>
        </section>

        {banner && (
          <div
            role="status"
            className="enter-fade mt-6 rounded-2xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-950"
          >
            {banner}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* My Active Shifts */}
        <section id="my-shifts" className="mt-10 scroll-mt-6">
          <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950">My Active Shifts</h2>
          <p className="mt-1 text-sm text-slate-600">
            Enter the vendor&apos;s 4-digit Check-In OTP when you arrive and Check-Out OTP when you finish.
          </p>

          {assignments.length === 0 ? (
            <div className="mt-4 rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <p className="text-base font-semibold text-slate-800">You haven&apos;t claimed any shifts yet.</p>
              <p className="mt-1 text-sm text-slate-500">
                Pick an escrow-funded convocation shift from the marketplace below to reserve your slot.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-5 lg:grid-cols-2">
              {assignments.map((a) => {
                const isConfirmed = a.status === "CONFIRMED";
                const isCheckedIn = a.status === "CHECKED_IN";
                const isCompleted = a.status === "COMPLETED";
                const otpVal = otpInputs[a.id] ?? "";
                const otpErr = otpErrors[a.id] ?? null;
                const busy = otpBusyId === a.id;

                return (
                  <article
                    key={a.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{a.title}</h3>
                          <p className="mt-0.5 text-sm font-medium text-slate-600">{a.campus_location}</p>
                        </div>
                        <StatusPill status={a.status} />
                      </div>
                      <p className="mt-1.5 text-sm text-slate-500">
                        {formatTimeRange(a.start_time, a.end_time)}
                      </p>
                      <p className="tabular mt-4 text-xl font-extrabold text-emerald-950">
                        {formatNaira(a.pay_per_student)}{" "}
                        <span className="text-sm font-medium text-slate-500">escrow payout</span>
                      </p>
                    </div>

                    {(isConfirmed || isCheckedIn) && (
                      <div className="mt-5 rounded-2xl bg-stone-50 p-4 ring-1 ring-slate-200/80">
                        <label
                          htmlFor={`otp-${a.id}`}
                          className="block text-sm font-bold text-emerald-950"
                        >
                          {isConfirmed ? "Enter 4-digit Check-In OTP" : "Enter 4-digit Check-Out OTP"}
                        </label>
                        <div className="mt-2 flex gap-2.5">
                          <input
                            id={`otp-${a.id}`}
                            inputMode="numeric"
                            maxLength={4}
                            value={otpVal}
                            onChange={(e) => {
                              const digits = e.target.value.replace(/\D/g, "").slice(0, 4);
                              setOtpInputs((prev) => ({ ...prev, [a.id]: digits }));
                              setOtpErrors((prev) => ({ ...prev, [a.id]: null }));
                            }}
                            placeholder="0000"
                            className="tabular w-28 rounded-xl border border-slate-300 bg-white px-3 py-2 text-center text-lg font-extrabold tracking-widest text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-100"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleOtpSubmit(a, isConfirmed ? "checkin" : "checkout")}
                            className={`pressable flex-1 rounded-xl px-4 py-2 text-sm font-bold text-white disabled:opacity-50 ${
                              isConfirmed
                                ? "bg-emerald-900 hover:bg-emerald-800"
                                : "bg-emerald-600 hover:bg-emerald-500"
                            }`}
                          >
                            {busy
                              ? "Verifying..."
                              : isConfirmed
                                ? "Verify Check-In"
                                : `Check Out & Receive ${formatNaira(a.pay_per_student)}`}
                          </button>
                        </div>
                        {otpErr && (
                          <p role="alert" className="mt-2 text-sm text-red-600">
                            {otpErr}
                          </p>
                        )}
                      </div>
                    )}

                    {isCompleted && (
                      <div className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                        Paid {formatNaira(a.pay_per_student)} to your wallet · Attendance verified
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Available Convocation Shifts Marketplace */}
        <section id="marketplace" className="mt-12 scroll-mt-6">
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950">
                Available Convocation Shifts
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Escrow-backed campus opportunities ready for immediate claiming.
              </p>
            </div>
            <span className="tabular text-sm font-semibold text-slate-500">
              {marketplaceShifts.length} funded open
            </span>
          </div>

          {marketplaceShifts.length === 0 ? (
            <div className="mt-5 rounded-3xl border border-slate-200 bg-white p-10 text-center text-base text-slate-500">
              No funded shifts are open right now. Check back soon!
            </div>
          ) : (
            <div className="mt-5 grid gap-5 md:grid-cols-2">
              {marketplaceShifts.map((shift) => {
                const filled = shift.slots_filled ?? 0;
                const remaining = Math.max(0, shift.slots_total - filled);
                const isFull = remaining === 0;
                const alreadyClaimed = claimedShiftIds.has(shift.id);
                const pct =
                  shift.slots_total > 0 ? Math.min(100, Math.round((filled / shift.slots_total) * 100)) : 0;
                const isClaiming = claimingId === shift.id;

                return (
                  <article
                    key={shift.id}
                    className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-slate-900">{shift.title}</h3>
                          <p className="mt-0.5 text-sm font-medium text-slate-600">{shift.campus_location}</p>
                        </div>
                        <StatusPill status={isFull ? "FULL" : shift.status} />
                      </div>

                      {shift.description && (
                        <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{shift.description}</p>
                      )}

                      <p className="mt-2.5 text-sm text-slate-500">
                        {formatTimeRange(shift.start_time, shift.end_time)}
                      </p>

                      <div className="mt-5 flex items-baseline justify-between border-t border-slate-100 pt-4">
                        <div>
                          <p className="text-[13px] text-slate-500">Student payout</p>
                          <p className="tabular text-2xl font-extrabold text-emerald-950">
                            {formatNaira(shift.pay_per_student)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[13px] text-slate-500">Remaining slots</p>
                          <p className="tabular text-sm font-bold text-slate-800">
                            {remaining} of {shift.slots_total} left
                          </p>
                        </div>
                      </div>

                      <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            isFull ? "bg-slate-400" : "bg-emerald-500"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyClaimed || isFull || isClaiming}
                      onClick={() => handleClaim(shift.id)}
                      className={`pressable mt-5 w-full rounded-xl py-3 text-sm font-bold ${
                        alreadyClaimed
                          ? "bg-emerald-50 text-emerald-900 ring-1 ring-inset ring-emerald-200"
                          : isFull
                            ? "bg-slate-100 text-slate-400"
                            : "bg-emerald-900 text-white hover:bg-emerald-800"
                      }`}
                    >
                      {alreadyClaimed
                        ? "Slot claimed ✓"
                        : isFull
                          ? "Shift full"
                          : isClaiming
                            ? "Claiming slot..."
                            : "Claim Slot"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
