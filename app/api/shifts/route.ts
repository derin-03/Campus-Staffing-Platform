import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { UUID_REGEX, computeEscrow, firstError, validateShift } from "@/lib/validation";

function randomOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function GET() {
  try {
    const rows = await sql`
      SELECT
        id,
        vendor_id,
        title,
        description,
        campus_location,
        start_time,
        end_time,
        pay_per_student::float AS pay_per_student,
        slots_total,
        slots_filled,
        status,
        checkin_otp,
        checkout_otp,
        created_at
      FROM shifts
      ORDER BY created_at DESC
    `;
    return NextResponse.json(rows);
  } catch (err) {
    console.error("GET /api/shifts error:", err);
    return NextResponse.json({ error: "Failed to load shifts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const vendor_id = body.vendor_id ? String(body.vendor_id) : null;
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const campus_location = String(body.campus_location ?? "").trim();
    const start_time = String(body.start_time ?? "");
    const end_time = String(body.end_time ?? "");
    const pay_per_student = Number(body.pay_per_student ?? 0);
    const slots_total = Number(body.slots_total ?? 0);

    if (vendor_id && !UUID_REGEX.test(vendor_id)) {
      return NextResponse.json({ error: "Invalid vendor_id" }, { status: 400 });
    }

    const fields = validateShift({
      title,
      campus_location,
      start_time,
      end_time,
      pay_per_student,
      slots_total,
    });
    if (Object.keys(fields).length > 0) {
      return NextResponse.json({ error: firstError(fields), fields }, { status: 400 });
    }

    const checkin_otp = randomOtp();
    const checkout_otp = randomOtp();

    const shiftRows = await sql`
      INSERT INTO shifts (
        vendor_id, title, description, campus_location,
        start_time, end_time, pay_per_student, slots_total,
        slots_filled, status, checkin_otp, checkout_otp
      ) VALUES (
        ${vendor_id}, ${title}, ${description}, ${campus_location},
        ${start_time}, ${end_time}, ${pay_per_student}, ${slots_total},
        0, 'DRAFT', ${checkin_otp}, ${checkout_otp}
      )
      RETURNING
        id, vendor_id, title, description, campus_location,
        start_time, end_time, pay_per_student::float AS pay_per_student,
        slots_total, slots_filled, status, checkin_otp, checkout_otp, created_at
    `;

    const shift = shiftRows[0];
    const escrow = computeEscrow(pay_per_student, slots_total);
    const workerPayTotal = escrow.workerSubtotal;
    const platformFee = escrow.platformFee;
    const totalAmount = escrow.total;
    const reference = `NOVACSHIFT${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    let vendorEmail = "vendor@oau.edu.ng";
    if (vendor_id) {
      const vendorRows = await sql`SELECT email FROM users WHERE id = ${vendor_id} LIMIT 1`;
      if (vendorRows.length > 0 && vendorRows[0].email) {
        vendorEmail = String(vendorRows[0].email);
      }
    }

    await sql`
      INSERT INTO escrow_ledger (
        shift_id, vendor_id, reference, worker_pay_total, platform_fee, total_amount, status
      ) VALUES (
        ${shift.id}, ${vendor_id}, ${reference}, ${workerPayTotal}, ${platformFee}, ${totalAmount}, 'PENDING'
      )
    `;

    let checkout_url = `/payments/novac/mock?reference=${encodeURIComponent(reference)}&shift_id=${encodeURIComponent(shift.id)}`;

    if (process.env.NOVAC_SECRET_KEY) {
      try {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const novacRes = await fetch("https://api.novacpayment.com/api/v1/checkout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${process.env.NOVAC_SECRET_KEY}`,
          },
          body: JSON.stringify({
            amount: totalAmount,
            currency: "NGN",
            email: vendorEmail,
            reference,
            callbackUrl: `${appUrl}/vendor?reference=${reference}`,
          }),
        });
        if (novacRes.ok) {
          const novacData = await novacRes.json();
          const redirectUrl =
            novacData?.data?.paymentRedirectUrl ||
            novacData?.data?.checkoutUrl ||
            novacData?.data?.redirectUrl ||
            novacData?.checkout_url;
          if (redirectUrl) {
            checkout_url = redirectUrl;
          }
        }
      } catch (e) {
        console.warn("Novac API call failed, falling back to mock checkout:", e);
      }
    }

    return NextResponse.json({ shift, checkout_url }, { status: 201 });
  } catch (err) {
    console.error("POST /api/shifts error:", err);
    return NextResponse.json({ error: "Failed to create shift" }, { status: 500 });
  }
}
