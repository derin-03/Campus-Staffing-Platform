"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { formatNaira } from "@/lib/format";
import { Logo } from "@/app/_components/Logo";
import { StatusPill } from "@/app/_components/StatusPill";

interface CheckoutDetails {
  reference: string;
  escrow_status: string;
  worker_pay_total: number;
  platform_fee: number;
  total_amount: number;
  shift_id: string;
  title: string;
  campus_location: string;
  pay_per_student: number;
  slots_total: number;
  shift_status: string;
}

function MockNovacContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reference = searchParams.get("reference") ?? "";
  const shiftId = searchParams.get("shift_id") ?? "";

  const [details, setDetails] = useState<CheckoutDetails | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reference && !shiftId) return;
    const qs = reference
      ? `reference=${encodeURIComponent(reference)}`
      : `shift_id=${encodeURIComponent(shiftId)}`;
    fetch(`/api/payments/novac/webhook?${qs}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && !data.error) {
          setDetails(data as CheckoutDetails);
          if (data.shift_status === "FUNDED_OPEN") setDone(true);
        }
      })
      .catch(() => {});
  }, [reference, shiftId]);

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
      setTimeout(() => {
        router.push("/vendor");
      }, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Payment confirmation failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-stone-50 p-4">
      <div className="mb-6">
        <Logo />
      </div>

      <div className="enter-fade w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
        <div className="bg-emerald-950 p-6 text-white">
          <div className="flex items-center justify-between gap-2">
            <p className="text-sm font-medium text-emerald-200">Novac Escrow Checkout</p>
            <StatusPill status={done ? "HELD" : "DRAFT"} />
          </div>
          <p className="tabular mt-3 text-3xl font-extrabold tracking-tight">
            {details ? formatNaira(details.total_amount) : "Escrow Payment"}
          </p>
          {details && (
            <p className="mt-1 text-sm text-emerald-200/85">
              {details.title} · {details.campus_location}
            </p>
          )}
        </div>

        <div className="p-6">
          {details ? (
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between text-slate-600">
                <dt>
                  Worker escrow pool ({details.slots_total} × {formatNaira(details.pay_per_student)})
                </dt>
                <dd className="tabular font-bold text-slate-900">{formatNaira(details.worker_pay_total)}</dd>
              </div>
              <div className="flex justify-between text-slate-600">
                <dt>Platform escrow fee (10%)</dt>
                <dd className="tabular font-bold text-slate-900">{formatNaira(details.platform_fee)}</dd>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-base font-extrabold text-emerald-950">
                <dt>Total due now</dt>
                <dd className="tabular">{formatNaira(details.total_amount)}</dd>
              </div>
            </dl>
          ) : (
            <div className="space-y-1 rounded-xl bg-stone-50 p-3.5 text-sm text-slate-700">
              <p>
                <span className="font-semibold">Reference:</span> {reference || "—"}
              </p>
              <p>
                <span className="font-semibold">Shift ID:</span> {shiftId || "—"}
              </p>
            </div>
          )}

          {error && (
            <div role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          {done ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-center">
              <p className="text-base font-bold text-emerald-950">
                Escrow locked! Shift is now live for OAU students.
              </p>
              <p className="mt-1 text-sm text-emerald-800">Redirecting to your Vendor Dashboard...</p>
              <Link
                href="/vendor"
                className="pressable mt-3 inline-flex rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                Go to Vendor Dashboard →
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              disabled={busy || (!reference && !shiftId)}
              className="pressable mt-6 w-full rounded-xl bg-emerald-600 py-3.5 text-base font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              {busy
                ? "Locking funds in escrow..."
                : details
                  ? `Confirm Novac Payment (${formatNaira(details.total_amount)})`
                  : "Confirm Novac Payment"}
            </button>
          )}

          <p className="mt-4 text-center text-[13px] text-slate-500">
            Funds stay held until each student checks out with your 4-digit OTP.
          </p>
        </div>
      </div>
    </main>
  );
}

export default function MockNovacCheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-stone-50 p-4 text-sm text-slate-500">
          Loading checkout...
        </main>
      }
    >
      <MockNovacContent />
    </Suspense>
  );
}
