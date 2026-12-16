CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  role text NOT NULL DEFAULT 'STUDENT',
  matric_number text,
  password text,
  verification_status text NOT NULL DEFAULT 'VERIFIED',
  wallet_balance numeric NOT NULL DEFAULT 0,
  bank_code text,
  bank_name text,
  account_number text,
  account_name text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shifts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid REFERENCES users(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text DEFAULT '',
  campus_location text NOT NULL,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  pay_per_student numeric NOT NULL,
  slots_total int NOT NULL,
  slots_filled int NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'DRAFT',
  checkin_otp text,
  checkout_otp text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS shift_assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'CONFIRMED',
  checked_in_at timestamptz,
  checked_out_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS escrow_ledger (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  shift_id uuid NOT NULL REFERENCES shifts(id) ON DELETE CASCADE,
  vendor_id uuid REFERENCES users(id) ON DELETE SET NULL,
  reference text UNIQUE NOT NULL,
  worker_pay_total numeric NOT NULL,
  platform_fee numeric NOT NULL,
  total_amount numeric NOT NULL,
  released_amount numeric NOT NULL DEFAULT 0,
  split_code text,
  split_configured boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'PENDING',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  bank_code text NOT NULL,
  bank_name text NOT NULL,
  account_number text NOT NULL,
  account_name text NOT NULL,
  reference text UNIQUE NOT NULL,
  provider text NOT NULL DEFAULT 'NOVAC_DIRECT_PAYOUT',
  status text NOT NULL DEFAULT 'COMPLETED',
  created_at timestamptz NOT NULL DEFAULT now()
);
