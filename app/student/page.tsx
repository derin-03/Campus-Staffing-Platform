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
import { AppFooter } from "@/app/_components/AppFooter";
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
      setBanner("Spot booked! Ask the business for the 4-digit start code when you arrive.");
      await loadAll(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book this gig");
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
        setBanner(`You're checked in to "${assignment.title}". Enter the finish code when your job ends.`);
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
          `Paid! ${formatNaira(res.paid_amount ?? assignment.pay_per_student)} was added straight to your wallet.`
        );
        await loadAll(user);
      }
    } catch (err) {
      setOtpErrors((prev) => ({
        ...prev,
        [assignment.id]: err instanceof Error ? err.message : "Code check failed",
      }));
    } finally {
      setOtpBusyId(null);
    }
  }

  if (!mounted || (user && user.role === "VENDOR")) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-12 text-sm text-[#1A1D2E]/60 sm:px-6">
          Loading workspace...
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
            <h1 className="text-2xl font-extrabold text-[#1A1D2E]">Log in to find gigs</h1>
            <p className="mt-2 text-base text-[#1A1D2E]/65">
              Log in or sign up to book paid jobs and get paid the moment you finish.
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/auth"
                className="btn-laguna inline-flex w-full justify-center px-5 py-3.5 text-base"
              >
                Log in
              </Link>
              <Link
                href="/auth?mode=register&role=STUDENT"
                className="btn-tonal inline-flex w-full justify-center px-5 py-3 text-sm"
              >
                New here? Create a student account
              </Link>
            </div>
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  const displayName = profile?.full_name ?? user.full_name;
  const matricNumber = profile?.matric_number ?? user.matric_number ?? "Student";
  const walletBalance = profile?.wallet_balance ?? Number(user.wallet_balance ?? 0);
  const claimedShiftIds = new Set(assignments.map((a) => a.shift_id));
  const completedCount = assignments.filter((a) => a.status === "COMPLETED").length;
  const marketplaceShifts = shifts.filter((s) => s.status === "FUNDED_OPEN");

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <AppHeader
        name={displayName}
        roleLabel={`Student · ${matricNumber}`}
        links={[
          { href: "#my-shifts", label: "My jobs" },
          { href: "#marketplace", label: "Find jobs" },
        ]}
      />

      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {/* Top Student Identity & Live Wallet Capsule Cards */}
        <section className="enter-fade grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between rounded-[48px] bg-white p-8 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)] sm:p-9 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-2 rounded-full bg-[#7DE2DF]/30 px-4 py-1.5 text-xs font-bold text-[#1A1D2E]">
                  <span className="h-2 w-2 rounded-full bg-[#35ACBE]" aria-hidden="true" />
                  Student · {matricNumber}
                </span>
              </div>
              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1A1D2E]">
                Welcome, {displayName}
              </h1>
              <p className="mt-2 text-base text-[#1A1D2E]/65">
                Every job below is already paid for. Book a spot, enter the 4-digit code from the business when you arrive, and you are paid the moment you finish.
              </p>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3 pt-2 text-sm">
              <span className="rounded-full bg-[#F4F7F9] px-4 py-2 text-[#1A1D2E]/70">
                Booked: <strong className="tabular text-[#1A1D2E]">{assignments.length}</strong>
              </span>
              <span className="rounded-full bg-[#F4F7F9] px-4 py-2 text-[#1A1D2E]/70">
                Paid jobs: <strong className="tabular text-[#1A1D2E]">{completedCount}</strong>
              </span>
              <button
                type="button"
                onClick={() => loadAll(user)}
                disabled={loading}
                className="btn-tonal ml-auto px-4 py-2 text-sm font-semibold disabled:opacity-50"
              >
                {loading ? "Refreshing..." : "Refresh"}
              </button>
            </div>
          </div>

          <div
            key={lastPayout ? `paid-${walletBalance}` : "wallet"}
            className={`flex flex-col justify-between rounded-[48px] bg-[#1A1D2E] p-8 text-[#F9FAFB] shadow-[0_16px_40px_-14px_rgba(26,29,46,0.25)] sm:p-9 lg:col-span-5 ${
              lastPayout ? "wallet-flash" : ""
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#7DE2DF]">
                Wallet Balance (₦)
              </span>
              {lastPayout ? (
                <span className="tabular rounded-full bg-[#7DE2DF] px-3 py-1 text-xs font-extrabold text-[#1A1D2E]">
                  +{formatNaira(lastPayout)} credited
                </span>
              ) : (
                <StatusPill status="HELD" />
              )}
            </div>
            <div className="my-5">
              <p className="tabular text-4xl font-extrabold tracking-tight sm:text-5xl">
                {formatNaira(walletBalance)}
              </p>
              <p className="mt-2 text-sm text-[#F9FAFB]/75">
                Your pay lands here the moment you finish a job.
              </p>
            </div>
            <div className="rounded-full bg-white/[0.06] px-4 py-2 text-center text-xs font-medium text-[#7DE2DF]">
              Paid instantly. No waiting.
            </div>
          </div>
        </section>

        {banner && (
          <div
            role="status"
            className="enter-fade mt-6 rounded-full bg-[#7DE2DF]/30 px-6 py-3.5 text-center text-sm font-bold text-[#1A1D2E]"
          >
            {banner}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-6 rounded-full bg-red-50 px-6 py-3.5 text-center text-sm font-semibold text-red-700"
          >
            {error}
          </div>
        )}

        {/* My jobs */}
        <section id="my-shifts" className="mt-12 scroll-mt-24">
          <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1D2E]">My jobs</h2>
          <p className="mt-1 text-sm text-[#1A1D2E]/60">
            Enter the first 4-digit code when you arrive. Enter the second one when you finish.
          </p>

          {assignments.length === 0 ? (
            <div className="mt-5 rounded-[48px] bg-white p-10 text-center shadow-[0_8px_24px_-12px_rgba(26,29,46,0.05)]">
              <p className="text-base font-bold text-[#1A1D2E]">You have not booked any jobs yet.</p>
              <p className="mt-1 text-sm text-[#1A1D2E]/60">
                Pick a job from the list below to book your spot.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-6 lg:grid-cols-2">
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
                    className="flex flex-col justify-between rounded-[48px] bg-white p-8 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)]"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-[#1A1D2E]">{a.title}</h3>
                          <p className="mt-0.5 text-sm font-medium text-[#1A1D2E]/60">{a.campus_location}</p>
                        </div>
                        <StatusPill status={a.status} />
                      </div>
                      <p className="mt-2 text-sm text-[#1A1D2E]/55">
                        {formatTimeRange(a.start_time, a.end_time)}
                      </p>
                      <p className="tabular mt-4 text-2xl font-extrabold text-[#1A1D2E]">
                        {formatNaira(a.pay_per_student)}{" "}
                        <span className="text-sm font-medium text-[#35ACBE]">your pay</span>
                      </p>
                    </div>

                    {(isConfirmed || isCheckedIn) && (
                      <div className="mt-6 rounded-[36px] bg-[#F4F7F9] p-5">
                        <label
                          htmlFor={`otp-${a.id}`}
                          className="ml-2 block text-sm font-bold text-[#1A1D2E]"
                        >
                          {isConfirmed ? "Enter 4-digit start code" : "Enter 4-digit finish code"}
                        </label>
                        <div className="mt-2.5 flex gap-2.5">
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
                            className="tabular w-28 rounded-full border-0 bg-white px-4 py-2.5 text-center text-lg font-extrabold tracking-widest text-[#1A1D2E] focus:outline-none focus:ring-4 focus:ring-[#7DE2DF]/60"
                          />
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleOtpSubmit(a, isConfirmed ? "checkin" : "checkout")}
                            className={`flex-1 px-4 py-2.5 text-sm disabled:opacity-50 ${
                              isConfirmed ? "btn-dark" : "btn-laguna"
                            }`}
                          >
                            {busy
                              ? "Checking..."
                              : isConfirmed
                                ? "Start job"
                                : `Finish & get ${formatNaira(a.pay_per_student)}`}
                          </button>
                        </div>
                        {otpErr && (
                          <p role="alert" className="ml-2 mt-2 text-sm font-medium text-red-600">
                            {otpErr}
                          </p>
                        )}
                      </div>
                    )}

                    {isCompleted && (
                      <div className="mt-6 rounded-full bg-[#7DE2DF]/30 px-5 py-3 text-center text-sm font-bold text-[#1A1D2E]">
                        Paid {formatNaira(a.pay_per_student)} to your wallet · Verified
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Open Gigs Marketplace */}
        <section id="marketplace" className="mt-14 scroll-mt-24">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1D2E]">
                Open gigs
              </h2>
              <p className="mt-1 text-sm text-[#1A1D2E]/60">
                Every job below is already paid for. Pick one, book your spot, and show up.
              </p>
            </div>
            <span className="tabular rounded-full bg-[#7DE2DF]/30 px-4 py-1.5 text-xs font-bold text-[#1A1D2E]">
              {marketplaceShifts.length} open now
            </span>
          </div>

          {marketplaceShifts.length === 0 ? (
            <div className="mt-5 rounded-[48px] bg-white p-10 text-center text-base text-[#1A1D2E]/60 shadow-[0_8px_24px_-12px_rgba(26,29,46,0.05)]">
              No open gigs right now. Check back soon!
            </div>
          ) : (
            <div className="mt-5 grid gap-6 md:grid-cols-2">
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
                    className="flex flex-col justify-between rounded-[48px] bg-white p-8 shadow-[0_12px_36px_-14px_rgba(26,29,46,0.07)] transition-transform duration-300 hover:-translate-y-1"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="text-lg font-bold text-[#1A1D2E]">{shift.title}</h3>
                          <p className="mt-0.5 text-sm font-medium text-[#1A1D2E]/60">{shift.campus_location}</p>
                        </div>
                        <StatusPill status={isFull ? "FULL" : shift.status} />
                      </div>

                      {shift.description && (
                        <p className="mt-3 text-sm leading-relaxed text-[#1A1D2E]/65">{shift.description}</p>
                      )}

                      <p className="mt-3 text-sm text-[#1A1D2E]/55">
                        {formatTimeRange(shift.start_time, shift.end_time)}
                      </p>

                      <div className="mt-5 flex items-center justify-between rounded-full bg-[#F4F7F9] px-6 py-4">
                        <div>
                          <p className="text-xs font-medium text-[#1A1D2E]/55">Pay per student</p>
                          <p className="tabular text-2xl font-extrabold text-[#1A1D2E]">
                            {formatNaira(shift.pay_per_student)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-medium text-[#1A1D2E]/55">Spots left</p>
                          <p className="tabular text-sm font-bold text-[#35ACBE]">
                            {remaining} of {shift.slots_total} left
                          </p>
                        </div>
                      </div>

                      <div className="mt-3.5 h-2.5 w-full overflow-hidden rounded-full bg-[#F4F7F9]">
                        <div
                          className={`h-full rounded-full transition-[width] duration-300 ${
                            isFull ? "bg-[#1A1D2E]/25" : "bg-[#35ACBE]"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={alreadyClaimed || isFull || isClaiming}
                      onClick={() => handleClaim(shift.id)}
                      className={`mt-6 w-full py-3.5 text-sm font-bold ${
                        alreadyClaimed
                          ? "rounded-full bg-[#7DE2DF]/30 text-[#1A1D2E]"
                          : isFull
                            ? "rounded-full bg-[#F4F7F9] text-[#1A1D2E]/40"
                            : "btn-laguna"
                      }`}
                    >
                      {alreadyClaimed
                        ? "Spot booked ✓"
                        : isFull
                          ? "Full"
                          : isClaiming
                            ? "Booking..."
                            : "Book this gig"}
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>
      <AppFooter />
    </div>
  );
}