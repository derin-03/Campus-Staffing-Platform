export interface User {
  id: string;
  full_name: string;
  email: string;
  phone?: string;
  role?: "STUDENT" | "VENDOR";
  matric_number?: string;
  verification_status?: string;
  wallet_balance?: number | string;
}

export interface Shift {
  id: string;
  title: string;
  campus_location: string;
  start_time: string;
  end_time: string;
  pay_per_student: number;
  slots_total: number;
  slots_filled?: number;
  status?: string;
  checkin_otp?: string;
  checkout_otp?: string;
  vendor_id?: string | null;
  description?: string;
  escrow_reference?: string | null;
  escrow_status?: string | null;
  worker_pay_total?: number;
  platform_fee?: number;
  total_amount?: number;
  released_amount?: number;
  escrow_remaining?: number;
}

export interface Assignment {
  id: string;
  shift_id: string;
  status: "CONFIRMED" | "CHECKED_IN" | "COMPLETED" | string;
  checked_in_at: string | null;
  checked_out_at: string | null;
  created_at: string;
  title: string;
  campus_location: string;
  start_time: string;
  end_time: string;
  pay_per_student: number;
}

export interface StudentProfile {
  id: string;
  full_name: string;
  email: string;
  role: "STUDENT" | "VENDOR";
  matric_number: string | null;
  verification_status: string;
  wallet_balance: number;
}

export interface CreateShiftInput {
  vendor_id: string;
  title: string;
  description: string;
  campus_location: string;
  start_time: string;
  end_time: string;
  pay_per_student: number;
  slots_total: number;
}

const TOKEN_KEY = "token";
const USER_KEY = "user";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function getUser(): User | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as User;
  } catch {
    return null;
  }
}

export function setAuth(user: User, token: string) {
  if (typeof window !== "undefined") {
    window.localStorage.setItem(TOKEN_KEY, token);
    window.localStorage.setItem(USER_KEY, JSON.stringify(user));
  }
}

export function clearAuth() {
  if (typeof window !== "undefined") {
    window.localStorage.removeItem(TOKEN_KEY);
    window.localStorage.removeItem(USER_KEY);
  }
}

function headers(): Record<string, string> {
  const token = getToken();
  const h: Record<string, string> = { "Content-Type": "application/json" };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, {
    cache: "no-store",
    ...init,
    headers: { ...headers(), ...(init?.headers || {}) },
  });
  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const body = await res.json();
      if (body && typeof body === "object" && "error" in body) {
        message = String((body as { error: unknown }).error);
      }
    } catch {
      // ignore body parse errors
    }
    throw new Error(message);
  }
  return res.json() as Promise<T>;
}

export async function apiRegister(input: {
  full_name: string;
  email: string;
  phone: string;
  role: "STUDENT" | "VENDOR";
  matric_number?: string;
  password?: string;
}): Promise<{ user: User; token: string }> {
  const body: Record<string, unknown> = {
    full_name: input.full_name,
    email: input.email,
    phone: input.phone,
    role: input.role,
  };
  if (input.matric_number) body.matric_number = input.matric_number;
  if (input.password) body.password = input.password;
  const data = await request<{ user: User; token?: string; auth_token?: string }>(
    "/api/auth/register",
    { method: "POST", body: JSON.stringify(body) }
  );
  return { user: data.user, token: data.token ?? data.auth_token ?? "" };
}

export async function apiLogin(input: { email: string; password: string }): Promise<{ user: User; token: string }> {
  const data = await request<{ user: User; token?: string; auth_token?: string }>(
    "/api/auth/login",
    { method: "POST", body: JSON.stringify(input) }
  );
  return { user: data.user, token: data.token ?? data.auth_token ?? "" };
}

export async function apiListShifts(): Promise<Shift[]> {
  return request<Shift[]>("/api/shifts");
}

export async function apiCreateShift(input: CreateShiftInput): Promise<{ shift?: Shift; shift_id?: string; checkout_url?: string }> {
  return request<{ shift?: Shift; shift_id?: string; checkout_url?: string }>(
    "/api/shifts",
    { method: "POST", body: JSON.stringify(input) }
  );
}

export function saveCheckoutUrl(shiftId: string, url: string) {
  if (typeof window === "undefined") return;
  const raw = window.localStorage.getItem("novac_checkouts");
  const map: Record<string, string> = raw ? JSON.parse(raw) : {};
  map[shiftId] = url;
  window.localStorage.setItem("novac_checkouts", JSON.stringify(map));
}

export function getCheckoutUrl(shiftId: string): string | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem("novac_checkouts");
  if (!raw) return null;
  const map: Record<string, string> = JSON.parse(raw);
  return map[shiftId] ?? null;
}

export async function apiListAssignments(
  studentId: string
): Promise<{ student: StudentProfile; assignments: Assignment[] }> {
  return request<{ student: StudentProfile; assignments: Assignment[] }>(
    `/api/assignments?student_id=${encodeURIComponent(studentId)}`
  );
}

export async function apiClaimShift(shiftId: string, studentId: string): Promise<{ assignment: Assignment }> {
  return request<{ assignment: Assignment }>(`/api/shifts/${encodeURIComponent(shiftId)}/claim`, {
    method: "POST",
    body: JSON.stringify({ student_id: studentId }),
  });
}

export async function apiCheckIn(assignmentId: string, otp: string): Promise<{ assignment: Assignment }> {
  return request<{ assignment: Assignment }>(`/api/assignments/${encodeURIComponent(assignmentId)}/checkin`, {
    method: "POST",
    body: JSON.stringify({ otp }),
  });
}

export async function apiCheckOut(
  assignmentId: string,
  otp: string
): Promise<{
  status: "COMPLETED";
  paid_amount?: number;
  new_wallet_balance: number;
  escrow_remaining?: number;
  escrow_status?: string;
}> {
  return request<{
    status: "COMPLETED";
    paid_amount?: number;
    new_wallet_balance: number;
    escrow_remaining?: number;
    escrow_status?: string;
  }>(
    `/api/assignments/${encodeURIComponent(assignmentId)}/checkout`,
    { method: "POST", body: JSON.stringify({ otp }) }
  );
}
