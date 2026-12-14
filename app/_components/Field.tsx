import type { ReactNode } from "react";

export const inputClass =
  "mt-1.5 block w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-slate-900 placeholder:text-slate-400 transition-colors duration-150 focus:outline-none focus:ring-4";

export function inputStateClass(error?: string | null, valid?: boolean) {
  if (error) return "border-red-400 focus:border-red-500 focus:ring-red-100";
  if (valid) return "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-100";
  return "border-slate-300 focus:border-emerald-600 focus:ring-emerald-100";
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  valid,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string | null;
  hint?: ReactNode;
  valid?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-slate-800">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="mt-1.5 text-sm text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className={`mt-1.5 text-sm ${valid ? "text-emerald-700" : "text-slate-500"}`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
