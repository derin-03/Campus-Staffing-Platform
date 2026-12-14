import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const shiftId = params.id;
    const body = await req.json();
    const studentId = String(body.student_id ?? "").trim();

    if (!studentId) {
      return NextResponse.json({ error: "student_id is required" }, { status: 400 });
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

    const shift = shiftRows[0];
    if (shift.slots_filled >= shift.slots_total) {
      return NextResponse.json({ error: "Shift is already full" }, { status: 409 });
    }

    const assignmentRows = await sql`
      INSERT INTO shift_assignments (shift_id, student_id, status)
      VALUES (${shiftId}, ${studentId}, 'CONFIRMED')
      RETURNING id, shift_id, student_id, status, created_at
    `;

    await sql`
      UPDATE shifts
      SET slots_filled = slots_filled + 1
      WHERE id = ${shiftId}
    `;

    return NextResponse.json({ assignment: assignmentRows[0] }, { status: 201 });
  } catch (err) {
    console.error("Claim shift error:", err);
    return NextResponse.json({ error: "Failed to claim shift" }, { status: 500 });
  }
}
