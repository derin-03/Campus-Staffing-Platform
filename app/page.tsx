import Link from "next/link";
import { Logo } from "./_components/Logo";
import { StatusPill } from "./_components/StatusPill";

const PILLARS = [
  {
    title: "Escrow Protected",
    body: "Vendors fund pay plus a 10% fee through Novac before a single slot opens, so every shift on the feed is already paid for.",
  },
  {
    title: "4-Digit OTP Handshake",
    body: "Students check in and out with codes the vendor shares on site. No code, no payout.",
  },
  {
    title: "Instant Student Payouts",
    body: "The wallet is credited the moment the check-out code is accepted. No invoices, no chasing.",
  },
];

const VENDOR_STEPS = [
  "Post the shift with pay per student and the number of slots.",
  "Lock the pay plus a 10% platform fee in Novac escrow.",
  "Share the check-in and check-out codes on the day.",
];

const STUDENT_STEPS = [
  "Register with your OAU matric number.",
  "Claim a slot from the feed of funded shifts.",
  "Enter the vendor's codes on site and get paid on check-out.",
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(16,185,129,0.28),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:56px_56px]"
        />

        <header className="relative mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          <Logo tone="light" />
          <Link
            href="/auth"
            className="text-sm font-semibold text-emerald-100 transition-colors duration-150 hover:text-white"
          >
            Sign in
          </Link>
        </header>

        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-14 text-center sm:pt-24">
          <h1 className="mx-auto max-w-5xl text-[clamp(2.75rem,7vw,6rem)] font-extrabold leading-[0.95] tracking-[-0.045em]">
            Verified OAU students on demand.
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-emerald-100/90 sm:text-xl">
            Escrow-backed payouts via Novac.
          </p>
          <Link
            href="/auth?mode=register"
            className="mt-10 inline-flex items-center gap-2 rounded-full bg-emerald-400 px-7 py-3.5 text-base font-bold text-emerald-950 transition-colors duration-150 hover:bg-emerald-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50"
          >
            Get started
            <span aria-hidden="true">→</span>
          </Link>

          {/* Product preview: one shift moving from funded, to OTP handshake, to payout */}
          <div className="mx-auto mt-16 max-w-4xl overflow-hidden rounded-3xl bg-white text-left text-slate-900 shadow-2xl shadow-emerald-950/50 ring-1 ring-white/10">
            <div className="grid divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
              <div className="p-6">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">Oduduwa Hall Car Park</p>
                  <StatusPill status="FUNDED_OPEN" />
                </div>
                <p className="mt-3 text-lg font-bold leading-snug">Convocation Canopy &amp; Chair Setup</p>
                <p className="mt-1 text-sm text-slate-500">Tue, 8:00 AM to 2:00 PM</p>
                <p className="tabular mt-5 text-2xl font-extrabold text-emerald-900">
                  ₦4,000 <span className="text-sm font-medium text-slate-500">per student</span>
                </p>
              </div>
              <div className="bg-stone-50 p-6">
                <p className="text-sm font-medium text-slate-500">On-site check-in code</p>
                <div className="mt-4 flex gap-2" aria-label="Example code 7145">
                  {["7", "1", "4", "5"].map((d, i) => (
                    <span
                      key={i}
                      className="tabular flex h-14 w-12 items-center justify-center rounded-xl bg-emerald-950 text-2xl font-extrabold text-white"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm text-slate-600">The vendor reads it out, the student enters it.</p>
              </div>
              <div className="p-6">
                <p className="text-sm font-medium text-slate-500">Student wallet</p>
                <p className="tabular mt-3 text-4xl font-extrabold tracking-tight text-emerald-950">₦4,000</p>
                <p className="mt-2 text-sm font-semibold text-emerald-700">+₦4,000 credited on check-out</p>
                <div className="mt-5">
                  <StatusPill status="COMPLETED" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-14 md:grid-cols-3">
          {PILLARS.map((p) => (
            <div key={p.title} className="flex gap-4">
              <span aria-hidden="true" className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500" />
              <div>
                <h2 className="text-lg font-bold text-emerald-950">{p.title}</h2>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{p.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="max-w-2xl text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
          Built for both sides of convocation week
        </h2>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col rounded-3xl bg-emerald-900 p-8 text-white sm:p-10">
            <h3 className="text-2xl font-bold">For vendors</h3>
            <p className="mt-3 max-w-md text-base text-emerald-100/90">
              Get verified hands on site for setup, ushering and catering, with one Novac payment.
            </p>
            <ol className="mt-8 space-y-4">
              {VENDOR_STEPS.map((step, i) => (
                <li key={step} className="flex gap-4 text-base">
                  <span className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-sm font-bold text-emerald-950">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-emerald-50">{step}</span>
                </li>
              ))}
            </ol>
            <Link
              href="/auth?mode=register&role=VENDOR"
              className="mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-bold text-emerald-950 transition-colors duration-150 hover:bg-emerald-50"
            >
              Post a shift <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-8 sm:p-10">
            <h3 className="text-2xl font-bold text-emerald-950">For students</h3>
            <p className="mt-3 max-w-md text-base text-slate-600">
              Claim paid campus shifts that are funded before you show up.
            </p>
            <ol className="mt-8 space-y-4">
              {STUDENT_STEPS.map((step, i) => (
                <li key={step} className="flex gap-4 text-base">
                  <span className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-900">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 text-slate-700">{step}</span>
                </li>
              ))}
            </ol>
            <Link
              href="/auth?mode=register&role=STUDENT"
              className="mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 text-base font-bold text-white transition-colors duration-150 hover:bg-emerald-800"
            >
              Find shifts <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="text-sm text-slate-500">
            Payments held in Novac escrow. Built for Obafemi Awolowo University, Ile-Ife.
          </p>
        </div>
      </footer>
    </main>
  );
}
