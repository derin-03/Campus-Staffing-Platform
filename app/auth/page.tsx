"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiLogin, apiRegister, setAuth } from "@/lib/api";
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

function AuthFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [mode, setMode] = useState<Mode>(() =>
    searchParams.get("mode") === "register" ? "register" : "login"
  );
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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
    const qMode = searchParams.get("mode");
    const qRole = searchParams.get("role");
    if (qMode === "register" || qMode === "login") setMode(qMode);
    if (qRole === "VENDOR" || qRole === "STUDENT") setRole(qRole);
  }, [searchParams]);

  function markTouched(field: string) {
    setTouched((prev) => ({ ...prev, [field]: true }));
  }

  // Live validation feedback for touched fields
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
          <h1 className="mt-12 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
            Escrow-backed campus shifts for OAU convocation week.
          </h1>
          <p className="mt-4 max-w-md text-base leading-relaxed text-emerald-100/85">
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
            <span>Attendance proof</span>
            <span className="font-semibold text-emerald-300">4-Digit OTP Handshake</span>
          </div>
        </div>
      </section>

      {/* Right Auth Card */}
      <section className="flex items-center justify-center p-6 sm:p-12 lg:col-span-7">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-9">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="grid grid-cols-2 rounded-xl bg-slate-100 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === "login"}
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`rounded-lg py-2 text-sm font-bold transition-colors duration-150 ${
                mode === "login"
                  ? "bg-emerald-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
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
              className={`rounded-lg py-2 text-sm font-bold transition-colors duration-150 ${
                mode === "register"
                  ? "bg-emerald-950 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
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
                  Sign in to manage shifts or check your student wallet.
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
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className={`${inputClass} ${inputStateClass()}`}
                />
              </Field>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-emerald-900 py-3 text-base font-bold text-white transition-colors duration-150 hover:bg-emerald-800 disabled:opacity-50"
              >
                {busy ? "Signing in..." : "Sign in"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className="mt-7 space-y-4" noValidate>
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-emerald-950">Create your account</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Choose your role on campus to get started immediately.
                </p>
              </div>

              {/* Role selector */}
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
                      className={`rounded-xl border px-3.5 py-2.5 text-left transition-colors duration-150 ${
                        role === r
                          ? "border-emerald-700 bg-emerald-50 text-emerald-950"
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
                <input
                  id="reg-password"
                  type="password"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  onBlur={() => markTouched("password")}
                  placeholder="Create a password"
                  required
                  className={`${inputClass} ${inputStateClass(livePasswordErr, regPassword.length >= 6)}`}
                />
              </Field>

              {error && (
                <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="w-full rounded-xl bg-emerald-900 py-3 text-base font-bold text-white transition-colors duration-150 hover:bg-emerald-800 disabled:opacity-50"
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
