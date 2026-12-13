"use client";

import { useState } from "react";
import Link from "next/link";
import { apiCreateShift, getUser, saveCheckoutUrl } from "@/lib/api";

export default function CreateShiftPage() {
  const user = typeof window !== "undefined" ? getUser() : null;
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [campusLocation, setCampusLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [payPerStudent, setPayPerStudent] = useState("");
  const [slotsTotal, setSlotsTotal] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  function toIso(value: string): string {
    return new Date(value).toISOString();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user) return setError("Please sign in as a vendor first.");
    if (!title.trim()) return setError("Title is required.");
    if (!campusLocation.trim()) return setError("Campus location is required.");
    if (!startTime || !endTime) return setError("Select start and end times.");
    if (new Date(endTime) <= new Date(startTime)) return setError("End time must be after start time.");
    const pay = Number(payPerStudent);
    const slots = Number(slotsTotal);
    if (!Number.isFinite(pay) || pay < 0) return setError("Pay per student must be a non-negative number.");
    if (!Number.isInteger(slots) || slots < 1) return setError("Slots total must be at least 1.");

    setBusy(true);
    try {
      const data = await apiCreateShift({
        vendor_id: user.id,
        title: title.trim(),
        description: description.trim(),
        campus_location: campusLocation.trim(),
        start_time: toIso(startTime),
        end_time: toIso(endTime),
        pay_per_student: pay,
        slots_total: slots,
      });
      const id = data.shift?.id ?? data.shift_id ?? null;
      if (id && data.checkout_url) {
        saveCheckoutUrl(id, data.checkout_url);
        setCheckoutUrl(data.checkout_url);
      }
      if (id) setCreatedId(id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create shift");
    } finally {
      setBusy(false);
    }
  }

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
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-gray-900">Post a New Shift</h1>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Title</span>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Description</span>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-gray-700">Campus location</span>
            <input
              value={campusLocation}
              onChange={(e) => setCampusLocation(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </label>
          <div className="flex gap-2">
            <label className="block flex-1">
              <span className="text-sm font-medium text-gray-700">Start time</span>
              <input
                type="datetime-local"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="block flex-1">
              <span className="text-sm font-medium text-gray-700">End time</span>
              <input
                type="datetime-local"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
          </div>
          <div className="flex gap-2">
            <label className="block flex-1">
              <span className="text-sm font-medium text-gray-700">Pay per student</span>
              <input
                type="number"
                min="0"
                step="0.01"
                value={payPerStudent}
                onChange={(e) => setPayPerStudent(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
            <label className="block flex-1">
              <span className="text-sm font-medium text-gray-700">Slots total</span>
              <input
                type="number"
                min="1"
                step="1"
                value={slotsTotal}
                onChange={(e) => setSlotsTotal(e.target.value)}
                required
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2"
              />
            </label>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={busy}
            className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white disabled:opacity-50"
          >
            {busy ? "Creating..." : "Create shift"}
          </button>
        </form>

        {createdId && checkoutUrl && (
          <div className="mt-6 rounded-lg bg-green-50 p-4 text-sm">
            <p className="font-medium text-green-800">Shift created. Novac checkout:</p>
            <button
              onClick={() => window.open(checkoutUrl, "_blank")}
              className="mt-2 w-full rounded-lg bg-green-600 py-2 font-medium text-white"
            >
              Open Novac checkout
            </button>
            <Link href="/vendor" className="mt-2 block text-center text-blue-600 underline">
              Back to vendor dashboard
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
