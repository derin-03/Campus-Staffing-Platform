import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getRequestUser } from "@/lib/auth-server";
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

    const caller = await getRequestUser(req);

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
    if (caller && caller.id !== record.student_id) {
      return NextResponse.json({ error: "This booking belongs to another student" }, { status: 403 });
    }
    if (record.status === "CONFIRMED") {
      return NextResponse.json({ error: "Check in before checking out" }, { status: 409 });
    }
    if (record.status === "COMPLETED") {
      return NextResponse.json({ error: "You have already checked out of this shift" }, { status: 409 });
    }
    if (record.checkout_otp !== otp) {
      return NextResponse.json({ error: "Invalid check-out OTP" }, { status: 400 });
    }

    // Check escrow has sufficient remaining balance before releasing payout
    const ledgerCheck = await sql`
      SELECT
        worker_pay_total::float AS worker_pay_total,
        COALESCE(released_amount, 0)::float AS released_amount,
        status
      FROM escrow_ledger
      WHERE shift_id = ${record.shift_id}
      LIMIT 1
    `;

    if (ledgerCheck.length > 0 && ledgerCheck[0].status === "PENDING") {
      return NextResponse.json(
        { error: "Shift escrow has not been funded yet" },
        { status: 409 }
      );
    }

    // Atomically flip CHECKED_IN -> COMPLETED once so a repeated request can never pay twice.
    const completed = await sql`
      UPDATE shift_assignments
      SET status = 'COMPLETED', checked_out_at = now()
      WHERE id = ${assignmentId} AND status = 'CHECKED_IN'
      RETURNING id
    `;
    if (completed.length === 0) {
      return NextResponse.json({ error: "You have already checked out of this shift" }, { status: 409 });
    }

    // Deduct pay_per_student from remaining escrow and credit student wallet immediately
    const ledgerUpdated = await sql`
      UPDATE escrow_ledger
      SET
        released_amount = COALESCE(released_amount, 0) + ${record.pay_per_student},
        status = CASE
          WHEN COALESCE(released_amount, 0) + ${record.pay_per_student} >= worker_pay_total THEN 'RELEASED'
          ELSE 'PARTIALLY_RELEASED'
        END
      WHERE shift_id = ${record.shift_id}
      RETURNING
        worker_pay_total::float AS worker_pay_total,
        released_amount::float AS released_amount,
        GREATEST(worker_pay_total - released_amount, 0)::float AS escrow_remaining,
        status
    `;

    const userRows = await sql`
      UPDATE users
      SET wallet_balance = wallet_balance + ${record.pay_per_student}
      WHERE id = ${record.student_id}
      RETURNING wallet_balance::float AS wallet_balance
    `;

    const new_wallet_balance = userRows[0]?.wallet_balance ?? 0;
    const escrow_remaining = ledgerUpdated[0]?.escrow_remaining ?? 0;
    const escrow_status = ledgerUpdated[0]?.status ?? "RELEASED";

    return NextResponse.json({
      status: "COMPLETED",
      paid_amount: record.pay_per_student,
      new_wallet_balance,
      escrow_remaining,
      escrow_status,
    });
  } catch (err) {
    console.error("Check-out error:", err);
    return NextResponse.json({ error: "Check-out failed" }, { status: 500 });
  }
}
