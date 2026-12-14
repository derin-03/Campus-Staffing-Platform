import { sql } from "@/lib/db";
import { UUID_REGEX } from "@/lib/validation";

export interface RequestUser {
  id: string;
  role: "STUDENT" | "VENDOR";
  email: string;
  full_name: string;
}

export async function getRequestUser(req: Request): Promise<RequestUser | null> {
  const authHeader = req.headers.get("authorization") ?? "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!UUID_REGEX.test(token)) return null;

  const rows = await sql`
    SELECT id, role, email, full_name
    FROM users
    WHERE id = ${token}
    LIMIT 1
  `;
  if (rows.length === 0) return null;
  return rows[0] as RequestUser;
}
