import { NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { firstError, normalizeMatric, validateRegister } from "@/lib/validation";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const full_name = String(body.full_name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    // Phone is validated exactly as sent: spaces, letters or wrong lengths are rejected.
    const phone = String(body.phone ?? "");
    const role = body.role === "VENDOR" ? "VENDOR" : "STUDENT";
    const rawMatric = body.matric_number ? String(body.matric_number) : "";
    const password = body.password ? String(body.password) : "";

    const fields = validateRegister({
      full_name,
      email,
      phone,
      role,
      matric_number: rawMatric,
      password,
    });
    if (Object.keys(fields).length > 0) {
      return NextResponse.json({ error: firstError(fields), fields }, { status: 400 });
    }

    const matric_number = role === "STUDENT" ? normalizeMatric(rawMatric) : null;

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "An account with this email already exists", fields: { email: "This email is already registered." } },
        { status: 409 }
      );
    }

    const rows = await sql`
      INSERT INTO users (full_name, email, phone, role, matric_number, password, verification_status)
      VALUES (${full_name}, ${email}, ${phone}, ${role}, ${matric_number}, ${password}, 'VERIFIED')
      RETURNING id, full_name, email, phone, role, matric_number, verification_status,
                wallet_balance::float AS wallet_balance
    `;

    const user = rows[0];
    return NextResponse.json({ user, token: user.id }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
