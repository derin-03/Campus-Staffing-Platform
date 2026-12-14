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
      SELECT a.id, a.status, s.checkin_otp
      FROM shift_assignments a
      JOIN shifts s ON s.id = a.shift_id
      WHERE a.id = ${assignmentId}
      LIMIT 1
    `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Assignment not found" }, { status: 404 });
    }

    if (rows[0].checkin_otp !== otp) {
      return NextResponse.json({ error: "Invalid check-in OTP" }, { status: 400 });
    }

    const updated = await sql`
      UPDATE shift_assignments
      SET status = 'CHECKED_IN', checked_in_at = now()
      WHERE id = ${assignmentId}
      RETURNING id, shift_id, student_id, status, checked_in_at
    `;

    return NextResponse.json({ assignment: updated[0] });
  } catch (err) {
    console.error("Check-in error:", err);
    return NextResponse.json({ error: "Check-in failed" }, { status: 500 });
  }
}
