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
      VALUES ('OAU Convocation Committee', 'convocation@oauife.edu.ng', '08000000001', 'VENDOR', 'VERIFIED')
      ON CONFLICT (email) DO UPDATE SET full_name = EXCLUDED.full_name
      RETURNING id
    `;
    const vendorId = vendorRows[0].id;

    await sql`
      INSERT INTO shifts (
        vendor_id, title, description, campus_location,
        start_time, end_time, pay_per_student, slots_total, slots_filled,
        status, checkin_otp, checkout_otp
      ) VALUES
      (
        ${vendorId},
        'OAU Convocation Ushering & Guest Protocol',
        'Assist graduating students, parents, and dignitaries with seating and programme booklets.',
        'Oduduwa Hall, OAU Campus',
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
        'Convocation Catering & Refreshment Logistics',
        'Coordinate VIP refreshment packs and water distribution at the pavilion.',
        'Amphitheatre, OAU Campus',
        now() + interval '2 days',
        now() + interval '2 days 5 hours',
        4500,
        8,
        1,
        'FUNDED_OPEN',
        '7305',
        '2648'
      )
    `;
    console.log("Seeded 2 sample OAU convocation shifts.");
  } else {
    console.log(`Shifts table already has ${existing[0].count} rows; skipping seed.`);
  }

  console.log("Database initialized successfully.");
}

main().catch((err) => {
  console.error("DB init failed:", err);
  process.exit(1);
});
