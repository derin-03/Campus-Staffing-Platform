import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const full_name = String(body.full_name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = body.phone ? String(body.phone).trim() : null;
    const role = body.role === "VENDOR" ? "VENDOR" : "STUDENT";
    const matric_number = body.matric_number ? String(body.matric_number).trim() : null;
    const password = body.password ? String(body.password) : "";

    if (!full_name || !email) {
      return NextResponse.json({ error: "full_name and email are required" }, { status: 400 });
    }

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json({ error: "An account with this email already exists" }, { status: 409 });
    }

    const rows = await sql`
      INSERT INTO users (full_name, email, phone, role, matric_number, password, verification_status)
      VALUES (${full_name}, ${email}, ${phone}, ${role}, ${matric_number}, ${password}, 'VERIFIED')
      RETURNING id, full_name, email, phone, role, matric_number, verification_status, wallet_balance
    `;

    const user = rows[0];
    return NextResponse.json({ user, token: user.id }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
