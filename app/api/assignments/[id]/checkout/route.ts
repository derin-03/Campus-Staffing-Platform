import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const assignmentId = params.id;
    const body = await req.json();
    const otp = String(body.otp ?? "").trim();

    if (!otp) {
      return NextResponse.json({ error: "otp is required" }, { status: 400 });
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
    if (record.checkout_otp !== otp) {
      return NextResponse.json({ error: "Invalid check-out OTP" }, { status: 400 });
    }

    await sql`
      UPDATE shift_assignments
      SET status = 'COMPLETED', checked_out_at = now()
      WHERE id = ${assignmentId}
    `;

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
