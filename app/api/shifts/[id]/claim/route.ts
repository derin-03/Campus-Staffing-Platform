import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { UUID_REGEX } from "@/lib/validation";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const shiftId = params.id;
    const body = await req.json();
    const studentId = String(body.student_id ?? "").trim();

    if (!UUID_REGEX.test(shiftId)) {
      return NextResponse.json({ error: "Invalid shift id" }, { status: 400 });
    }
    if (!UUID_REGEX.test(studentId)) {
      return NextResponse.json({ error: "A valid student_id is required" }, { status: 400 });
    }

    const studentRows = await sql`SELECT id, role FROM users WHERE id = ${studentId} LIMIT 1`;
    if (studentRows.length === 0) {
      return NextResponse.json({ error: "Student not found" }, { status: 404 });
    }
    if (studentRows[0].role !== "STUDENT") {
      return NextResponse.json({ error: "Only student accounts can claim shifts" }, { status: 403 });
    }

    const shiftRows = await sql`
      SELECT id, slots_total, slots_filled, status
      FROM shifts
      WHERE id = ${shiftId}
      LIMIT 1
    `;
    if (shiftRows.length === 0) {
      return NextResponse.json({ error: "Shift not found" }, { status: 404 });
    }
    if (shiftRows[0].status !== "FUNDED_OPEN") {
      return NextResponse.json(
        { error: "This shift is not funded and open for claims yet" },
        { status: 409 }
      );
    }

    // Rule: a student can only hold one slot per shift.
    const existing = await sql`
      SELECT id FROM shift_assignments
      WHERE shift_id = ${shiftId} AND student_id = ${studentId}
      LIMIT 1
    `;
    if (existing.length > 0) {
      return NextResponse.json({ error: "You have already claimed this shift" }, { status: 409 });
    }

    // Rule: no claims once slots_filled >= slots_total.
    // The conditional UPDATE reserves a slot atomically so two simultaneous claims
    // can never overfill the shift.
    const reserved = await sql`
      UPDATE shifts
      SET slots_filled = slots_filled + 1
      WHERE id = ${shiftId} AND slots_filled < slots_total
      RETURNING id
    `;
    if (reserved.length === 0) {
      return NextResponse.json({ error: "Shift is already full" }, { status: 409 });
    }

    try {
      const assignmentRows = await sql`
        INSERT INTO shift_assignments (shift_id, student_id, status)
        VALUES (${shiftId}, ${studentId}, 'CONFIRMED')
        RETURNING id, shift_id, student_id, status, created_at
      `;
      return NextResponse.json({ assignment: assignmentRows[0] }, { status: 201 });
    } catch (insertErr) {
      // Give the reserved slot back if the assignment could not be saved.
      await sql`UPDATE shifts SET slots_filled = GREATEST(slots_filled - 1, 0) WHERE id = ${shiftId}`;
      throw insertErr;
    }
  } catch (err) {
    console.error("Claim shift error:", err);
    return NextResponse.json({ error: "Failed to claim shift" }, { status: 500 });
  }
}
