import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getRequestUser } from "@/lib/auth-server";
import {
  UUID_REGEX,
  firstError,
  validateBankAccount,
  validateWithdrawalAmount,
} from "@/lib/validation";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// POST /api/student/withdraw
// Sends a student's earned wallet balance to their Novac Customer App, OPay, or Nigerian bank
// via the Novac Direct Payouts API (with instant sandbox settlement fallback when demoing).
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const caller = await getRequestUser(req);
    const studentId = String(body.student_id ?? caller?.id ?? "").trim();

    if (!UUID_REGEX.test(studentId)) {
      return NextResponse.json({ error: "A valid student_id is required" }, { status: 400 });
    }
    if (caller && caller.id !== studentId) {
      return NextResponse.json({ error: "You can only withdraw from your own wallet" }, { status: 403 });
    }

    const userRows = await sql`
      SELECT
        id, full_name, email, role,
        wallet_balance::float AS wallet_balance,
        bank_code, bank_name, account_number, account_name
      FROM users
      WHERE id = ${studentId}
      LIMIT 1
    `;
    if (userRows.length === 0) {
      return NextResponse.json({ error: "Student account not found" }, { status: 404 });
    }
    const student = userRows[0];
    if (student.role !== "STUDENT") {
      return NextResponse.json({ error: "Only student wallets can withdraw earnings" }, { status: 403 });
    }

    const amount = Number(body.amount);
    const amountErr = validateWithdrawalAmount(amount, student.wallet_balance);
    if (amountErr) {
      return NextResponse.json({ error: amountErr }, { status: 400 });
    }

    const bank_code = String(body.bank_code ?? student.bank_code ?? "").trim();
    const bank_name = String(body.bank_name ?? student.bank_name ?? "").trim();
    const account_number = String(body.account_number ?? student.account_number ?? "").trim();
    const account_name = String(body.account_name ?? student.account_name ?? student.full_name ?? "").trim();

    const bankErrors = validateBankAccount({ bank_code, bank_name, account_number, account_name });
    const bankErr = firstError(bankErrors);
    if (bankErr) {
      return NextResponse.json({ error: bankErr, fieldErrors: bankErrors }, { status: 400 });
    }

    // Atomically deduct from wallet and save latest payout destination so double-clicks cannot overdraw.
    const deducted = await sql`
      UPDATE users
      SET
        wallet_balance = wallet_balance - ${amount},
        bank_code = ${bank_code},
        bank_name = ${bank_name},
        account_number = ${account_number},
        account_name = ${account_name}
      WHERE id = ${studentId} AND wallet_balance >= ${amount}
      RETURNING wallet_balance::float AS wallet_balance
    `;
    if (deducted.length === 0) {
      return NextResponse.json({ error: "Insufficient wallet balance" }, { status: 409 });
    }

    const reference = `NOVACPAYOUT${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
    let mode: "novac_live" | "novac_sandbox" = "novac_sandbox";

    // Call Novac Direct Payouts API when NOVAC_SECRET_KEY is configured; fall back cleanly in sandbox/demo.
    if (process.env.NOVAC_SECRET_KEY) {
      try {
        const payoutRes = await fetch("https://api.novacpayment.com/api/v1/payouts", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.NOVAC_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reference,
            amount,
            currency: "NGN",
            bankCode: bank_code,
            bankName: bank_name,
            accountNumber: account_number,
            accountName: account_name,
            narration: `Stint student payout to ${bank_name}`,
            channel: bank_code === "NOVAC" ? "NOVAC_CUSTOMER_APP" : "BANK_TRANSFER",
          }),
        });
        if (payoutRes.ok) {
          mode = "novac_live";
        } else {
          console.warn("Novac Direct Payouts API returned non-OK, settling in sandbox mode:", payoutRes.status);
        }
      } catch (err) {
        console.warn("Novac Direct Payouts call failed, settling in sandbox mode:", err);
      }
    }

    const provider =
      bank_code === "NOVAC"
        ? "NOVAC_CUSTOMER_APP"
        : mode === "novac_live"
          ? "NOVAC_DIRECT_PAYOUT"
          : "NOVAC_DIRECT_PAYOUT_SANDBOX";

    const payoutRows = await sql`
      INSERT INTO payouts (
        student_id, amount, bank_code, bank_name, account_number, account_name,
        reference, provider, status
      )
      VALUES (
        ${studentId}, ${amount}, ${bank_code}, ${bank_name}, ${account_number}, ${account_name},
        ${reference}, ${provider}, 'COMPLETED'
      )
      RETURNING
        id, student_id, amount::float AS amount, bank_code, bank_name,
        account_number, account_name, reference, provider, status, created_at
    `;

    return NextResponse.json(
      {
        payout: payoutRows[0],
        new_wallet_balance: deducted[0].wallet_balance,
        mode,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Student withdraw error:", err);
    return NextResponse.json({ error: "Withdrawal failed" }, { status: 500 });
  }
}
