// Shared validation rules used by both the form UI and the API routes,
// so the browser and the server always agree on what is valid.

export const PHONE_REGEX = /^0(70|80|81|90|91)\d{8}$/;
export const MATRIC_REGEX = /^[A-Za-z]{2,4}\/\d{4}\/\d{3,4}$/;
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const OTP_REGEX = /^\d{4}$/;
export const ACCOUNT_NUMBER_REGEX = /^\d{10}$/;
export const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MIN_NAME_LENGTH = 3;
export const MIN_PASSWORD_LENGTH = 6;
export const MIN_TITLE_LENGTH = 5;
export const MIN_PAY_PER_STUDENT = 1000;
export const MIN_WITHDRAWAL_AMOUNT = 500;
export const MIN_SLOTS = 1;
export const MAX_SLOTS = 100;
export const PLATFORM_FEE_RATE = 0.1;

export type FieldErrors = Record<string, string>;
export type Role = "STUDENT" | "VENDOR";

export function validatePhone(phone: string): string | null {
  if (!phone) return "Phone number is required.";
  if (!PHONE_REGEX.test(phone)) {
    return "Enter an 11-digit Nigerian number starting with 070, 080, 081, 090 or 091 (digits only).";
  }
  return null;
}

export function normalizeMatric(matric: string): string {
  return matric.trim().toUpperCase();
}

export function validateMatric(matric: string): string | null {
  const value = matric.trim();
  if (!value) return "Matric number is required for students.";
  if (!MATRIC_REGEX.test(value)) return "Use your matric format, e.g. CSC/2022/084.";
  return null;
}

export function validateEmail(email: string): string | null {
  const value = email.trim();
  if (!value) return "Email is required.";
  if (!EMAIL_REGEX.test(value)) return "Enter a valid email address.";
  return null;
}

export function validateFullName(name: string): string | null {
  if (name.trim().length < MIN_NAME_LENGTH) {
    return `Full name must be at least ${MIN_NAME_LENGTH} characters.`;
  }
  return null;
}

export function validatePassword(password: string): string | null {
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return null;
}

export interface RegisterFields {
  full_name: string;
  email: string;
  phone: string;
  role: Role;
  matric_number?: string;
  password: string;
}

export function validateRegister(input: RegisterFields): FieldErrors {
  const errors: FieldErrors = {};
  const checks: Array<[keyof RegisterFields, string | null]> = [
    ["full_name", validateFullName(input.full_name)],
    ["email", validateEmail(input.email)],
    ["phone", validatePhone(input.phone)],
    ["password", validatePassword(input.password)],
  ];
  if (input.role === "STUDENT") {
    checks.push(["matric_number", validateMatric(input.matric_number ?? "")]);
  }
  for (const [field, message] of checks) {
    if (message) errors[field] = message;
  }
  return errors;
}

export interface ShiftFields {
  title: string;
  campus_location: string;
  start_time: string;
  end_time: string;
  pay_per_student: number;
  slots_total: number;
}

export function validateShift(input: ShiftFields): FieldErrors {
  const errors: FieldErrors = {};

  if (input.title.trim().length < MIN_TITLE_LENGTH) {
    errors.title = `Title must be at least ${MIN_TITLE_LENGTH} characters.`;
  }
  if (!input.campus_location.trim()) {
    errors.campus_location = "Location is required.";
  }

  const start = new Date(input.start_time);
  const end = new Date(input.end_time);
  if (!input.start_time || isNaN(start.getTime())) {
    errors.start_time = "Choose a valid start time.";
  }
  if (!input.end_time || isNaN(end.getTime())) {
    errors.end_time = "Choose a valid end time.";
  } else if (!errors.start_time && end.getTime() <= start.getTime()) {
    errors.end_time = "End time must be after the start time.";
  }

  if (!Number.isFinite(input.pay_per_student) || input.pay_per_student < MIN_PAY_PER_STUDENT) {
    errors.pay_per_student = `Pay per student must be at least ₦${MIN_PAY_PER_STUDENT.toLocaleString("en-NG")}.`;
  }
  if (
    !Number.isInteger(input.slots_total) ||
    input.slots_total < MIN_SLOTS ||
    input.slots_total > MAX_SLOTS
  ) {
    errors.slots_total = `Slots must be a whole number between ${MIN_SLOTS} and ${MAX_SLOTS}.`;
  }

  return errors;
}

export function validateOtp(otp: string): string | null {
  if (!OTP_REGEX.test(otp)) return "Enter a 4-digit code.";
  return null;
}

export interface BankAccountFields {
  bank_code: string;
  bank_name: string;
  account_number: string;
  account_name: string;
}

export function validateBankAccount(input: BankAccountFields): FieldErrors {
  const errors: FieldErrors = {};
  if (!input.bank_code.trim() || !input.bank_name.trim()) {
    errors.bank_code = "Choose where you want your money sent.";
  }
  if (!ACCOUNT_NUMBER_REGEX.test(input.account_number.trim())) {
    errors.account_number = "Enter a 10-digit account number (digits only).";
  }
  if (input.account_name.trim().length < 2) {
    errors.account_name = "Enter the name on the account.";
  }
  return errors;
}

export function validateWithdrawalAmount(amount: number, availableBalance: number): string | null {
  if (!Number.isFinite(amount) || amount < MIN_WITHDRAWAL_AMOUNT) {
    return `Minimum withdrawal is ₦${MIN_WITHDRAWAL_AMOUNT.toLocaleString("en-NG")}.`;
  }
  if (amount > availableBalance) {
    return `You only have ₦${availableBalance.toLocaleString("en-NG")} available to withdraw.`;
  }
  return null;
}

export function computeEscrow(payPerStudent: number, slotsTotal: number) {
  const pay = Number.isFinite(payPerStudent) ? payPerStudent : 0;
  const slots = Number.isFinite(slotsTotal) ? slotsTotal : 0;
  const workerSubtotal = pay * slots;
  const platformFee = Math.round(workerSubtotal * PLATFORM_FEE_RATE * 100) / 100;
  return { workerSubtotal, platformFee, total: workerSubtotal + platformFee };
}

export function firstError(errors: FieldErrors): string | null {
  const keys = Object.keys(errors);
  return keys.length > 0 ? errors[keys[0]] : null;
}
