"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { apiCreateShift, getUser, saveCheckoutUrl, User } from "@/lib/api";
import { computeEscrow, FieldErrors, MAX_SLOTS, MIN_PAY_PER_STUDENT, MIN_SLOTS, validateShift } from "@/lib/validation";
import { formatNaira } from "@/lib/format";
import { AppHeader } from "@/app/_components/AppHeader";
import { AppFooter } from "@/app/_components/AppFooter";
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
    if (!user) return setError("Please log in with a business account first.");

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
            <h1 className="text-2xl font-extrabold text-[#1A1D2E]">Log in to post a job</h1>
            <p className="mt-2 text-base text-[#1A1D2E]/65">
              You need a business account to post jobs.
            </p>
            <Link
              href="/auth"
              className="btn-laguna mt-6 inline-flex w-full justify-center px-5 py-3.5 text-base"
            >
              Go to log in
            </Link>
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      <AppHeader
        name={user.full_name}
        roleLabel="Business"
        links={[
          { href: "/vendor", label: "My jobs" },
          { href: "/vendor/shifts/new", label: "Post a job" },
        ]}
      />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#1A1D2E]">Post a job</h1>
            <p className="mt-1 text-base text-[#1A1D2E]/65">
              Say what the job is, when it happens and what each student earns. You pay once and we hold the money safely until the work is done.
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
            className="space-y-5 rounded-[32px] bg-white p-6 shadow-[0_14px_40px_-14px_rgba(26,29,46,0.08)] sm:rounded-[44px] sm:p-10 lg:col-span-7"
          >
            <Field label="Job title" htmlFor="shift-title" error={fieldErrors.title} hint="At least 5 characters">
              <input
                id="shift-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Event Canopy & Chair Setup"
                required
                className={`${inputClass} ${inputStateClass(fieldErrors.title, title.trim().length >= 5)}`}
              />
            </Field>

            <Field label="Job details (optional)" htmlFor="shift-desc">
              <textarea
                id="shift-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What will students do? Anything to wear or bring?"
                className={`block w-full rounded-[28px] border-0 bg-[#F4F7F9] px-5 py-3.5 text-base text-[#1A1D2E] placeholder:text-[#1A1D2E]/40 transition-[background-color,box-shadow] duration-200 focus:bg-white focus:outline-none focus:ring-4 ${inputStateClass()}`}
              />
            </Field>

            <Field label="Where is it?" htmlFor="shift-location" error={fieldErrors.campus_location}>
              <input
                id="shift-location"
                value={campusLocation}
                onChange={(e) => setCampusLocation(e.target.value)}
                placeholder="Student Union Building"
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
                label="How many students?"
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
              {busy ? "Posting your job..." : "Post job and pay"}
            </button>
          </form>

          <aside className="space-y-6 lg:col-span-5">
            <div className="rounded-[32px] bg-[#1A1D2E] p-6 text-[#F9FAFB] shadow-[0_16px_40px_-14px_rgba(26,29,46,0.25)] sm:rounded-[44px] sm:p-8">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-[#7DE2DF]">
                  Money held for this job
                </span>
                <StatusPill status="HELD" />
              </div>
              <p className="mt-3 text-sm text-[#F9FAFB]/75">
                Worked out for you from the pay and number of students.
              </p>

              <dl className="mt-6 space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
                  <dt className="text-[#F9FAFB]/75">
                    Students ({Number.isFinite(parsedSlots) && parsedSlots > 0 ? parsedSlots : 0} ×{" "}
                    {formatNaira(Number.isFinite(parsedPay) && parsedPay > 0 ? parsedPay : 0)})
                  </dt>
                  <dd className="tabular font-bold text-[#F9FAFB]">{formatNaira(escrow.workerSubtotal)}</dd>
                </div>
                <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
                  <dt className="text-[#F9FAFB]/75">CampusShift fee (10%)</dt>
                  <dd className="tabular font-bold text-[#7DE2DF]">{formatNaira(escrow.platformFee)}</dd>
                </div>
                <div className="flex items-baseline justify-between rounded-full bg-white/10 px-5 py-4">
                  <dt className="text-sm font-bold text-[#7DE2DF]">You pay in total</dt>
                  <dd className="tabular text-2xl font-extrabold tracking-tight text-[#F9FAFB]">
                    {formatNaira(escrow.total)}
                  </dd>
                </div>
              </dl>

              <p className="mt-5 text-xs leading-relaxed text-[#F9FAFB]/70">
                You get two 4-digit codes: one for when students arrive, one for when they finish. Each student is paid from the held money as soon as they enter the finish code.
              </p>
            </div>

            {createdId && checkoutUrl && (
              <div className="enter-fade rounded-[48px] bg-[#7DE2DF]/25 p-8 text-center">
                <p className="text-lg font-extrabold text-[#1A1D2E]">Job saved. One last step.</p>
                <p className="mt-1 text-sm text-[#1A1D2E]/75">
                  Pay <strong>{formatNaira(escrow.total)}</strong> so students can see and book your job.
                </p>
                <button
                  type="button"
                  onClick={openCheckout}
                  className="btn-dark mt-5 w-full py-3.5 text-sm"
                >
                  Pay now ({formatNaira(escrow.total)}) 
                </button>
                <Link
                  href="/vendor"
                  className="mt-3 block text-center text-sm font-bold text-[#35ACBE] hover:text-[#1A1D2E]"
                >
                  Back to my jobs
                </Link>
              </div>
            )}
          </aside>
        </div>
      </main>
      <AppFooter />
    </div>
  );
}