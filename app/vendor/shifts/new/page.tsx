"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiCreateShift, getUser, saveCheckoutUrl, User } from "@/lib/api";
import { computeEscrow, FieldErrors, MAX_SLOTS, MIN_PAY_PER_STUDENT, MIN_SLOTS, validateShift } from "@/lib/validation";
import { formatNaira } from "@/lib/format";
import { AppHeader } from "@/app/_components/AppHeader";
import { Field, inputClass, inputStateClass } from "@/app/_components/Field";
import { StatusPill } from "@/app/_components/StatusPill";

export default function CreateShiftPage() {
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState<User | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [campusLocation, setCampusLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [payPerStudent, setPayPerStudent] = useState("4000");
  const [slotsTotal, setSlotsTotal] = useState("10");

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);

  useEffect(() => {
    const u = getUser();
    setUser(u);
    setMounted(true);
    if (u && u.role === "STUDENT") {
      router.replace("/student");
    }
  }, [router]);

  function toIso(value: string): string {
    const d = new Date(value);
    return isNaN(d.getTime()) ? "" : d.toISOString();
  }

  const parsedPay = Number(payPerStudent);
  const parsedSlots = Number(slotsTotal);
  const escrow = computeEscrow(
    Number.isFinite(parsedPay) && parsedPay > 0 ? parsedPay : 0,
    Number.isFinite(parsedSlots) && parsedSlots > 0 ? parsedSlots : 0
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!user) return setError("Please sign in as a vendor first.");

    const startIso = toIso(startTime);
    const endIso = toIso(endTime);
    const errors = validateShift({
      title,
      campus_location: campusLocation,
      start_time: startIso,
      end_time: endIso,
      pay_per_student: parsedPay,
      slots_total: parsedSlots,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      const data = await apiCreateShift({
        vendor_id: user.id,
        title: title.trim(),
        description: description.trim(),
        campus_location: campusLocation.trim(),
        start_time: startIso,
        end_time: endIso,
        pay_per_student: parsedPay,
        slots_total: parsedSlots,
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

  function openCheckout() {
    if (!checkoutUrl) return;
    if (checkoutUrl.startsWith("/")) {
      router.push(checkoutUrl);
    } else {
      window.open(checkoutUrl, "_blank");
    }
  }

  if (!mounted || (user && user.role === "STUDENT")) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <AppHeader />
        <main className="mx-auto max-w-6xl px-4 py-12 text-sm text-[#1A1D2E]/60 sm:px-6">Loading...</main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F9FAFB]">
        <AppHeader />
        <main className="mx-auto flex max-w-md flex-col items-center px-4 py-20 text-center">
          <div className="w-full rounded-[48px] bg-white p-9 shadow-[0_14px_40px_-14px_rgba(26,29,46,0.08)]">
            <h1 className="text-2xl font-extrabold text-[#1A1D2E]">Sign in to post a shift</h1>
            <p className="mt-2 text-base text-[#1A1D2E]/65">
              You need a vendor account to create shifts and fund Novac escrow.
            </p>
            <Link
              href="/auth"
              className="btn-laguna mt-6 inline-flex w-full justify-center px-5 py-3.5 text-base"
            >
              Go to login
            </Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <AppHeader
        name={user.full_name}
        roleLabel="Verified Event Vendor"
        links={[
          { href: "/vendor", label: "Overview" },
          { href: "/vendor/shifts/new", label: "Post shift" },
        ]}
      />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1D2E]">Post a Convocation Shift</h1>
            <p className="mt-1 text-base text-[#1A1D2E]/65">
              Define the role, schedule, and student pay. Funds lock in Novac escrow until check-out OTP verification.
            </p>
          </div>
          <Link
            href="/vendor"
            className="btn-tonal self-start px-5 py-2.5 text-sm font-semibold sm:self-auto"
          >
             Back to dashboard
          </Link>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="space-y-5 rounded-[48px] bg-white p-8 shadow-[0_14px_40px_-14px_rgba(26,29,46,0.08)] sm:p-10 lg:col-span-7"
          >
            <Field label="Shift title" htmlFor="shift-title" error={fieldErrors.title} hint="At least 5 characters">
              <input
                id="shift-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Convocation Canopy & Chair Setup"
                required
                className={`${inputClass} ${inputStateClass(fieldErrors.title, title.trim().length >= 5)}`}
              />
            </Field>

            <Field label="Role description (optional)" htmlFor="shift-desc">
              <textarea
                id="shift-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What students will do on site, dress code, or reporting contact."
                className={`block w-full rounded-[28px] border-0 bg-[#F4F7F9] px-5 py-3.5 text-base text-[#1A1D2E] placeholder:text-[#1A1D2E]/40 transition-all duration-200 focus:bg-white focus:outline-none focus:ring-4 ${inputStateClass()}`}
              />
            </Field>

            <Field label="Campus location" htmlFor="shift-location" error={fieldErrors.campus_location}>
              <input
                id="shift-location"
                value={campusLocation}
                onChange={(e) => setCampusLocation(e.target.value)}
                placeholder="Oduduwa Hall Car Park, OAU"
                required
                className={`${inputClass} ${inputStateClass(fieldErrors.campus_location, campusLocation.trim().length > 0)}`}
              />
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Start time" htmlFor="shift-start" error={fieldErrors.start_time}>
                <input
                  id="shift-start"
                  type="datetime-local"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  className={`${inputClass} ${inputStateClass(fieldErrors.start_time)}`}
                />
              </Field>
              <Field label="End time" htmlFor="shift-end" error={fieldErrors.end_time}>
                <input
                  id="shift-end"
                  type="datetime-local"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  className={`${inputClass} ${inputStateClass(fieldErrors.end_time)}`}
                />
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label="Pay per student (₦)"
                htmlFor="shift-pay"
                error={fieldErrors.pay_per_student}
                hint={`Minimum ₦${MIN_PAY_PER_STUDENT.toLocaleString("en-NG")}`}
              >
                <input
                  id="shift-pay"
                  type="number"
                  min={MIN_PAY_PER_STUDENT}
                  step="100"
                  value={payPerStudent}
                  onChange={(e) => setPayPerStudent(e.target.value)}
                  required
                  className={`${inputClass} tabular ${inputStateClass(fieldErrors.pay_per_student)}`}
                />
              </Field>

              <Field
                label="Total student slots"
                htmlFor="shift-slots"
                error={fieldErrors.slots_total}
                hint={`${MIN_SLOTS} to ${MAX_SLOTS} students`}
              >
                <input
                  id="shift-slots"
                  type="number"
                  min={MIN_SLOTS}
                  max={MAX_SLOTS}
                  step="1"
                  value={slotsTotal}
                  onChange={(e) => setSlotsTotal(e.target.value)}
                  required
                  className={`${inputClass} tabular ${inputStateClass(fieldErrors.slots_total)}`}
                />
              </Field>
            </div>

            {error && (
              <div role="alert" className="rounded-full bg-red-50 px-5 py-3 text-center text-sm font-semibold text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="btn-laguna w-full py-3.5 text-base disabled:opacity-50"
            >
              {busy ? "Creating shift & escrow session..." : "Create shift & proceed to Novac"}
            </button>
          </form>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-[48px] bg-[#1A1D2E] p-8 text-[#F9FAFB] shadow-[0_16px_40px_-14px_rgba(26,29,46,0.25)]">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#7DE2DF]">
                  Live Novac Escrow
                </span>
                <StatusPill status="HELD" />
              </div>
              <p className="mt-3 text-sm text-[#F9FAFB]/75">
                Calculated automatically from student pay and headcount.
              </p>

              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
                  <dt className="text-[#F9FAFB]/75">
                    Workers ({Number.isFinite(parsedSlots) && parsedSlots > 0 ? parsedSlots : 0} ×{" "}
                    {formatNaira(Number.isFinite(parsedPay) && parsedPay > 0 ? parsedPay : 0)})
                  </dt>
                  <dd className="tabular font-bold text-[#F9FAFB]">{formatNaira(escrow.workerSubtotal)}</dd>
                </div>
                <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
                  <dt className="text-[#F9FAFB]/75">Platform Fee (10%)</dt>
                  <dd className="tabular font-bold text-[#7DE2DF]">{formatNaira(escrow.platformFee)}</dd>
                </div>
                <div className="flex items-baseline justify-between rounded-full bg-white/10 px-5 py-4">
                  <dt className="text-sm font-bold text-[#7DE2DF]">Total Checkout</dt>
                  <dd className="tabular text-2xl font-extrabold tracking-tight text-[#F9FAFB]">
                    {formatNaira(escrow.total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-xs leading-relaxed text-[#F9FAFB]/70">
                4-digit check-in and check-out OTPs are generated immediately. Each student&apos;s pay is deducted from escrow and credited to their wallet the instant they submit your check-out OTP.
              </p>
            </div>

            {createdId && checkoutUrl && (
              <div className="enter-fade rounded-[48px] bg-[#7DE2DF]/25 p-8 text-center">
                <p className="text-lg font-extrabold text-[#1A1D2E]">Shift draft created</p>
                <p className="mt-1 text-sm text-[#1A1D2E]/75">
                  Lock <strong>{formatNaira(escrow.total)}</strong> via Novac to publish this shift to verified OAU students.
                </p>
                <button
                  type="button"
                  onClick={openCheckout}
                  className="btn-dark mt-5 w-full py-3.5 text-sm"
                >
                  Open Novac checkout ({formatNaira(escrow.total)}) 
                </button>
                <Link
                  href="/vendor"
                  className="mt-3 block text-center text-sm font-bold text-[#35ACBE] hover:text-[#1A1D2E]"
                >
                  Return to vendor dashboard
                </Link>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}