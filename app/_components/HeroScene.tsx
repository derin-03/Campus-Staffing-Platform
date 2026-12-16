// Animated hero: a phone card that loops the whole story in 9 seconds
// (money locked -> checked in -> paid), over a moving aurora background.
// Pure CSS, no JavaScript, so it never janks.

function Phase({ n, children }: { n: 0 | 1 | 2; children: React.ReactNode }) {
  return (
    <div
      className="phase absolute inset-0 flex items-center"
      style={{ animationDelay: `${n * 3}s` }}
    >
      {children}
    </div>
  );
}

export function HeroScene() {
  return (
    <div className="relative mx-auto mt-12 h-[410px] w-full max-w-4xl sm:mt-16 sm:h-[440px]" aria-label="Animated example of a job from start to payment">
      {/* Floating chips (desktop only so they never collide with the phone on tablets) */}
      <div className="chip-float-a absolute left-0 top-10 hidden rounded-2xl bg-white/10 px-4 py-3 text-left text-sm text-white ring-1 ring-white/15 backdrop-blur lg:block">
        <p className="text-xs font-semibold text-[#7DE2DF]">Step 1</p>
        <p className="font-bold">Business pays first</p>
        <p className="tabular text-white/70">₦44,000 held safely</p>
      </div>
      <div className="chip-float-b absolute right-0 top-24 hidden rounded-2xl bg-white/10 px-4 py-3 text-left text-sm text-white ring-1 ring-white/15 backdrop-blur lg:block">
        <p className="text-xs font-semibold text-[#7DE2DF]">Step 2</p>
        <p className="font-bold">You show up</p>
        <p className="text-white/70">Enter the 4-digit code</p>
      </div>
      <div className="chip-float-c absolute bottom-10 left-6 hidden rounded-2xl bg-white/10 px-4 py-3 text-left text-sm text-white ring-1 ring-white/15 backdrop-blur lg:block">
        <p className="text-xs font-semibold text-[#7DE2DF]">Step 3</p>
        <p className="font-bold">Job done, you're paid</p>
        <p className="tabular text-white/70">+₦4,000 in your wallet</p>
      </div>

      {/* Phone */}
      <div className="phone-bob absolute left-1/2 top-0 w-[min(300px,calc(100vw-2.5rem))] -translate-x-1/2">
        <div className="rounded-[44px] bg-white p-5 text-left shadow-[0_40px_80px_-20px_rgba(0,0,0,0.55)] ring-8 ring-[#1A1D2E]/60">
          <div className="mx-auto mb-4 h-1.5 w-16 rounded-full bg-[#1A1D2E]/10" />

          <p className="text-xs font-bold text-[#35ACBE]">Open job</p>
          <h3 className="mt-1 text-lg font-extrabold leading-snug text-[#1A1D2E]">Event setup crew</h3>
          <p className="text-sm text-[#1A1D2E]/60">Main Hall · Sat 8:00 AM to 2:00 PM</p>

          <div className="mt-4 flex items-end justify-between rounded-3xl bg-[#F4F7F9] px-5 py-4">
            <div>
              <p className="text-xs font-medium text-[#1A1D2E]/55">You earn</p>
              <p className="tabular text-3xl font-extrabold text-[#1A1D2E]">₦4,000</p>
            </div>
            <p className="rounded-full bg-[#7DE2DF]/40 px-3 py-1 text-xs font-bold text-[#1A1D2E]">3 spots left</p>
          </div>

          {/* Looping status */}
          <div className="relative mt-4 h-[52px] overflow-hidden rounded-full bg-[#1A1D2E]">
            <Phase n={0}>
              <span className="mx-4 flex items-center gap-2 text-sm font-bold text-white">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FFB547]" />
                Pay is locked. Safe to book.
              </span>
            </Phase>
            <Phase n={1}>
              <span className="mx-4 flex items-center gap-2 text-sm font-bold text-white">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7DE2DF]" />
                Code 7145 accepted. Working.
              </span>
            </Phase>
            <Phase n={2}>
              <span className="mx-4 flex items-center gap-2 text-sm font-bold text-[#7DE2DF]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7DE2DF]" />
                Done! You've been paid.
              </span>
            </Phase>
          </div>

          <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#F4F7F9]">
            <div className="phone-progress h-full rounded-full bg-gradient-to-r from-[#7DE2DF] to-[#35ACBE]" />
          </div>

          <div className="mt-4 flex items-center justify-between rounded-3xl bg-[#1A1D2E]/[0.04] px-5 py-3">
            <p className="text-sm font-semibold text-[#1A1D2E]/70">Your wallet</p>
            <div className="relative h-7 w-24 text-right">
              <Phase n={0}>
                <span className="tabular ml-auto text-lg font-extrabold text-[#1A1D2E]">₦0</span>
              </Phase>
              <Phase n={1}>
                <span className="tabular ml-auto text-lg font-extrabold text-[#1A1D2E]">₦0</span>
              </Phase>
              <Phase n={2}>
                <span className="tabular ml-auto text-lg font-extrabold text-[#35ACBE]">₦4,000</span>
              </Phase>
            </div>
          </div>
        </div>
      </div>

      {/* Coins that pop when it gets paid */}
      <span className="coin coin-1" aria-hidden="true">₦</span>
      <span className="coin coin-2" aria-hidden="true">₦</span>
      <span className="coin coin-3" aria-hidden="true">₦</span>
    </div>
  );
}
