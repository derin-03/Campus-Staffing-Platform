import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const reference = searchParams.get("reference")?.trim();

    if (!reference) {
      return NextResponse.json({ error: "reference query parameter is required" }, { status: 400 });
    }

    if (!process.env.NOVAC_SECRET_KEY) {
      return NextResponse.json({ error: "NOVAC_SECRET_KEY is not configured" }, { status: 500 });
    }

    const verifyRes = await fetch(
      `https://api.novacpayment.com/api/v1/checkout/${encodeURIComponent(reference)}/verify`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${process.env.NOVAC_SECRET_KEY}`,
        },
      }
    );

    const novacData = await verifyRes.json().catch(() => null);
    const status = novacData?.data?.status ?? novacData?.status;

    if (!verifyRes.ok || status !== "successful") {
      return NextResponse.json(
        { verified: false, status: status ?? "failed" },
        { status: verifyRes.ok ? 200 : verifyRes.status }
      );
    }

    const ledgerRows = await sql`
      UPDATE escrow_ledger
      SET status = 'HELD'
      WHERE reference = ${reference}
      RETURNING shift_id
    `;

    if (ledgerRows.length > 0) {
      await sql`
        UPDATE shifts
        SET status = 'FUNDED_OPEN'
        WHERE id = ${ledgerRows[0].shift_id}
      `;
    }

    return NextResponse.json({
      verified: true,
      status: "successful",
      shift_id: ledgerRows[0]?.shift_id ?? null,
    });
  } catch (err) {
    console.error("Novac verify error:", err);
    return NextResponse.json({ error: "Verification failed" }, { status: 500 });
  }
}
