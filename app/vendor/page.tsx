"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { apiListShifts, getUser, getCheckoutUrl, Shift } from "@/lib/api";

function formatTime(value: string): string {
  const d = new Date(value);
  if (isNaN(d.getTime())) return value;
  return d.toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function VendorDashboard() {
  const [shifts, setShifts] = useState<Shift[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const user = typeof window !== "undefined" ? getUser() : null;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiListShifts();
      setShifts(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load shifts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get("reference");
    if (reference) {
      fetch(`/api/payments/novac/verify?reference=${encodeURIComponent(reference)}`)
        .catch(() => {})
        .finally(() => {
          window.history.replaceState({}, "", "/vendor");
          load();
        });
    } else {
      load();
    }
  }, [load]);

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
        <div className="w-full max-w-md rounded-xl bg-white p-6 text-center shadow">
          <p className="text-gray-700">Please sign in as a vendor.</p>
          <Link href="/auth" className="mt-4 block rounded-lg bg-blue-600 px-4 py-2 font-medium text-white">
            Go to login
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 p-4">
      <div className="mx-auto max-w-md">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-gray-900">Vendor Dashboard</h1>
          <button
            onClick={load}
            className="rounded-lg border border-gray-300 px-3 py-1 text-sm text-gray-700"
          >
            Refresh
          </button>
        </div>
        <p className="mt-1 text-sm text-gray-500">Signed in as {user.full_name}</p>

        {loading && <p className="mt-6 text-center text-gray-500">Loading shifts...</p>}
        {error && <p className="mt-6 text-center text-red-600">{error}</p>}

        {!loading && !error && shifts && shifts.length === 0 && (
          <p className="mt-6 text-center text-gray-500">No shifts yet. Create one to get started.</p>
        )}

        <div className="mt-4 space-y-4">
          {(shifts || []).map((shift) => {
            const checkoutUrl = getCheckoutUrl(shift.id);
            return (
              <div key={shift.id} className="rounded-xl bg-white p-4 shadow">
                <div className="flex items-start justify-between">
                  <h2 className="text-base font-semibold text-gray-900">{shift.title}</h2>
                  <span className="rounded-full bg-gray-200 px-2 py-0.5 text-xs text-gray-700">{shift.status ?? "UNKNOWN"}</span>
                </div>
                <p className="mt-1 text-sm text-gray-600">{shift.campus_location}</p>
                <p className="mt-1 text-sm text-gray-600">
                  {formatTime(shift.start_time)} — {formatTime(shift.end_time)}
                </p>
                <p className="mt-1 text-sm text-gray-700">
                  Pay per student: {shift.pay_per_student} · Slots: {shift.slots_filled ?? 0}/{shift.slots_total}
                </p>

                {(shift.checkin_otp || shift.checkout_otp) && (
                  <div className="mt-2 rounded-lg bg-blue-50 p-3 text-sm">
                    {shift.checkin_otp && <p>Check-in OTP: <strong className="text-lg tracking-widest">{shift.checkin_otp}</strong></p>}
                    {shift.checkout_otp && <p>Check-out OTP: <strong className="text-lg tracking-widest">{shift.checkout_otp}</strong></p>}
                  </div>
                )}

                {checkoutUrl ? (
                  <button
                    onClick={() => window.open(checkoutUrl, "_blank")}
                    className="mt-3 w-full rounded-lg bg-blue-600 py-2 text-sm font-medium text-white"
                  >
                    Open Novac checkout
                  </button>
                ) : (
                  <p className="mt-3 text-xs text-gray-400">Novac checkout link will appear after the shift is created.</p>
                )}
              </div>
            );
          })}
        </div>

        <Link
          href="/vendor/shifts/new"
          className="mt-4 block rounded-lg border border-blue-600 px-4 py-2 text-center font-medium text-blue-600"
        >
          + Create a new shift
        </Link>
      </div>
    </main>
  );
}
