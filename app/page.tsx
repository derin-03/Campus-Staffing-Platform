import Link from "next/link";
import { Logo } from "./_components/Logo";
import { StatusPill } from "./_components/StatusPill";

const FLOW_STEPS = [
  {
    step: "1",
    title: "Vendor funds the shift upfront",
    detail:
      "When a caterer or event lead posts 10 slots at ₦4,000 each, Novac locks ₦40,000 for workers plus a 10% platform fee (₦44,000 total) in escrow before a single slot opens.",
    metric: "₦44,000 locked in Novac",
  },
  {
    step: "2",
    title: "Verified OAU students claim & check in",
    detail:
      "Only students with a valid OAU matric number (e.g. CSC/2022/084) can claim open slots. At the venue, the vendor shares a private 4-digit Check-In OTP to confirm attendance.",
    metric: "4-digit on-site check-in",
  },
  {
    step: "3",
    title: "Check-out OTP triggers instant deduction",
    detail:
      "At shift end, the vendor gives the 4-digit Check-Out OTP. Entering it immediately deducts ₦4,000 from the shift's escrow balance and credits the student's wallet — leaving ₦36,000 locked for the remaining 9 workers.",
    metric: "-₦4,000 escrow → +₦4,000 wallet",
  },
];

const VENDOR_STEPS = [
  "Post your convocation shift with campus location, schedule, pay per student, and slot count.",
  "Pay once via Novac checkout to lock worker pay + 10% escrow fee and publish the shift.",
  "Read out your private 4-digit check-in and check-out OTPs on site — payouts settle automatically.",
];

const STUDENT_STEPS = [
  "Register with your 11-digit Nigerian phone number and OAU matric number.",
  "Browse pre-funded shifts around Oduduwa Hall, Amphitheatre, and campus venues and claim a slot.",
  "Enter the vendor's check-in and check-out codes on site to receive instant wallet credit.",
];

const FAQS = [
  {
    q: "Can a student see the vendor's OTP codes or switch into the vendor dashboard?",
    a: "No. Vendor and Student accounts are strictly separated. On-site OTP codes are only visible to the vendor who funded the shift, so students must physically check in and out at the venue.",
  },
  {
    q: "How is escrow money deducted when multiple students work one shift?",
    a: "Each student's check-out deducts only their individual pay_per_student from the shift's escrow pool and credits their wallet immediately. The rest of the pool stays safely held for the remaining workers.",
  },
  {
    q: "What if a shift hasn't been paid for yet?",
    a: "Unfunded shifts remain in Draft and never appear on the student marketplace. Students only ever see shifts whose funds are already held in Novac escrow.",
  },
];

export default function Home() {
  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden bg-emerald-950 text-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_0%,rgba(16,185,129,0.3),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06] [background-image:linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] [background-size:56px_56px]"
        />

        <header className="relative mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          <Logo tone="light" />
          <nav className="hidden items-center gap-7 text-sm font-medium text-emerald-100/90 md:flex">
            <a href="#how-money-moves" className="transition-colors duration-150 hover:text-white">
              How money moves
            </a>
            <a href="#roles" className="transition-colors duration-150 hover:text-white">
              Vendors &amp; Students
            </a>
            <a href="#faq" className="transition-colors duration-150 hover:text-white">
              FAQ
            </a>
          </nav>
          <div className="flex items-center gap-4">
            <Link
              href="/auth"
              className="text-sm font-semibold text-emerald-100 transition-colors duration-150 hover:text-white"
            >
              Sign in
            </Link>
            <Link
              href="/auth?mode=register"
              className="pressable rounded-full bg-emerald-400 px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-300"
            >
              Get started
            </Link>
          </div>
        </header>

        <div className="relative mx-auto max-w-6xl px-6 pb-20 pt-14 text-center sm:pt-20">
          <h1 className="enter-fade mx-auto max-w-5xl text-[clamp(2.6rem,6.8vw,5.5rem)] font-extrabold leading-[0.96] tracking-[-0.04em]">
            Verified OAU students on demand.
          </h1>
          <p className="enter-fade enter-delay-1 mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-emerald-100/90 sm:text-xl">
            Escrow-backed payouts via Novac. Vendors lock shift pay up front; students verify attendance on site with 4-digit codes and get paid the second they check out.
          </p>
          <div className="enter-fade enter-delay-2 mt-9 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/auth?mode=register"
              className="pressable inline-flex items-center gap-2 rounded-full bg-emerald-400 px-7 py-3.5 text-base font-bold text-emerald-950 hover:bg-emerald-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300/50"
            >
              Create free account
              <span aria-hidden="true">→</span>
            </Link>
            <a
              href="#how-money-moves"
              className="pressable inline-flex items-center gap-2 rounded-full border border-emerald-700/80 bg-emerald-900/50 px-6 py-3.5 text-base font-semibold text-emerald-50 hover:bg-emerald-900"
            >
              See how escrow works
            </a>
          </div>

          {/* Live 3-stage Escrow -> OTP -> Wallet Visual */}
          <div className="enter-fade enter-delay-3 mx-auto mt-14 max-w-5xl overflow-hidden rounded-3xl bg-white text-left text-slate-900 shadow-2xl shadow-emerald-950/50 ring-1 ring-white/10">
            <div className="grid divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0">
              <div className="p-6">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-500">1. Escrow funded</p>
                  <StatusPill status="HELD" />
                </div>
                <p className="mt-3 text-lg font-bold leading-snug text-slate-900">
                  Convocation Canopy &amp; Chair Setup
                </p>
                <p className="mt-1 text-sm text-slate-500">Oduduwa Hall Car Park · 10 slots</p>
                <div className="mt-5 space-y-1 border-t border-slate-100 pt-3 text-sm">
                  <div className="flex justify-between text-slate-600">
                    <span>Worker pool (10 × ₦4,000)</span>
                    <span className="tabular font-semibold text-slate-900">₦40,000</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>10% Novac escrow fee</span>
                    <span className="tabular font-semibold text-slate-900">₦4,000</span>
                  </div>
                </div>
              </div>

              <div className="bg-stone-50 p-6">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-500">2. On-site OTP handshake</p>
                  <StatusPill status="CHECKED_IN" />
                </div>
                <div className="mt-4 flex gap-2" aria-label="Example code 7145">
                  {["7", "1", "4", "5"].map((d, i) => (
                    <span
                      key={i}
                      className="tabular flex h-12 w-11 items-center justify-center rounded-xl bg-emerald-950 text-xl font-extrabold text-white"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-slate-600">
                  Vendor shares the 4-digit check-in code at arrival and the check-out code at completion.
                </p>
              </div>

              <div className="p-6">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-slate-500">3. Instant wallet payout</p>
                  <StatusPill status="COMPLETED" />
                </div>
                <p className="tabular mt-3 text-4xl font-extrabold tracking-tight text-emerald-950">₦4,000</p>
                <p className="mt-1.5 text-sm font-semibold text-emerald-700">
                  +₦4,000 credited to student wallet
                </p>
                <p className="mt-3 border-t border-slate-100 pt-3 text-[13px] text-slate-500">
                  Shift escrow auto-deducted: <strong className="tabular text-slate-800">₦36,000</strong> remaining for 9 slots.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How Money Moves */}
      <section id="how-money-moves" className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="max-w-2xl">
            <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
              How money moves — with zero trust gaps
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Event vendors never lose money to no-shows, and OAU students never chase unpaid wages after working a long convocation shift.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {FLOW_STEPS.map((item) => (
              <div
                key={item.step}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-stone-50/70 p-7"
              >
                <div>
                  <span className="tabular inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-950 text-sm font-extrabold text-emerald-300">
                    {item.step}
                  </span>
                  <h3 className="mt-5 text-lg font-bold text-emerald-950">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                </div>
                <p className="tabular mt-6 border-t border-slate-200 pt-4 text-sm font-bold text-emerald-900">
                  {item.metric}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Role Cards */}
      <section id="roles" className="mx-auto max-w-6xl px-6 py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight text-emerald-950 sm:text-4xl">
            Dedicated workspaces for vendors and students
          </h2>
          <p className="mt-3 text-base text-slate-600">
            Role-locked accounts keep vendor OTPs private and give students a live marketplace of funded campus shifts.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-3xl bg-emerald-900 p-8 text-white sm:p-10">
            <div>
              <h3 className="text-2xl font-bold">For Event Vendors</h3>
              <p className="mt-2.5 max-w-md text-base text-emerald-100/90">
                Hire reliable hands for catering, canopy setup, ushering, and guest protocol across OAU campus.
              </p>
              <ol className="mt-7 space-y-4">
                {VENDOR_STEPS.map((step, i) => (
                  <li key={step} className="flex gap-3.5 text-sm leading-relaxed sm:text-base">
                    <span className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-sm font-bold text-emerald-950">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-emerald-50">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <Link
              href="/auth?mode=register&role=VENDOR"
              className="pressable mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-white px-6 py-3 text-base font-bold text-emerald-950 hover:bg-emerald-50"
            >
              Register as a Vendor <span aria-hidden="true">→</span>
            </Link>
          </div>

          <div className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-8 sm:p-10">
            <div>
              <h3 className="text-2xl font-bold text-emerald-950">For OAU Students</h3>
              <p className="mt-2.5 max-w-md text-base text-slate-600">
                Earn during convocation week on shifts whose pay is already guaranteed in Novac escrow before you arrive.
              </p>
              <ol className="mt-7 space-y-4">
                {STUDENT_STEPS.map((step, i) => (
                  <li key={step} className="flex gap-3.5 text-sm leading-relaxed sm:text-base">
                    <span className="tabular flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-sm font-bold text-emerald-900">
                      {i + 1}
                    </span>
                    <span className="pt-0.5 text-slate-700">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <Link
              href="/auth?mode=register&role=STUDENT"
              className="pressable mt-10 inline-flex w-fit items-center gap-2 rounded-full bg-emerald-900 px-6 py-3 text-base font-bold text-white hover:bg-emerald-800"
            >
              Register as a Student <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Practical FAQ */}
      <section id="faq" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
            Common questions
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-2xl border border-slate-200 bg-stone-50/60 p-6">
                <h3 className="text-base font-bold text-emerald-950">{item.q}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-stone-50">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
          <Logo />
          <p className="text-sm text-slate-500">
            Escrow-protected campus staffing for Obafemi Awolowo University, Ile-Ife. Powered by Novac.
          </p>
        </div>
      </footer>
    </main>
  );
}
