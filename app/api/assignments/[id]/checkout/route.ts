import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { UUID_REGEX, validateOtp } from "@/lib/validation";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const assignmentId = params.id;
    const body = await req.json();
    const otp = String(body.otp ?? "").trim();

    if (!UUID_REGEX.test(assignmentId)) {
      return NextResponse.json({ error: "Invalid assignment id" }, { status: 400 });
    }
    const otpError = validateOtp(otp);
    if (otpError) {
      return NextResponse.json({ error: otpError }, { status: 400 });
    }

    const rows = await sql`
      SELECT
        a.id,
        a.shift_id,
        a.student_id,
        a.status,
        s.checkout_otp,
        s.pay_per_student::float AS pay_per_student
      FROM shift_assignments a
      JOIN shifts s ON s.id = a.shift_id
      WHERE a.id = ${assignmentId}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    const record = rows[0];
    if (record.status === "CONFIRMED") {
      return NextResponse.json({ error: "Check in before checking out" }, { status: 409 });
    }
    if (record.status === "COMPLETED") {
      return NextResponse.json({ error: "You have already checked out of this shift" }, { status: 409 });
    }
    if (record.checkout_otp !== otp) {
      return NextResponse.json({ error: "Invalid check-out OTP" }, { status: 400 });
    }

    // Only flip CHECKED_IN -> COMPLETED once, so a repeated request can never pay twice.
    const completed = await sql`
      UPDATE shift_assignments
      SET status = 'COMPLETED', checked_out_at = now()
      WHERE id = ${assignmentId} AND status = 'CHECKED_IN'
      RETURNING id
    `;
    if (completed.length === 0) {
      return NextResponse.json({ error: "You have already checked out of this shift" }, { status: 409 });
    }

    const userRows = await sql`
      UPDATE users
      SET wallet_balance = wallet_balance + ${record.pay_per_student}
      WHERE id = ${record.student_id}
      RETURNING wallet_balance::float AS wallet_balance
    `;

    await sql`
      UPDATE escrow_ledger
      SET status = 'RELEASED'
      WHERE shift_id = ${record.shift_id}
    `;

    const new_wallet_balance = userRows[0]?.wallet_balance ?? 0;
    return NextResponse.json({ status: "COMPLETED", new_wallet_balance });
  } catch (err) {
    console.error("Check-out error:", err);
    return NextResponse.json({ error: "Check-out failed" }, { status: 500 });
  }
}
