"use client";

export function HeroCapsuleField() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <style>{`
        @keyframes heroWaveSweepA {
          0%   { transform: translate3d(-12%, -10%, 0) scale(1); }
          33%  { transform: translate3d(58%, -8%, 0) scale(1.08); }
          66%  { transform: translate3d(52%, 44%, 0) scale(0.96); }
          100% { transform: translate3d(-12%, -10%, 0) scale(1); }
        }
        @keyframes heroWaveSweepB {
          0%   { transform: translate3d(58%, 45%, 0) scale(1.05); }
          33%  { transform: translate3d(-10%, 42%, 0) scale(0.95); }
          66%  { transform: translate3d(-8%, -12%, 0) scale(1.08); }
          100% { transform: translate3d(58%, 45%, 0) scale(1.05); }
        }
      `}</style>

      {/* Full-Hero Sweeping Cold Blue & Laguna Glows (Touches All 4 Edges Smoothly) */}
      <div
        style={{ animation: "heroWaveSweepA 16s ease-in-out infinite" }}
        className="absolute left-0 top-0 h-[75%] w-[65%] rounded-full bg-[radial-gradient(circle,rgba(125,226,223,0.48)_0%,rgba(125,226,223,0)_72%)] will-change-transform"
      />
      <div
        style={{ animation: "heroWaveSweepB 19s ease-in-out infinite" }}
        className="absolute left-0 top-0 h-[75%] w-[65%] rounded-full bg-[radial-gradient(circle,rgba(53,172,190,0.32)_0%,rgba(53,172,190,0)_72%)] will-change-transform"
      />

      {/* Translucent OAU Student-Life Icons Blending Directly Into the Background */}
      <div className="relative mx-auto h-full max-w-5xl">
        {/* Top-Left: Graduation Cap */}
        <div className="hero-float-1 absolute left-6 top-10 text-[#35ACBE]/45 sm:left-14 sm:top-12">
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
            <path d="M6 12v5c3 3 9 3 12 0v-5" />
          </svg>
        </div>

        {/* Top-Right: Student Matric ID Badge */}
        <div className="hero-float-3 absolute right-6 top-12 text-[#35ACBE]/45 sm:right-16 sm:top-14">
          <svg
            viewBox="0 0 24 24"
            className="h-7 w-7"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <circle cx="9" cy="11" r="2" />
            <path d="M14 10h4M14 14h3" />
          </svg>
        </div>

        {/* Bottom-Left: Campus Venue Pin */}
        <div className="hero-float-2 absolute bottom-6 left-7 text-[#35ACBE]/45 sm:bottom-12 sm:left-18">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M12 21s-6-5.33-6-10a6 6 0 1 1 12 0c0 4.67-6 10-6 10z" />
            <circle cx="12" cy="11" r="2.2" />
          </svg>
        </div>

        {/* Bottom-Right: Instant Naira Shift Payout */}
        <div className="hero-float-4 absolute bottom-6 right-8 text-2xl font-extrabold text-[#35ACBE]/45 sm:bottom-12 sm:right-18">
          ₦
        </div>
      </div>
    </div>
  );
}