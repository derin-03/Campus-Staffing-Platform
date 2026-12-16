import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference")?.trim() ?? "";
    const shiftId = searchParams.get("shift_id")?.trim() ?? "";

    if (!reference && !shiftId) {
      return NextResponse.json({ error: "reference or shift_id is required" }, { status: 400 });
    }

    const rows = reference
      ? await sql`
          SELECT
            e.reference,
            e.status AS escrow_status,
            e.worker_pay_total::float AS worker_pay_total,
            e.platform_fee::float AS platform_fee,
            e.total_amount::float AS total_amount,
            s.id AS shift_id,
            s.title,
            s.campus_location,
            s.pay_per_student::float AS pay_per_student,
            s.slots_total,
            s.status AS shift_status
          FROM escrow_ledger e
          JOIN shifts s ON s.id = e.shift_id
          WHERE e.reference = ${reference}
          LIMIT 1
        `
      : await sql`
          SELECT
            e.reference,
            e.status AS escrow_status,
            e.worker_pay_total::float AS worker_pay_total,
            e.platform_fee::float AS platform_fee,
            e.total_amount::float AS total_amount,
            s.id AS shift_id,
            s.title,
            s.campus_location,
            s.pay_per_student::float AS pay_per_student,
            s.slots_total,
            s.status AS shift_status
          FROM escrow_ledger e
          JOIN shifts s ON s.id = e.shift_id
          WHERE e.shift_id = ${shiftId}
          LIMIT 1
        `;

    if (rows.length === 0) {
      return NextResponse.json({ error: "Checkout session not found" }, { status: 404 });
    }

    return NextResponse.json(rows[0]);
  } catch (err) {
    console.error("GET Novac checkout details error:", err);
    return NextResponse.json({ error: "Failed to load checkout details" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const isOfficialSuccess = body.notifyType === "successful" && body.data?.transactionReference;
    const reference = isOfficialSuccess
      ? String(body.data.transactionReference)
      : body.reference
        ? String(body.reference)
        : body.data?.reference
          ? String(body.data.reference)
          : null;
    const shift_id = body.shift_id ? String(body.shift_id) : null;

    if (!reference && !shift_id) {
      return NextResponse.json({ error: "reference or shift_id is required" }, { status: 400 });
    }

    let resolvedShiftId = shift_id;

    if (reference) {
      const ledgerRows = await sql`
        UPDATE escrow_ledger
        SET status = 'HELD'
        WHERE reference = ${reference}
        RETURNING shift_id
      `;
      if (ledgerRows.length > 0) {
        resolvedShiftId = ledgerRows[0].shift_id;
      }
    } else if (resolvedShiftId) {
      await sql`
        UPDATE escrow_ledger
        SET status = 'HELD'
        WHERE shift_id = ${resolvedShiftId}
      `;
    }

    if (!resolvedShiftId) {
      return NextResponse.json({ error: "Escrow record not found" }, { status: 404 });
    }

    const shiftRows = await sql`
      UPDATE shifts
      SET status = 'FUNDED_OPEN'
      WHERE id = ${resolvedShiftId}
      RETURNING id, status
    `;

    if (shiftRows.length === 0) {
      return NextResponse.json({ error: "Shift not found" }, { status: 404 });
    }

    return NextResponse.json({ received: true, shift: shiftRows[0] });
  } catch (err) {
    console.error("Novac webhook error:", err);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
