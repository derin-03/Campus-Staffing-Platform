import Link from "next/link";
import { AppHeader } from "@/app/_components/AppHeader";
import { Logo } from "@/app/_components/Logo";
import { HeroScene } from "@/app/_components/HeroScene";
import { Reveal } from "@/app/_components/Reveal";

const GIGS = [
  "Event setup crew",
  "Ushers and greeters",
  "Catering helpers",
  "Delivery runners",
  "Promo team",
  "Photo assistants",
  "Stock counting",
  "Registration desk",
];

const STEPS = [
  {
    title: "A business posts a job",
    detail:
      "They say what the job is, how many students they need and what each one earns. Then they pay once. CampusShift holds that money safely.",
    icon: (
      <path d="M12 5v14M5 12h14" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
  {
    title: "You book it and show up",
    detail:
      "Pick a job you like and book your spot. When you arrive, the business gives you a 4-digit code. Type it in to check in.",
    icon: (
      <>
        <rect x="6" y="10" width="12" height="9" rx="2" />
        <path d="M9 10V8a3 3 0 0 1 6 0v2" strokeLinecap="round" />
      </>
    ),
  },
  {
    title: "Finish the job, cash out fast",
    detail:
      "When you are done, enter the second 4-digit code. Your pay lands in your wallet and withdraws straight to Novac Customer App, OPay, or any Nigerian bank.",
    icon: (
      <path d="M5 13l4 4 10-11" strokeLinecap="round" strokeLinejoin="round" />
    ),
  },
];

const PERKS = [
  {
    title: "Your money is safe",
    detail: "The business pays before the job starts. No one can run off with your pay.",
  },
  {
    title: "Paid on the spot",
    detail: "No waiting for transfers or chasing people. Finish, enter the code, done.",
  },
  {
    title: "Simple to use",
    detail: "No forms or long contracts. Pick a job, show up, enter a code.",
  },
  {
    title: "Free for students",
    detail: "Students keep every naira they earn. Only the business pays a small fee.",
  },
];

const FAQS = [
  {
    q: "How do I know I will get paid?",
    a: "The business has to pay before a job is shown to students. The money is held by CampusShift and only released to you when you finish.",
  },
  {
    q: "What is the 4-digit code?",
    a: "It is a short code the business gives you in person. One code when you arrive and one when you finish. It proves you were really there.",
  },
  {
    q: "How do I withdraw my money?",
    a: "Tap Withdraw on your dashboard to send your earnings straight to your Novac Customer App (instant, zero fee), OPay, PalmPay, Moniepoint, Kuda, or any Nigerian bank account.",
  },
  {
    q: "Does it cost anything?",
    a: "Not for students. Businesses pay once via Novac Split Settlement, which automatically splits CampusShift's 10% fee and holds the student payout pool safely.",
  },
];

function Icon({ children }: { children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
      {children}
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white text-[#1A1D2E]">
      <AppHeader
        variant="hero"
        links={[
          { href: "#how-it-works", label: "How it works" },
          { href: "#who-its-for", label: "Who it's for" },
          { href: "#faq", label: "FAQ" },
        ]}
      />

      <main>
        {/* HERO */}
        <section className="aurora-bg relative -mt-20 overflow-hidden px-4 pb-20 pt-32 text-center text-white sm:-mt-24 sm:px-6 sm:pb-24 sm:pt-40">
          <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0" />
          <div
            aria-hidden="true"
            className="blob-drift pointer-events-none absolute -left-24 top-40 h-72 w-72 rounded-full bg-[#7DE2DF]/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="blob-drift-slow pointer-events-none absolute -right-20 top-72 h-80 w-80 rounded-full bg-[#FFB547]/15 blur-3xl"
          />

          <div className="relative mx-auto max-w-4xl">
            <div className="enter-fade inline-flex items-center gap-2.5 rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/20 backdrop-blur">
              <span className="relative inline-flex h-2.5 w-2.5 text-[#7DE2DF]">
                <span className="live-dot absolute inset-0 rounded-full" />
                <span className="relative h-2.5 w-2.5 rounded-full bg-[#7DE2DF]" />
              </span>
              Short jobs. Instant pay.
            </div>

            <h1 className="enter-fade enter-delay-1 mt-7 text-[clamp(2.6rem,7vw,5.5rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">
              Get a gig.
              <br />
              Do the job.
              <br />
              <span className="text-gradient">Get paid on the spot.</span>
            </h1>

            <p className="enter-fade enter-delay-2 mx-auto mt-6 max-w-2xl text-base leading-relaxed text-white/75 sm:mt-7 sm:text-xl">
              CampusShift links students with short paid jobs from local businesses. The money is locked safely before you start, and it lands in your wallet the moment you finish.
            </p>

            <div className="enter-fade enter-delay-3 mt-8 flex flex-col items-center justify-center gap-3 sm:mt-10 sm:flex-row sm:gap-4">
              <Link href="/auth?mode=register&role=STUDENT" className="btn-laguna w-full px-8 py-4 text-base sm:w-auto">
                Find a gig
              </Link>
              <Link href="/auth?mode=register&role=VENDOR" className="btn-surface w-full px-8 py-4 text-base sm:w-auto">
                Hire students
              </Link>
            </div>
            <p className="enter-fade enter-delay-3 mt-5 text-sm text-white/60">
              Already have an account?{" "}
              <Link href="/auth" className="font-bold text-[#7DE2DF] underline-offset-4 hover:underline">
                Log in
              </Link>
            </p>

            <HeroScene />
          </div>
        </section>

        {/* TICKER */}
        <section aria-label="Examples of jobs" className="overflow-hidden border-y border-[#1A1D2E]/10 bg-[#F4F7F9] py-5">
          <div className="marquee-track flex w-max gap-4">
            {[...GIGS, ...GIGS].map((g, i) => (
              <span
                key={i}
                className="whitespace-nowrap rounded-full bg-white px-5 py-2 text-sm font-bold text-[#1A1D2E] shadow-[0_6px_18px_-8px_rgba(26,29,46,0.15)]"
              >
                {g}
              </span>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section id="how-it-works" className="relative scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
          <div aria-hidden="true" className="dot-bg pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold text-[#35ACBE]">How it works</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Three simple steps
              </h2>
              <p className="mt-4 text-base text-[#1A1D2E]/65 sm:text-lg">
                No complicated sign-up. Here is everything that happens from job post to payday.
              </p>
            </Reveal>

            <div className="mt-10 grid gap-5 sm:mt-14 sm:gap-6 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} delay={i * 120}>
                  <article className="group relative h-full rounded-[32px] bg-white p-6 shadow-[0_16px_44px_-16px_rgba(26,29,46,0.14)] ring-1 ring-[#1A1D2E]/5 transition-transform duration-300 hover:-translate-y-2 sm:rounded-[40px] sm:p-8">
                    <span className="tabular absolute right-7 top-6 text-6xl font-extrabold text-[#7DE2DF]/40">
                      {i + 1}
                    </span>
                    <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1A1D2E] text-[#7DE2DF] transition-transform duration-300 group-hover:rotate-6 group-hover:scale-110">
                      <Icon>{s.icon}</Icon>
                    </span>
                    <h3 className="mt-6 text-xl font-extrabold">{s.title}</h3>
                    <p className="mt-3 text-base leading-relaxed text-[#1A1D2E]/70">{s.detail}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* WHY */}
        <section className="aurora-bg relative overflow-hidden px-4 py-16 text-white sm:px-6 sm:py-24">
          <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-6xl">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-bold text-[#7DE2DF]">Why CampusShift</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Built so nobody gets cheated
              </h2>
            </Reveal>
            <div className="mt-10 grid gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-4">
              {PERKS.map((p, i) => (
                <Reveal key={p.title} delay={i * 90}>
                  <div className="h-full rounded-[32px] bg-white/[0.07] p-7 ring-1 ring-white/15 backdrop-blur transition-colors duration-300 hover:bg-white/[0.12]">
                    <span className="inline-block h-2.5 w-10 rounded-full bg-gradient-to-r from-[#7DE2DF] to-[#FFB547]" />
                    <h3 className="mt-5 text-lg font-extrabold">{p.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-white/70">{p.detail}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* WHO IT'S FOR */}
        <section id="who-its-for" className="scroll-mt-24 px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-6xl">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold text-[#35ACBE]">Who it's for</p>
              <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Pick your side
              </h2>
            </Reveal>

            <div className="mt-10 grid gap-6 sm:mt-12 sm:gap-7 lg:grid-cols-2">
              <Reveal>
                <div className="flex h-full flex-col justify-between rounded-[36px] bg-[#7DE2DF]/25 p-7 sm:rounded-[48px] sm:p-11">
                  <div>
                    <span className="inline-flex rounded-full bg-white px-4 py-1.5 text-xs font-bold">
                      I'm a student
                    </span>
                    <h3 className="mt-5 text-3xl font-extrabold tracking-tight">
                      Earn money between classes
                    </h3>
                    <ul className="mt-6 space-y-3 text-base text-[#1A1D2E]/80">
                      <li className="flex gap-3"><Tick /> Browse jobs that are already paid for</li>
                      <li className="flex gap-3"><Tick /> Book a spot in one tap</li>
                      <li className="flex gap-3"><Tick /> Watch your wallet grow the moment you finish</li>
                    </ul>
                  </div>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <Link href="/auth?mode=register&role=STUDENT" className="btn-dark px-7 py-3.5 text-sm">
                      Sign up as a student
                    </Link>
                    <Link href="/auth" className="text-sm font-bold underline-offset-4 hover:underline">
                      Log in
                    </Link>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={120}>
                <div className="flex h-full flex-col justify-between rounded-[36px] bg-[#1A1D2E] p-7 text-white sm:rounded-[48px] sm:p-11">
                  <div>
                    <span className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-xs font-bold text-[#7DE2DF]">
                      I run a business
                    </span>
                    <h3 className="mt-5 text-3xl font-extrabold tracking-tight">
                      Get reliable helpers fast
                    </h3>
                    <ul className="mt-6 space-y-3 text-base text-white/80">
                      <li className="flex gap-3"><Tick light /> Post a job in under a minute</li>
                      <li className="flex gap-3"><Tick light /> Pay once, only pay for students who show up</li>
                      <li className="flex gap-3"><Tick light /> See who has joined and how much is left</li>
                    </ul>
                  </div>
                  <div className="mt-9 flex flex-wrap items-center gap-4">
                    <Link href="/auth?mode=register&role=VENDOR" className="btn-laguna px-7 py-3.5 text-sm">
                      Sign up as a business
                    </Link>
                    <Link href="/auth" className="text-sm font-bold text-[#7DE2DF] underline-offset-4 hover:underline">
                      Log in
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-24 bg-[#F4F7F9] px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-4xl">
            <Reveal>
              <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">
                Quick answers
              </h2>
            </Reveal>
            <div className="mt-10 space-y-4">
              {FAQS.map((f, i) => (
                <Reveal key={f.q} delay={i * 90}>
                  <details className="group rounded-[28px] bg-white p-6 shadow-[0_10px_30px_-14px_rgba(26,29,46,0.12)]">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold">
                      {f.q}
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#7DE2DF]/40 text-xl transition-transform duration-300 group-open:rotate-45">
                        +
                      </span>
                    </summary>
                    <p className="mt-3 text-base leading-relaxed text-[#1A1D2E]/70">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL CTA */}
        <section className="px-4 py-16 sm:px-6 sm:py-20">
          <Reveal>
            <div className="aurora-bg relative mx-auto max-w-5xl overflow-hidden rounded-[36px] px-6 py-12 text-center text-white sm:rounded-[56px] sm:px-8 sm:py-20">
              <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0" />
              <div className="relative">
                <h2 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                  Ready for your first gig?
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base text-white/70 sm:text-lg">
                  It takes a minute to sign up. Your first payday could be this weekend.
                </p>
                <div className="mt-8 flex flex-col justify-center gap-3 sm:mt-9 sm:flex-row sm:gap-4">
                  <Link href="/auth?mode=register" className="btn-laguna w-full px-8 py-4 text-base sm:w-auto">
                    Create free account
                  </Link>
                  <Link href="/auth" className="btn-surface w-full px-8 py-4 text-base sm:w-auto">
                    Log in
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="bg-[#1A1D2E] px-4 pb-10 pt-14 text-white sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-8 md:flex-row md:items-start">
          <div className="flex flex-col items-center text-center md:items-start md:text-left">
            <Logo tone="light" />
            <p className="mt-3 max-w-xs text-sm text-white/60">
              Campus gigs, paid instantly. Money held safely until the job is done.
            </p>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm font-semibold text-white/75">
            <a href="#how-it-works" className="hover:text-white">How it works</a>
            <a href="#who-its-for" className="hover:text-white">Who it's for</a>
            <a href="#faq" className="hover:text-white">FAQ</a>
            <Link href="/auth" className="hover:text-white">Log in</Link>
          </nav>
        </div>

        <div className="mx-auto mt-12 flex max-w-6xl flex-col items-center justify-between gap-5 border-t border-white/10 pt-8 sm:flex-row">
          <p className="text-xs text-white/50">Payments secured by Novac</p>
          <div className="x-badge inline-flex items-center gap-3 rounded-full p-[2px]">
            <div className="flex items-center gap-3 rounded-full bg-[#1A1D2E] px-5 py-2.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-[#7DE2DF] to-[#35ACBE] text-sm font-extrabold text-[#1A1D2E]">
                X
              </span>
              <span className="text-sm font-bold">
                Built with <span className="text-[#FFB547]">&hearts;</span> by{" "}
                <span className="text-gradient">Team Xception</span>
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function Tick({ light = false }: { light?: boolean }) {
  return (
    <span
      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
        light ? "bg-[#7DE2DF]/20 text-[#7DE2DF]" : "bg-[#1A1D2E] text-[#7DE2DF]"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5">
        <path d="M5 13l4 4 10-11" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
