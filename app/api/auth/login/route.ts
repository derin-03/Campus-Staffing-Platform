import { NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const rows = await sql`
      SELECT id, full_name, email, phone, role, matric_number, password, verification_status,
             wallet_balance::float AS wallet_balance
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

    if (rows.length === 0 || rows[0].password !== password) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const { password: _pw, ...user } = rows[0];
    return NextResponse.json({ user, token: user.id });
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
