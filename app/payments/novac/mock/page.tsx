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
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F9FAFB] p-4">
      <div className="mb-6">
        <Logo tone="dark" />
      </div>

      <div className="enter-fade w-full max-w-md overflow-hidden rounded-[32px] bg-white shadow-[0_18px_48px_-14px_rgba(26,29,46,0.1)] sm:rounded-[44px]">
        <div className="bg-[#1A1D2E] p-6 text-[#F9FAFB] sm:p-8">
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#7DE2DF]">
              Novac Split Settlement
            </span>
            <StatusPill status={done ? "HELD" : "DRAFT"} />
          </div>
          <p className="tabular mt-4 text-4xl font-extrabold tracking-tight">
            {details ? formatNaira(details.total_amount) : "Job Payment"}
          </p>
          {details && (
            <p className="mt-1.5 text-sm text-[#F9FAFB]/75">
              {details.title} · {details.campus_location}
            </p>
          )}
        </div>

        <div className="p-6 sm:p-8">
          {details ? (
            <dl className="space-y-3 text-sm">
              <div className="flex justify-between text-[#1A1D2E]/70">
                <dt>
                  Money for the workers ({details.slots_total} × {formatNaira(details.pay_per_student)})
                </dt>
                <dd className="tabular font-bold text-[#1A1D2E]">{formatNaira(details.worker_pay_total)}</dd>
              </div>
              <div className="flex justify-between text-[#1A1D2E]/70">
                <dt>CampusShift fee (10%)</dt>
                <dd className="tabular font-bold text-[#35ACBE]">{formatNaira(details.platform_fee)}</dd>
              </div>
              <div className="mt-3 flex justify-between rounded-full bg-[#F4F7F9] px-5 py-3 text-base font-extrabold text-[#1A1D2E]">
                <dt>Total due now</dt>
                <dd className="tabular">{formatNaira(details.total_amount)}</dd>
              </div>
            </dl>
          ) : (
            <div className="space-y-2 rounded-[28px] bg-[#F4F7F9] p-5 text-sm text-[#1A1D2E]/80">
              <p>
                <span className="font-bold text-[#1A1D2E]">Reference:</span> {reference || "—"}
              </p>
              <p>
                <span className="font-bold text-[#1A1D2E]">Job ID:</span> {shiftId || "-"}
              </p>
            </div>
          )}

          {error && (
            <div role="alert" className="mt-4 rounded-full bg-red-50 px-5 py-3 text-center text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {done ? (
            <div className="mt-6 rounded-[36px] bg-[#7DE2DF]/25 p-6 text-center">
              <p className="text-base font-extrabold text-[#1A1D2E]">
                Payment received! Your job is now live for students.
              </p>
              <p className="mt-1 text-sm text-[#1A1D2E]/70">Taking you to your jobs...</p>
              <Link
                href="/vendor"
                className="btn-dark mt-4 inline-flex px-6 py-2.5 text-sm"
              >
                Go to my jobs 
              </Link>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleConfirm}
              disabled={busy || (!reference && !shiftId)}
              className="btn-laguna mt-6 w-full py-3.5 text-base disabled:opacity-50"
            >
              {busy
                ? "Paying now..."
                : details
                  ? `Pay ${formatNaira(details.total_amount)}`
                  : "Pay now"}
            </button>
          )}

          <p className="mt-4 text-center text-[13px] text-[#1A1D2E]/55">
            Powered by Novac Split Settlement: 10% CampusShift fee splits automatically while student pay stays held safely until each student finishes.
          </p>
        </div>
      </div>
      <p className="mt-6 text-xs font-semibold text-[#1A1D2E]/45">
        CampusShift · Built by <span className="text-[#35ACBE]">Team Xception</span>
      </p>
    </main>
  );
}

export default function MockNovacCheckoutPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#F9FAFB] p-4 text-sm text-[#1A1D2E]/60">
          Loading checkout...
        </main>
      }
    >
      <MockNovacContent />
    </Suspense>
  );
}