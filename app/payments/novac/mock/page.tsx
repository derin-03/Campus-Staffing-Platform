"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function MockNovacContent() {
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? "";
  const shiftId = searchParams.get("shift_id") ?? "";
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleConfirm() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/payments/novac/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, shift_id: shiftId }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `Payment confirmation failed (${res.status})`);
      }
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment confirmation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow">
        <h1 className="text-xl font-bold text-gray-900">Novac Escrow Checkout</h1>
        <p className="mt-1 text-sm text-gray-500">Mock payment gateway for hackathon demo</p>

        <div className="mt-4 rounded-lg bg-gray-50 p-3 text-sm text-gray-700 space-y-1">
          <p><span className="font-medium">Reference:</span> {reference || "—"}</p>
          <p><span className="font-medium">Shift ID:</span> {shiftId || "—"}</p>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        {done ? (
          <div className="mt-6 rounded-lg bg-green-50 p-4 text-center">
            <p className="font-medium text-green-800">Payment confirmed! Shift is now FUNDED_OPEN.</p>
            <Link href="/vendor" className="mt-3 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white">
              Back to Vendor Dashboard
            </Link>
          </div>
        ) : (
          <button
            onClick={handleConfirm}
            disabled={busy || (!reference && !shiftId)}
            className="mt-6 w-full rounded-lg bg-green-600 py-2.5 font-medium text-white disabled:opacity-50"
          >
            {busy ? "Confirming..." : "Confirm Novac Payment"}
          </button>
        )}
      </div>
    </main>
  );
}

export default function MockNovacCheckoutPage() {
  return (
    <Suspense fallback={<main className="flex min-h-screen items-center justify-center bg-gray-100 p-4">Loading checkout...</main>}>
      <MockNovacContent />
    </Suspense>
  );
}
