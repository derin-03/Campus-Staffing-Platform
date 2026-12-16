import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { getRequestUser } from "@/lib/auth-server";
import { UUID_REGEX, computeEscrow, firstError, validateShift } from "@/lib/validation";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

function randomOtp(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

export async function GET(req: Request) {
  try {
    const caller = await getRequestUser(req);
    const isVendor = caller?.role === "VENDOR";

    const rows = isVendor
      ? await sql`
          SELECT
            s.id,
            s.vendor_id,
            s.title,
            s.description,
            s.campus_location,
            s.start_time,
            s.end_time,
            s.pay_per_student::float AS pay_per_student,
            s.slots_total,
            s.slots_filled,
            s.status,
            s.checkin_otp,
            s.checkout_otp,
            s.created_at,
            e.reference AS escrow_reference,
            e.status AS escrow_status,
            e.split_code,
            COALESCE(e.split_configured, true) AS split_configured,
            COALESCE(e.worker_pay_total, s.pay_per_student * s.slots_total)::float AS worker_pay_total,
            COALESCE(e.platform_fee, ROUND(s.pay_per_student * s.slots_total * 0.1, 2))::float AS platform_fee,
            COALESCE(e.total_amount, s.pay_per_student * s.slots_total * 1.1)::float AS total_amount,
            COALESCE(e.released_amount, 0)::float AS released_amount,
            GREATEST(
              COALESCE(e.worker_pay_total, s.pay_per_student * s.slots_total) - COALESCE(e.released_amount, 0),
              0
            )::float AS escrow_remaining
          FROM shifts s
          LEFT JOIN escrow_ledger e ON e.shift_id = s.id
          WHERE s.vendor_id = ${caller.id}
          ORDER BY s.created_at DESC
        `
      : await sql`
          SELECT
            s.id,
            s.vendor_id,
            s.title,
            s.description,
            s.campus_location,
            s.start_time,
            s.end_time,
            s.pay_per_student::float AS pay_per_student,
            s.slots_total,
            s.slots_filled,
            s.status,
            s.created_at,
            e.reference AS escrow_reference,
            e.status AS escrow_status,
            COALESCE(e.split_configured, true) AS split_configured,
            COALESCE(e.worker_pay_total, s.pay_per_student * s.slots_total)::float AS worker_pay_total,
            COALESCE(e.platform_fee, ROUND(s.pay_per_student * s.slots_total * 0.1, 2))::float AS platform_fee,
            COALESCE(e.total_amount, s.pay_per_student * s.slots_total * 1.1)::float AS total_amount,
            COALESCE(e.released_amount, 0)::float AS released_amount,
            GREATEST(
              COALESCE(e.worker_pay_total, s.pay_per_student * s.slots_total) - COALESCE(e.released_amount, 0),
              0
            )::float AS escrow_remaining
          FROM shifts s
          LEFT JOIN escrow_ledger e ON e.shift_id = s.id
          ORDER BY s.created_at DESC
        `;

    // For businesses, attach the live student roster for each of their jobs.
    if (isVendor && rows.length > 0) {
      const rosterRows = await sql`
        SELECT
          a.id AS assignment_id,
          a.shift_id,
          a.student_id,
          a.status,
          a.checked_in_at,
          a.checked_out_at,
          u.full_name,
          u.matric_number,
          u.phone
        FROM shift_assignments a
        JOIN shifts s ON s.id = a.shift_id
        JOIN users u ON u.id = a.student_id
        WHERE s.vendor_id = ${caller.id}
        ORDER BY a.created_at ASC
      `;

      const byShift = new Map<string, typeof rosterRows>();
      for (const r of rosterRows) {
        const list = byShift.get(r.shift_id) ?? [];
        list.push(r);
        byShift.set(r.shift_id, list);
      }

      const enriched = rows.map((row) => ({
        ...row,
        roster: byShift.get(row.id) ?? [],
      }));
      return NextResponse.json(enriched, { headers: { "Cache-Control": "no-store" } });
    }

    return NextResponse.json(rows, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("GET /api/shifts error:", err);
    return NextResponse.json({ error: "Failed to load shifts" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const caller = await getRequestUser(req);
    const body = await req.json();
    const vendor_id = caller?.id ?? (body.vendor_id ? String(body.vendor_id) : null);
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const campus_location = String(body.campus_location ?? "").trim();
    const start_time = String(body.start_time ?? "");
    const end_time = String(body.end_time ?? "");
    const pay_per_student = Number(body.pay_per_student ?? 0);
    const slots_total = Number(body.slots_total ?? 0);

    if (!vendor_id || !UUID_REGEX.test(vendor_id)) {
      return NextResponse.json({ error: "A valid vendor account is required" }, { status: 401 });
    }

    const vendorRows = await sql`SELECT id, email, role FROM users WHERE id = ${vendor_id} LIMIT 1`;
    if (vendorRows.length === 0) {
      return NextResponse.json({ error: "Vendor account not found" }, { status: 404 });
    }
    if (vendorRows[0].role !== "VENDOR") {
      return NextResponse.json({ error: "Only vendor accounts can post shifts" }, { status: 403 });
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
    const vendorEmail = String(vendorRows[0].email || "business@stint.app");

    let splitCode: string | null = null;
    let splitConfigured = true;
    let checkout_url = `/payments/novac/mock?reference=${encodeURIComponent(reference)}&shift_id=${encodeURIComponent(shift.id)}`;

    if (process.env.NOVAC_SECRET_KEY) {
      const novacHeaders = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NOVAC_SECRET_KEY}`,
      };

      // Step 1: Register Automated Split Settlement rule with Novac (10% Stint fee / 90% Student payout pool).
      try {
        const splitRes = await fetch("https://api.novacpayment.com/api/v1/split-payment", {
          method: "POST",
          headers: novacHeaders,
          body: JSON.stringify({
            name: `Stint Split · ${title.slice(0, 40)}`,
            type: "flat",
            currency: "NGN",
            reference: `${reference}SPLIT`,
            subaccounts: [
              {
                role: "STUDENT_PAYOUT_POOL",
                amount: workerPayTotal,
                shareType: "flat",
              },
              {
                role: "STINT_PLATFORM_FEE",
                amount: platformFee,
                shareType: "flat",
              },
            ],
          }),
        });
        if (splitRes.ok) {
          const splitData = await splitRes.json().catch(() => null);
          splitCode =
            splitData?.data?.splitCode ||
            splitData?.data?.code ||
            splitData?.splitCode ||
            `${reference}SPLIT`;
          splitConfigured = true;
        }
      } catch (e) {
        console.warn("Novac split-payment registration fell back to local split config:", e);
      }

      // Step 2: Initiate Novac checkout with splitPayment: true.
      try {
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
        const novacRes = await fetch("https://api.novacpayment.com/api/v1/checkout", {
          method: "POST",
          headers: novacHeaders,
          body: JSON.stringify({
            amount: totalAmount,
            currency: "NGN",
            email: vendorEmail,
            reference,
            splitPayment: true,
            ...(splitCode ? { splitCode } : {}),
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

    await sql`
      INSERT INTO escrow_ledger (
        shift_id, vendor_id, reference, worker_pay_total, platform_fee, total_amount,
        released_amount, split_code, split_configured, status
      ) VALUES (
        ${shift.id}, ${vendor_id}, ${reference}, ${workerPayTotal}, ${platformFee}, ${totalAmount},
        0, ${splitCode}, ${splitConfigured}, 'PENDING'
      )
    `;

    return NextResponse.json(
      {
        shift: {
          ...shift,
          escrow_reference: reference,
          escrow_status: "PENDING",
          worker_pay_total: workerPayTotal,
          platform_fee: platformFee,
          total_amount: totalAmount,
          released_amount: 0,
          escrow_remaining: workerPayTotal,
          split_code: splitCode,
          split_configured: splitConfigured,
          roster: [],
        },
        checkout_url,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/shifts error:", err);
    return NextResponse.json({ error: "Failed to create shift" }, { status: 500 });
  }
}
