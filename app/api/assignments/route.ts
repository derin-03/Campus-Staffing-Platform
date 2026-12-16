import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { UUID_REGEX } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// GET /api/assignments?student_id=<uuid>
// Returns the student's profile (incl. live wallet balance) and their shift assignments.
// Shift OTPs are deliberately NOT included: students must get them from the vendor on site.
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const studentId = searchParams.get("student_id")?.trim() ?? "";

    if (!UUID_REGEX.test(studentId)) {
      return NextResponse.json({ error: "A valid student_id is required" }, { status: 400 });
    }

    const studentRows = await sql`
      SELECT id, full_name, email, role, matric_number, verification_status,
             wallet_balance::float AS wallet_balance,
             bank_code, bank_name, account_number, account_name
      FROM users
      WHERE id = ${studentId}
      LIMIT 1
    `;

    if (studentRows.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }

    const assignments = await sql`
      SELECT
        a.id,
        a.shift_id,
        a.status,
        a.checked_in_at,
        a.checked_out_at,
        a.created_at,
        s.title,
        s.campus_location,
        s.start_time,
        s.end_time,
        s.pay_per_student::float AS pay_per_student
      FROM shift_assignments a
      JOIN shifts s ON s.id = a.shift_id
      WHERE a.student_id = ${studentId}
      ORDER BY a.created_at DESC
    `;

    const payouts = await sql`
      SELECT
        id,
        student_id,
        amount::float AS amount,
        bank_code,
        bank_name,
        account_number,
        account_name,
        reference,
        provider,
        status,
        created_at
      FROM payouts
      WHERE student_id = ${studentId}
      ORDER BY created_at DESC
      LIMIT 30
    `;

    return NextResponse.json(
      { student: studentRows[0], assignments, payouts },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/assignments error:", err);
    return NextResponse.json({ error: "Failed to load assignments" }, { status: 500 });
  }
}
