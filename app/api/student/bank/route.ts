import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getRequestUser } from "@/lib/auth-server";
import { UUID_REGEX, firstError, validateBankAccount } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// PUT /api/student/bank
// Saves a student's preferred payout destination (Novac Customer App prioritized, OPay, or Nigerian bank).
export async function PUT(req: Request) {
  try {
    const body = await req.json();
    const caller = await getRequestUser(req);
    const studentId = String(body.student_id ?? caller?.id ?? "").trim();

    if (!UUID_REGEX.test(studentId)) {
      return NextResponse.json({ error: "A valid student_id is required" }, { status: 400 });
    }
    if (caller && caller.id !== studentId) {
      return NextResponse.json({ error: "You can only update your own payout account" }, { status: 403 });
    }

    const bank_code = String(body.bank_code ?? "").trim();
    const bank_name = String(body.bank_name ?? "").trim();
    const account_number = String(body.account_number ?? "").trim();
    const account_name = String(body.account_name ?? "").trim();

    const errors = validateBankAccount({ bank_code, bank_name, account_number, account_name });
    const errMsg = firstError(errors);
    if (errMsg) {
      return NextResponse.json({ error: errMsg, fieldErrors: errors }, { status: 400 });
    }

    const rows = await sql`
      UPDATE users
      SET
        bank_code = ${bank_code},
        bank_name = ${bank_name},
        account_number = ${account_number},
        account_name = ${account_name}
      WHERE id = ${studentId} AND role = 'STUDENT'
      RETURNING
        id, full_name, email, role, matric_number, verification_status,
        wallet_balance::float AS wallet_balance,
        bank_code, bank_name, account_number, account_name
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Student account not found" }, { status: 404 });
    }

    return NextResponse.json({ student: rows[0] });
  } catch (err) {
    console.error("Save bank account error:", err);
    return NextResponse.json({ error: "Failed to save payout account" }, { status: 500 });
  }
}
