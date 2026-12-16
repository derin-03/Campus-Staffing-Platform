"use client";

import { useEffect, useState } from "react";
import {
  apiSaveBankAccount,
  apiWithdraw,
  Payout,
  StudentProfile,
} from "@/lib/api";
import {
  maskAccountNumber,
  PAYOUT_DESTINATIONS,
} from "@/lib/banks";
import { formatNaira } from "@/lib/format";
import {
  FieldErrors,
  MIN_WITHDRAWAL_AMOUNT,
  validateBankAccount,
  validateWithdrawalAmount,
} from "@/lib/validation";
import { Field, inputClass, inputStateClass } from "./Field";

interface WithdrawModalProps {
  open: boolean;
  onClose: () => void;
  studentId: string;
  studentName: string;
  walletBalance: number;
  profile: StudentProfile | null;
  onSuccess: (result: {
    newBalance?: number;
    payout?: Payout;
    updatedProfile?: StudentProfile;
    message: string;
  }) => void;
}

export function WithdrawModal({
  open,
  onClose,
  studentId,
  studentName,
  walletBalance,
  profile,
  onSuccess,
}: WithdrawModalProps) {
  const canWithdraw = walletBalance >= MIN_WITHDRAWAL_AMOUNT;
  const novacDest = PAYOUT_DESTINATIONS[0];
  const quickWallets = PAYOUT_DESTINATIONS.slice(1, 5);
  const banks = PAYOUT_DESTINATIONS.slice(5);

  const [bankCode, setBankCode] = useState(profile?.bank_code || novacDest.code);
  const [accountNumber, setAccountNumber] = useState(profile?.account_number || "");
  const [accountName, setAccountName] = useState(profile?.account_name || studentName);
  const [amount, setAmount] = useState(canWithdraw ? String(walletBalance) : "");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Payout | null>(null);

  useEffect(() => {
    if (!open) return;
    setBankCode(profile?.bank_code || novacDest.code);
    setAccountNumber(profile?.account_number || "");
    setAccountName(profile?.account_name || studentName);
    setAmount(walletBalance >= MIN_WITHDRAWAL_AMOUNT ? String(walletBalance) : "");
    setFieldErrors({});
    setError(null);
    setReceipt(null);
  }, [open, profile, studentName, walletBalance, novacDest.code]);

  if (!open) return null;

  const selectedDest =
    PAYOUT_DESTINATIONS.find((d) => d.code === bankCode) ?? novacDest;

  async function handleSaveOnly(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const errors = validateBankAccount({
      bank_code: selectedDest.code,
      bank_name: selectedDest.name,
      account_number: accountNumber,
      account_name: accountName,
    });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setBusy(true);
    try {
      const res = await apiSaveBankAccount({
        student_id: studentId,
        bank_code: selectedDest.code,
        bank_name: selectedDest.name,
        account_number: accountNumber.trim(),
        account_name: accountName.trim(),
      });
      onSuccess({
        updatedProfile: res.student,
        message: `Saved ${selectedDest.name} (${maskAccountNumber(accountNumber)}) as your payout account.`,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save payout account");
    } finally {
      setBusy(false);
    }
  }

  async function handleWithdraw(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const parsedAmount = Number(amount);
    const amountErr = validateWithdrawalAmount(parsedAmount, walletBalance);
    const bankErrors = validateBankAccount({
      bank_code: selectedDest.code,
      bank_name: selectedDest.name,
      account_number: accountNumber,
      account_name: accountName,
    });

    const allErrors: FieldErrors = { ...bankErrors };
    if (amountErr) allErrors.amount = amountErr;
    setFieldErrors(allErrors);
    if (Object.keys(allErrors).length > 0) return;

    setBusy(true);
    try {
      const res = await apiWithdraw({
        student_id: studentId,
        amount: parsedAmount,
        bank_code: selectedDest.code,
        bank_name: selectedDest.name,
        account_number: accountNumber.trim(),
        account_name: accountName.trim(),
      });
      setReceipt(res.payout);
      onSuccess({
        newBalance: res.new_wallet_balance,
        payout: res.payout,
        message: `Sent ${formatNaira(res.payout.amount)} to ${res.payout.bank_name} (${maskAccountNumber(res.payout.account_number)}).`,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Withdrawal failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="withdraw-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1D2E]/60 p-4 backdrop-blur-sm"
    >
      <div className="enter-fade max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-[40px] bg-white p-7 shadow-[0_24px_64px_-16px_rgba(26,29,46,0.35)] sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="withdraw-modal-title" className="text-2xl font-extrabold tracking-tight text-[#1A1D2E]">
              {receipt
                ? "Money sent!"
                : canWithdraw
                  ? "Withdraw your pay"
                  : "Set up your payout account"}
            </h2>
            <p className="mt-1 text-sm text-[#1A1D2E]/60">
              {receipt
                ? "Processed via Novac Direct Payouts."
                : canWithdraw
                  ? `Available balance: ${formatNaira(walletBalance)}`
                  : "Save where you want your earnings sent as soon as you finish a gig."}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-tonal h-9 w-9 shrink-0 p-0 text-sm font-bold"
          >
            ✕
          </button>
        </div>

        {receipt ? (
          <div className="mt-6 space-y-5">
            <div className="rounded-[32px] bg-[#1A1D2E] p-6 text-[#F9FAFB]">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-[#7DE2DF]/20 px-3 py-1 text-xs font-bold text-[#7DE2DF]">
                  Novac Direct Payout · Completed
                </span>
                <span className="text-xs font-semibold text-[#F9FAFB]/60">{selectedDest.eta}</span>
              </div>
              <p className="tabular mt-4 text-4xl font-extrabold tracking-tight">
                {formatNaira(receipt.amount)}
              </p>
              <p className="mt-2 text-sm text-[#F9FAFB]/80">
                Sent to <strong>{receipt.bank_name}</strong> ({maskAccountNumber(receipt.account_number)})
              </p>
              <p className="mt-1 text-xs text-[#F9FAFB]/55">
                Account name: {receipt.account_name} · Ref: {receipt.reference}
              </p>
            </div>
            <button type="button" onClick={onClose} className="btn-laguna w-full py-3.5 text-base">
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={canWithdraw ? handleWithdraw : handleSaveOnly} className="mt-6 space-y-5" noValidate>
            {/* Priority #1: Novac Customer App */}
            <div>
              <p className="ml-2 text-sm font-bold text-[#1A1D2E]">Where should we send your money?</p>
              <button
                type="button"
                onClick={() => setBankCode(novacDest.code)}
                className={`pressable mt-2 flex w-full items-center justify-between gap-3 rounded-[28px] p-4 text-left ${
                  bankCode === novacDest.code
                    ? "bg-[#1A1D2E] text-[#F9FAFB] ring-2 ring-[#35ACBE]"
                    : "bg-[#F4F7F9] text-[#1A1D2E] hover:bg-[#EDF3F6]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-base font-extrabold">{novacDest.name}</span>
                    <span className="rounded-full bg-[#7DE2DF] px-2.5 py-0.5 text-[11px] font-extrabold text-[#1A1D2E]">
                      {novacDest.badge}
                    </span>
                  </div>
                  <p
                    className={`mt-1 text-xs ${
                      bankCode === novacDest.code ? "text-[#F9FAFB]/70" : "text-[#1A1D2E]/60"
                    }`}
                  >
                    Fastest settlement directly into your Novac wallet.
                  </p>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                    bankCode === novacDest.code
                      ? "bg-[#7DE2DF] text-[#1A1D2E]"
                      : "bg-white text-transparent ring-1 ring-[#1A1D2E]/15"
                  }`}
                >
                  ✓
                </span>
              </button>

              {/* Popular Nigerian Mobile Wallets */}
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {quickWallets.map((w) => (
                  <button
                    key={w.code}
                    type="button"
                    onClick={() => setBankCode(w.code)}
                    className={`pressable rounded-full px-3 py-2.5 text-center text-xs font-bold ${
                      bankCode === w.code
                        ? "bg-[#7DE2DF]/40 text-[#1A1D2E] ring-2 ring-[#35ACBE]"
                        : "bg-[#F4F7F9] text-[#1A1D2E]/75 hover:text-[#1A1D2E]"
                    }`}
                  >
                    {w.shortName}
                  </button>
                ))}
              </div>

              {/* Other Nigerian Banks Dropdown */}
              <div className="mt-3">
                <label htmlFor="other-bank-select" className="sr-only">
                  Or choose another Nigerian bank
                </label>
                <select
                  id="other-bank-select"
                  value={banks.some((b) => b.code === bankCode) ? bankCode : ""}
                  onChange={(e) => {
                    if (e.target.value) setBankCode(e.target.value);
                  }}
                  className="block w-full rounded-full border-0 bg-[#F4F7F9] px-5 py-3 text-sm font-semibold text-[#1A1D2E] focus:bg-white focus:outline-none focus:ring-4 focus:ring-[#7DE2DF]/50"
                >
                  <option value="">Or pick another Nigerian bank (GTBank, Access, UBA...)</option>
                  {banks.map((b) => (
                    <option key={b.code} value={b.code}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field
                label={bankCode === "NOVAC" ? "Novac 10-digit account" : "10-digit account number"}
                htmlFor="withdraw-acct"
                error={fieldErrors.account_number}
                hint="10 digits, no spaces"
              >
                <input
                  id="withdraw-acct"
                  inputMode="numeric"
                  maxLength={10}
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="8034567890"
                  required
                  className={`${inputClass} tabular ${inputStateClass(
                    fieldErrors.account_number,
                    accountNumber.length === 10
                  )}`}
                />
              </Field>

              <Field
                label="Account name"
                htmlFor="withdraw-name"
                error={fieldErrors.account_name}
              >
                <input
                  id="withdraw-name"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Chidi Okonkwo"
                  required
                  className={`${inputClass} ${inputStateClass(
                    fieldErrors.account_name,
                    accountName.trim().length >= 2
                  )}`}
                />
              </Field>
            </div>

            {canWithdraw && (
              <Field
                label="Amount to withdraw (₦)"
                htmlFor="withdraw-amount"
                error={fieldErrors.amount}
                hint={`Min ${formatNaira(MIN_WITHDRAWAL_AMOUNT)} · Max ${formatNaira(walletBalance)}`}
              >
                <input
                  id="withdraw-amount"
                  type="number"
                  min={MIN_WITHDRAWAL_AMOUNT}
                  max={walletBalance}
                  step="100"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className={`${inputClass} tabular ${inputStateClass(fieldErrors.amount)}`}
                />
                <div className="mt-2 flex gap-2">
                  {walletBalance >= MIN_WITHDRAWAL_AMOUNT * 2 && (
                    <button
                      type="button"
                      onClick={() => setAmount(String(Math.floor(walletBalance / 2)))}
                      className="btn-tonal px-3.5 py-1.5 text-xs"
                    >
                      Half ({formatNaira(Math.floor(walletBalance / 2))})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setAmount(String(walletBalance))}
                    className="btn-tonal px-3.5 py-1.5 text-xs"
                  >
                    All ({formatNaira(walletBalance)})
                  </button>
                </div>
              </Field>
            )}

            {error && (
              <div role="alert" className="rounded-full bg-red-50 px-5 py-3 text-center text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              <button
                type="submit"
                disabled={busy}
                className="btn-laguna w-full py-3.5 text-base disabled:opacity-50"
              >
                {busy
                  ? canWithdraw
                    ? "Sending money..."
                    : "Saving account..."
                  : canWithdraw
                    ? `Send ${formatNaira(Number(amount) || 0)} to ${selectedDest.shortName}`
                    : `Save ${selectedDest.shortName} account`}
              </button>
              {canWithdraw && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSaveOnly}
                  className="btn-tonal w-full py-2.5 text-xs"
                >
                  Just save account without withdrawing
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
