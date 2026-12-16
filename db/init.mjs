import fs from "node:fs";
import path from "node:path";
import dotenv from "dotenv";
import { neon } from "@neondatabase/serverless";

dotenv.config({ path: ".env.local" });
dotenv.config();

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error("Missing DATABASE_URL in .env.local or .env");
  process.exit(1);
}

const sql = neon(databaseUrl);

async function main() {
  const schemaPath = path.join(process.cwd(), "db", "schema.sql");
  const schemaSql = fs.readFileSync(schemaPath, "utf8");

  const statements = schemaSql
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);

  for (const stmt of statements) {
    await sql.query(stmt);
  }

  const existing = await sql`SELECT COUNT(*)::int AS count FROM shifts`;
  if (existing[0].count === 0) {
    const vendorRows = await sql`
      INSERT INTO users (full_name, email, phone, role, verification_status)
      VALUES ('Campus Events Collective', 'events@stint.app', '08000000001', 'VENDOR', 'VERIFIED')
      ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
      RETURNING id
    `;
    const vendorId = vendorRows[0].id;

    const seededShifts = await sql`
      INSERT INTO shifts (
        vendor_id, title, description, campus_location,
        start_time, end_time, pay_per_student, slots_total, slots_filled,
        status, checkin_otp, checkout_otp
      ) VALUES
      (
        ${vendorId},
        'Tech Fair Registration & Guest Welcome',
        'Welcome attendees at the entrance desk, hand out badges, and guide speakers to the stage area.',
        'Student Union Building',
        now() + interval '1 day',
        now() + interval '1 day 6 hours',
        5000,
        10,
        2,
        'FUNDED_OPEN',
        '4821',
        '9134'
      ),
      (
        ${vendorId},
        'Weekend Pop-Up Drink & Snack Stand',
        'Help set up tables, serve cold drinks and snack packs, and keep the stand tidy.',
        'Central Campus Lawn',
        now() + interval '2 days',
        now() + interval '2 days 5 hours',
        4500,
        8,
        1,
        'FUNDED_OPEN',
        '7305',
        '2648'
      )
      RETURNING id, pay_per_student::float AS pay_per_student, slots_total
    `;

    for (const s of seededShifts) {
      const workerTotal = s.pay_per_student * s.slots_total;
      const platformFee = Math.round(workerTotal * 0.1 * 100) / 100;
      const totalAmount = workerTotal + platformFee;
      const ref = `NOVACSEED${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;
      await sql`
        INSERT INTO escrow_ledger (
          shift_id, vendor_id, reference, worker_pay_total, platform_fee, total_amount,
          released_amount, split_configured, status
        )
        VALUES (
          ${s.id}, ${vendorId}, ${ref}, ${workerTotal}, ${platformFee}, ${totalAmount},
          0, true, 'HELD'
        )
      `;
    }
    console.log("Seeded 2 sample campus gigs with Novac split-settlement ledger rows.");
  } else {
    console.log(`Shifts table already has ${existing[0].count} rows; skipping seed.`);
  }

  console.log("Database initialized successfully.");
}

main().catch((err) => {
  console.error("DB init failed:", err);
  process.exit(1);
});
