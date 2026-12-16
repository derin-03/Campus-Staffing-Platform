import type { ReactNode } from "react";

export const inputClass =
  "mt-1.5 block w-full rounded-full border-0 bg-[#F4F7F9] px-5 py-3 text-base text-[#1A1D2E] placeholder:text-[#1A1D2E]/40 transition-[background-color,box-shadow] duration-200 focus:bg-white focus:outline-none focus:ring-4";

export function inputStateClass(error?: string | null, valid?: boolean) {
  if (error) return "bg-red-50/70 ring-2 ring-red-400/70 focus:ring-red-200";
  if (valid) return "bg-[#7DE2DF]/15 ring-2 ring-[#35ACBE]/50 focus:ring-[#7DE2DF]/50";
  return "focus:ring-[#7DE2DF]/50";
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
      <label htmlFor={htmlFor} className="ml-2 text-sm font-bold text-[#1A1D2E]">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="ml-2 mt-1.5 text-sm font-medium text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${htmlFor}-hint`}
          className={`ml-2 mt-1.5 text-sm ${valid ? "font-medium text-[#35ACBE]" : "text-[#1A1D2E]/55"}`}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}