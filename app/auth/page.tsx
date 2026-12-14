"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiLogin, apiRegister, getUser, setAuth, User } from "@/lib/api";
import {
  FieldErrors,
  Role,
  normalizeMatric,
  validateEmail,
  validateFullName,
  validateMatric,
  validatePassword,
  validatePhone,
  validateRegister,
} from "@/lib/validation";
import { Logo } from "@/app/_components/Logo";
import { Field, inputClass, inputStateClass } from "@/app/_components/Field";

type Mode = "login" | "register";

function EyeIcon({ visible }: { visible: boolean }) {
  return visible ? (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M10.58 10.58a2 2 0 102.83 2.83M9.88 5.09A10.94 10.94 0 0112 4.9c5 0 9.27 3.11 10.75 7.1a11.77 11.77 0 01-2.55 3.88M6.61 6.61A11.76 11.76 0 001.25 12c1.48 3.99 5.75 7.1 10.75 7.1 1.65 0 3.22-.34 4.64-.95"
      />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M1.25 12C2.73 8.01 7 4.9 12 4.9s9.27 3.11 10.75 7.1c-1.48 3.99-5.75 7.1-10.75 7.1S2.73 15.99 1.25 12z"
      />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function AuthFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<Mode>(() =>
    searchParams.get("mode") === "register" ? "register" : "login"
  );
  const [existingUser, setExistingUser] = useState<User | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Password visibility toggles
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [showRegPw, setShowRegPw] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  // Register state
  const [fullName, setFullName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<Role>(() =>
    searchParams.get("role") === "VENDOR" ? "VENDOR" : "STUDENT"
  );
  const [matric, setMatric] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

  useEffect(() => {
    setExistingUser(getUser());
    const qMode = searchParams.get("mode");
    const qRole = searchParams.get("role");
    if (qMode === "register" || qMode === "login") setMode(qMode);
    if (qRole === "VENDOR" || qRole === "STUDENT") setRole(qRole);
  }, [searchParams]);

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  const liveNameErr = touched.full_name ? validateFullName(fullName) : fieldErrors.full_name ?? null;
  const liveEmailErr = touched.email ? validateEmail(regEmail) : fieldErrors.email ?? null;
  const livePhoneErr = touched.phone ? validatePhone(phone) : fieldErrors.phone ?? null;
  const liveMatricErr =
    role === "STUDENT"
      ? touched.matric_number
        ? validateMatric(matric)
        : fieldErrors.matric_number ?? null
      : null;
  const livePasswordErr = touched.password ? validatePassword(regPassword) : fieldErrors.password ?? null;

  const phoneValid = phone.length > 0 && validatePhone(phone) === null;
  const matricValid = role === "STUDENT" && matric.trim().length > 0 && validateMatric(matric) === null;

  function routeByRole(userRole?: string) {
    if (userRole === "STUDENT") {
      router.push("/student");
    } else {
      router.push("/vendor");
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const emailErr = validateEmail(loginEmail);
    if (emailErr) return setError(emailErr);
    if (!loginPassword) return setError("Password is required.");

    setBusy(true);
    try {
      const { user, token } = await apiLogin({ email: loginEmail.trim(), password: loginPassword });
      setAuth(user, token);
      routeByRole(user.role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setBusy(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const normalizedMatric = role === "STUDENT" ? normalizeMatric(matric) : "";
    const errors = validateRegister({
      full_name: fullName,
      email: regEmail,
      phone,
      role,
      matric_number: normalizedMatric,
      password: regPassword,
    });

    setFieldErrors(errors);
    setTouched({
      full_name: true,
      email: true,
      phone: true,
      matric_number: true,
      password: true,
    });

    if (Object.keys(errors).length > 0) {
      return;
    }

    setBusy(true);
    try {
      const { user, token } = await apiRegister({
        full_name: fullName.trim(),
        email: regEmail.trim().toLowerCase(),
        phone,
        role,
        matric_number: role === "STUDENT" ? normalizedMatric : undefined,
        password: regPassword,
      });
      setAuth(user, token);
      routeByRole(user.role ?? role);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-stone-50 lg:grid lg:grid-cols-12">
      {/* Left Brand Panel */}
      <section className="relative flex flex-col justify-between overflow-hidden bg-emerald-950 p-8 text-white sm:p-12 lg:col-span-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_20%_0%,rgba(16,185,129,0.28),transparent_70%)]"
        />
        <div className="relative">
          <Logo tone="light" />
          <h1 className="enter-fade mt-12 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Escrow-backed campus shifts for OAU convocation week.
          </h1>
          <p className="enter-fade enter-delay-1 mt-4 max-w-md text-base leading-relaxed text-emerald-100/85">
            Vendors lock worker pay in Novac escrow up front. Verified OAU students check in and out on site with 4-digit OTP codes for instant wallet payouts.
          </p>
        </div>

        <div className="relative mt-12 space-y-4 border-t border-emerald-800/70 pt-6 text-sm text-emerald-100/90">
          <div className="flex items-center justify-between">
            <span>Escrow settlement</span>
            <span className="font-semibold text-emerald-300">Novac Protected</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Student verification</span>
            <span className="font-semibold text-emerald-300">OAU Matric Check</span>
          </div>
          <div className="flex items-center justify-between">
            <span>Workspace access</span>
            <span className="font-semibold text-emerald-300">Strict Role Isolation</span>
          </div>
        </div>
      </section>

      {/* Right Auth Card */}
      <section className="flex items-center justify-center p-6 sm:p-12 lg:col-span-7">
        <div className="enter-fade w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          {existingUser && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-bold text-emerald-950">Signed in as {existingUser.full_name}</p>
                <p className="text-[13px] text-emerald-800">
                  {existingUser.role === "STUDENT" ? "OAU Student" : "Event Vendor"}
                </p>
              </div>
              <Link
                href={existingUser.role === "STUDENT" ? "/student" : "/vendor"}
                className="pressable shrink-0 rounded-lg bg-emerald-900 px-3 py-1.5 text-[13px] font-bold text-white hover:bg-emerald-800"
              >
                Continue →
              </Link>
            </div>
          )}

          {/* Sliding Segmented Control */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-emerald-950 shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                mode === "register" ? "translate-x-[calc(100%+4px)]" : "translate-x-0"
              }`}
            />
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`relative z-10 rounded-lg py-2 text-sm font-bold transition-colors duration-150 ${
                mode === "login" ? "text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Sign in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`relative z-10 rounded-lg py-2 text-sm font-bold transition-colors duration-150 ${
                mode === "register" ? "text-white" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Create account
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="mt-7 space-y-5" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950">Welcome back</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Sign in to your vendor or student workspace.
                </p>
              </div>

              <Field label="Email address" htmlFor="login-email">
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@oauife.edu.ng"
                  required
                  className={`${inputClass} ${inputStateClass()}`}
                />
              </Field>

              <Field label="Password" htmlFor="login-password">
                <div className="relative mt-1.5">
                  <input
                    id="login-password"
                    type={showLoginPw ? "text" : "password"}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter your password"
                    required
                    className={`block w-full rounded-xl border bg-white py-2.5 pl-3.5 pr-11 text-base text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-4 ${inputStateClass()}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    aria-label={showLoginPw ? "Hide password" : "Show password"}
                    aria-pressed={showLoginPw}
                    className="absolute inset-y-0 right-1 flex items-center justify-center rounded-lg px-2.5 text-slate-500 transition-colors duration-150 hover:text-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <EyeIcon visible={showLoginPw} />
                  </button>
                </div>
              </Field>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="pressable w-full rounded-xl bg-emerald-900 py-3 text-base font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-7 space-y-4" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950">Create your account</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Your account role is fixed so student and vendor workspaces stay secure.
                </p>
              </div>

              <div>
                <span className="text-sm font-semibold text-slate-800">Account role</span>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  {(["STUDENT", "VENDOR"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRole(r);
                        setError(null);
                      }}
                      className={`pressable rounded-xl border px-3.5 py-2.5 text-left ${
                        role === r
                          ? "border-emerald-700 bg-emerald-50 text-emerald-950 ring-1 ring-emerald-700/20"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      <p className="text-sm font-bold">{r === "STUDENT" ? "OAU Student" : "Event Vendor"}</p>
                      <p className="text-[13px] text-slate-500">
                        {r === "STUDENT" ? "Claim shifts & earn" : "Post & fund shifts"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <Field label="Full name" htmlFor="reg-name" error={liveNameErr}>
                <input
                  id="reg-name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  onBlur={() => markTouched("full_name")}
                  placeholder={role === "STUDENT" ? "Adebayo Tunde" : "OAU Event Catering"}
                  required
                  className={`${inputClass} ${inputStateClass(liveNameErr, fullName.trim().length >= 3)}`}
                />
              </Field>

              <Field label="Email address" htmlFor="reg-email" error={liveEmailErr}>
                <input
                  id="reg-email"
                  type="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  onBlur={() => markTouched("email")}
                  placeholder={role === "STUDENT" ? "tunde@student.oauife.edu.ng" : "catering@oau.edu.ng"}
                  required
                  className={`${inputClass} ${inputStateClass(
                    liveEmailErr,
                    regEmail.trim().length > 0 && validateEmail(regEmail) === null
                  )}`}
                />
              </Field>

              <Field
                label="Nigerian phone number (11 digits)"
                htmlFor="reg-phone"
                error={livePhoneErr}
                valid={phoneValid}
                hint={phoneValid ? "Valid 11-digit Nigerian mobile number." : "Format: 08012345678 (no spaces)"}
              >
                <input
                  id="reg-phone"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    markTouched("phone");
                  }}
                  onBlur={() => markTouched("phone")}
                  placeholder="08012345678"
                  maxLength={11}
                  required
                  className={`${inputClass} tabular ${inputStateClass(livePhoneErr, phoneValid)}`}
                />
              </Field>

              {role === "STUDENT" && (
                <Field
                  label="OAU Matric Number"
                  htmlFor="reg-matric"
                  error={liveMatricErr}
                  valid={matricValid}
                  hint={
                    matricValid
                      ? `Verified format: ${normalizeMatric(matric)}`
                      : "Format: CSC/2022/084 (auto-uppercased)"
                  }
                >
                  <input
                    id="reg-matric"
                    value={matric}
                    onChange={(e) => {
                      setMatric(e.target.value.toUpperCase());
                      markTouched("matric_number");
                    }}
                    onBlur={() => markTouched("matric_number")}
                    placeholder="CSC/2022/084"
                    required
                    className={`${inputClass} uppercase ${inputStateClass(liveMatricErr, matricValid)}`}
                  />
                </Field>
              )}

              <Field
                label="Password"
                htmlFor="reg-password"
                error={livePasswordErr}
                hint="At least 6 characters"
              >
                <div className="relative mt-1.5">
                  <input
                    id="reg-password"
                    type={showRegPw ? "text" : "password"}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    onBlur={() => markTouched("password")}
                    placeholder="Create a password"
                    required
                    className={`block w-full rounded-xl border bg-white py-2.5 pl-3.5 pr-11 text-base text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-4 ${inputStateClass(
                      livePasswordErr,
                      regPassword.length >= 6
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw((v) => !v)}
                    aria-label={showRegPw ? "Hide password" : "Show password"}
                    aria-pressed={showRegPw}
                    className="absolute inset-y-0 right-1 flex items-center justify-center rounded-lg px-2.5 text-slate-500 transition-colors duration-150 hover:text-emerald-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <EyeIcon visible={showRegPw} />
                  </button>
                </div>
              </Field>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="pressable w-full rounded-xl bg-emerald-900 py-3 text-base font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
              >
                {busy ? "Creating account..." : role === "STUDENT" ? "Create student account" : "Create vendor account"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-slate-500">
            <Link href="/" className="font-medium text-emerald-900 hover:underline">
              ← Back to home
            </Link>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function AuthPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-stone-50 p-6 text-sm text-slate-500">
          Loading authentication...
        </main>
      }
    >
      <AuthFormContent />
    </Suspense>
  );
}
