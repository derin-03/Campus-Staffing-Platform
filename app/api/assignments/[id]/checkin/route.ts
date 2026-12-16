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
      SELECT a.id, a.student_id, a.status, s.checkin_otp
      FROM shift_assignments a
      JOIN shifts s ON s.id = a.shift_id
      WHERE a.id = ${assignmentId}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }
    if (caller && caller.id !== rows[0].student_id) {
      return NextResponse.json({ error: "This booking belongs to another student" }, { status: 403 });
    }
    if (rows[0].status === "CHECKED_IN") {
      return NextResponse.json({ error: "You are already checked in" }, { status: 409 });
    }
    if (rows[0].status === "COMPLETED") {
      return NextResponse.json({ error: "This shift is already completed" }, { status: 409 });
    }
    if (rows[0].checkin_otp !== otp) {
      return NextResponse.json({ error: "Invalid check-in OTP" }, { status: 400 });
    }

    const updated = await sql`
      UPDATE shift_assignments
      SET status = 'CHECKED_IN', checked_in_at = now()
      WHERE id = ${assignmentId} AND status = 'CONFIRMED'
      RETURNING id, shift_id, student_id, status, checked_in_at
    `;
    if (updated.length === 0) {
      return NextResponse.json({ error: "This assignment can no longer be checked in" }, { status: 409 });
    }

    return NextResponse.json({ assignment: updated[0] });
  } catch (err) {
    console.error("Check-in error:", err);
    return NextResponse.json({ error: "Check-in failed" }, { status: 500 });
  }
}
