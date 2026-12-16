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
    <main className="min-h-screen bg-[#F9FAFB] p-4 sm:p-6 lg:grid lg:grid-cols-12 lg:gap-6">
      {/* Left Brand Panel — Deep Capsule Curve */}
      <section className="relative flex flex-col justify-between overflow-hidden rounded-[32px] bg-[#1A1D2E] p-7 text-[#F9FAFB] shadow-[0_20px_50px_-15px_rgba(26,29,46,0.28)] sm:rounded-[48px] sm:p-12 lg:col-span-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_15%_0%,rgba(125,226,223,0.24),transparent_70%)]"
        />
        <div aria-hidden="true" className="grid-bg pointer-events-none absolute inset-0" />
        <div
          aria-hidden="true"
          className="blob-drift pointer-events-none absolute -bottom-16 -right-16 h-72 w-72 rounded-full bg-[#FFB547]/15 blur-3xl"
        />
        <div className="relative">
          <Logo tone="light" />
          <h1 className="enter-fade mt-12 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Short jobs for students.{" "}
            <span className="text-gradient">Paid on the spot.</span>
          </h1>
          <p className="enter-fade enter-delay-1 mt-4 max-w-md text-base leading-relaxed text-[#F9FAFB]/75">
            Businesses pay before the job starts, so the money is already safe. Students check in with a 4-digit code, finish the job, and get paid straight away.
          </p>
        </div>

        <div className="relative mt-12 space-y-2.5 text-sm">
          <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
            <span className="text-[#F9FAFB]/75">Your money</span>
            <span className="font-bold text-[#7DE2DF]">Held safely</span>
          </div>
          <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
            <span className="text-[#F9FAFB]/75">Getting paid</span>
            <span className="font-bold text-[#7DE2DF]">Instant</span>
          </div>
          <div className="flex items-center justify-between rounded-full bg-white/[0.06] px-5 py-3">
            <span className="text-[#F9FAFB]/75">Checking in</span>
            <span className="font-bold text-[#7DE2DF]">One 4-digit code</span>
          </div>
          <p className="pt-3 text-xs font-semibold text-[#F9FAFB]/50">
            CampusShift · Built by <span className="text-[#7DE2DF]">Team Xception</span>
          </p>
        </div>
      </section>

      {/* Right Auth Card — Borderless Capsule Surface */}
      <section className="mt-5 flex items-center justify-center lg:col-span-7 lg:mt-0 lg:p-6">
        <div className="enter-fade w-full max-w-md rounded-[32px] bg-white p-6 shadow-[0_14px_40px_-14px_rgba(26,29,46,0.08)] sm:rounded-[48px] sm:p-10">
          {existingUser && (
            <div className="mb-6 flex items-center justify-between gap-3 rounded-full bg-[#7DE2DF]/25 px-5 py-3 text-sm">
              <div className="min-w-0">
                <p className="truncate font-bold text-[#1A1D2E]">{existingUser.full_name}</p>
                <p className="text-xs font-medium text-[#35ACBE]">
                  {existingUser.role === "STUDENT" ? "Student" : "Business"}
                </p>
              </div>
              <Link
                href={existingUser.role === "STUDENT" ? "/student" : "/vendor"}
                className="btn-dark shrink-0 px-4 py-2 text-xs"
              >
                Continue 
              </Link>
            </div>
          )}

          {/* Sliding Full-Pill Segmented Control */}
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="relative grid grid-cols-2 rounded-full bg-[#F4F7F9] p-1.5"
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1.5 top-1.5 w-[calc(50%-6px)] rounded-full bg-[#1A1D2E] shadow-sm transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                mode === "register" ? "translate-x-[calc(100%+6px)]" : "translate-x-0"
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
              className={`relative z-10 rounded-full py-2.5 text-sm font-bold transition-colors duration-150 ${
                mode === "login" ? "text-[#F9FAFB]" : "text-[#1A1D2E]/65 hover:text-[#1A1D2E]"
              }`}
            >
              Log in
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "register"}
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`relative z-10 rounded-full py-2.5 text-sm font-bold transition-colors duration-150 ${
                mode === "register" ? "text-[#F9FAFB]" : "text-[#1A1D2E]/65 hover:text-[#1A1D2E]"
              }`}
            >
              Sign up
            </button>
          </div>

          {mode === "login" ? (
            <form onSubmit={handleLogin} className="mt-7 space-y-5" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1D2E]">Welcome back</h2>
                <p className="mt-1 text-sm text-[#1A1D2E]/60">
                  Log in to see your jobs and your money.
                </p>
              </div>

              <Field label="Email address" htmlFor="login-email">
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  placeholder="you@example.com"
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
                    className={`block w-full rounded-full border-0 bg-[#F4F7F9] py-3 pl-5 pr-12 text-base text-[#1A1D2E] placeholder:text-[#1A1D2E]/40 transition-[background-color,box-shadow] duration-200 focus:bg-white focus:outline-none focus:ring-4 ${inputStateClass()}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw((v) => !v)}
                    aria-label={showLoginPw ? "Hide password" : "Show password"}
                    aria-pressed={showLoginPw}
                    className="absolute inset-y-0 right-2 flex items-center justify-center rounded-full px-2.5 text-[#1A1D2E]/50 transition-colors duration-150 hover:text-[#35ACBE] focus:outline-none"
                  >
                    <EyeIcon visible={showLoginPw} />
                  </button>
                </div>
              </Field>

              {error && (
                <div role="alert" className="rounded-full bg-red-50 px-5 py-3 text-center text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-laguna w-full py-3.5 text-base disabled:opacity-50"
              >
                {busy ? "Logging in..." : "Log in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-7 space-y-4" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-[#1A1D2E]">Create your free account</h2>
                <p className="mt-1 text-sm text-[#1A1D2E]/60">
                  Pick what you are. You can't switch later, so choose carefully.
                </p>
              </div>

              <div>
                <span className="ml-2 text-sm font-bold text-[#1A1D2E]">Account role</span>
                <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                  {(["STUDENT", "VENDOR"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => {
                        setRole(r);
                        setError(null);
                      }}
                      className={`pressable rounded-full px-4 py-3 text-center ${
                        role === r
                          ? "bg-[#7DE2DF]/35 text-[#1A1D2E] ring-2 ring-[#35ACBE]"
                          : "bg-[#F4F7F9] text-[#1A1D2E]/65 hover:bg-[#F4F7F9]/80 hover:text-[#1A1D2E]"
                      }`}
                    >
                      <p className="text-sm font-bold">{r === "STUDENT" ? "Student" : "Business"}</p>
                      <p className="text-xs text-[#1A1D2E]/60">
                        {r === "STUDENT" ? "I want to earn" : "I want to hire"}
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
                  placeholder={role === "STUDENT" ? "Adebayo Tunde" : "Tunde's Catering"}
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
                  placeholder={role === "STUDENT" ? "tunde@example.com" : "hello@mybusiness.com"}
                  required
                  className={`${inputClass} ${inputStateClass(
                    liveEmailErr,
                    regEmail.trim().length > 0 && validateEmail(regEmail) === null
                  )}`}
                />
              </Field>

              <Field
                label="Phone number (11 digits)"
                htmlFor="reg-phone"
                error={livePhoneErr}
                valid={phoneValid}
                hint={phoneValid ? "Phone number looks good." : "11 digits, no spaces, e.g. 08012345678"}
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
                  label="Student matric number"
                  htmlFor="reg-matric"
                  error={liveMatricErr}
                  valid={matricValid}
                  hint={
                    matricValid
                      ? `Student ID ready: ${normalizeMatric(matric)}`
                      : "Your school ID, e.g. CSC/2022/084"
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
                    className={`block w-full rounded-full border-0 bg-[#F4F7F9] py-3 pl-5 pr-12 text-base text-[#1A1D2E] placeholder:text-[#1A1D2E]/40 transition-[background-color,box-shadow] duration-200 focus:bg-white focus:outline-none focus:ring-4 ${inputStateClass(
                      livePasswordErr,
                      regPassword.length >= 6
                    )}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPw((v) => !v)}
                    aria-label={showRegPw ? "Hide password" : "Show password"}
                    aria-pressed={showRegPw}
                    className="absolute inset-y-0 right-2 flex items-center justify-center rounded-full px-2.5 text-[#1A1D2E]/50 transition-colors duration-150 hover:text-[#35ACBE] focus:outline-none"
                  >
                    <EyeIcon visible={showRegPw} />
                  </button>
                </div>
              </Field>

              {error && (
                <div role="alert" className="rounded-full bg-red-50 px-5 py-3 text-center text-sm font-medium text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="btn-laguna w-full py-3.5 text-base disabled:opacity-50"
              >
                {busy ? "Creating account..." : role === "STUDENT" ? "Create student account" : "Create business account"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-[#1A1D2E]/60">
            <Link href="/" className="font-semibold text-[#35ACBE] transition-colors hover:text-[#1A1D2E]">
               Back to home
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
        <main className="flex min-h-screen items-center justify-center bg-[#F9FAFB] p-6 text-sm text-[#1A1D2E]/60">
          Loading authentication...
        </main>
      }
    >
      <AuthFormContent />
    </Suspense>
  );
}