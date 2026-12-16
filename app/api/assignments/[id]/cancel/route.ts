import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getRequestUser } from "@/lib/auth-server";
import { UUID_REGEX } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

// POST /api/assignments/[id]/cancel
// Allows a student to drop a CONFIRMED booking before check-in, freeing the slot.
export async function POST(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const assignmentId = params.id;
    if (!UUID_REGEX.test(assignmentId)) {
      return NextResponse.json({ error: "Invalid assignment id" }, { status: 400 });
    }

    const caller = await getRequestUser(req);

    const rows = await sql`
      SELECT id, shift_id, student_id, status
      FROM shift_assignments
      WHERE id = ${assignmentId}
      LIMIT 1
    `;
    if (rows.length === 0) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    const record = rows[0];
    if (caller && caller.id !== record.student_id) {
      return NextResponse.json({ error: "This booking belongs to another student" }, { status: 403 });
    }
    if (record.status !== "CONFIRMED") {
      return NextResponse.json(
        { error: "You can only cancel a spot before checking in" },
        { status: 409 }
      );
    }

    const deleted = await sql`
      DELETE FROM shift_assignments
      WHERE id = ${assignmentId} AND status = 'CONFIRMED'
      RETURNING shift_id
    `;
    if (deleted.length === 0) {
      return NextResponse.json(
        { error: "This booking can no longer be cancelled" },
        { status: 409 }
      );
    }

    await sql`
      UPDATE shifts
      SET slots_filled = GREATEST(slots_filled - 1, 0)
      WHERE id = ${deleted[0].shift_id}
    `;

    return NextResponse.json({ cancelled: true });
  } catch (err) {
    console.error("Cancel assignment error:", err);
    return NextResponse.json({ error: "Could not cancel booking" }, { status: 500 });
  }
}
