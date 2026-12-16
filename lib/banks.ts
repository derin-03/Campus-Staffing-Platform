export interface PayoutDestination {
  code: string;
  name: string;
  shortName: string;
  kind: "novac" | "wallet" | "bank";
  featured?: boolean;
  badge?: string;
  eta: string;
}

export const PAYOUT_DESTINATIONS: PayoutDestination[] = [
  {
    code: "NOVAC",
    name: "Novac Customer App",
    shortName: "Novac App",
    kind: "novac",
    featured: true,
    badge: "Priority · Instant · ₦0 fee",
    eta: "Instant",
  },
  {
    code: "OPAY",
    name: "OPay",
    shortName: "OPay",
    kind: "wallet",
    badge: "Fast transfer",
    eta: "Under 1 min",
  },
  {
    code: "PALMPAY",
    name: "PalmPay",
    shortName: "PalmPay",
    kind: "wallet",
    eta: "Under 1 min",
  },
  {
    code: "MONIEPOINT",
    name: "Moniepoint MFB",
    shortName: "Moniepoint",
    kind: "wallet",
    eta: "Under 1 min",
  },
  {
    code: "KUDA",
    name: "Kuda Bank",
    shortName: "Kuda",
    kind: "wallet",
    eta: "Under 1 min",
  },
  {
    code: "058",
    name: "GTBank (Guaranty Trust)",
    shortName: "GTBank",
    kind: "bank",
    eta: "1–2 mins",
  },
  {
    code: "044",
    name: "Access Bank",
    shortName: "Access",
    kind: "bank",
    eta: "1–2 mins",
  },
  {
    code: "033",
    name: "UBA (United Bank for Africa)",
    shortName: "UBA",
    kind: "bank",
    eta: "1–2 mins",
  },
  {
    code: "057",
    name: "Zenith Bank",
    shortName: "Zenith",
    kind: "bank",
    eta: "1–2 mins",
  },
  {
    code: "011",
    name: "First Bank of Nigeria",
    shortName: "FirstBank",
    kind: "bank",
    eta: "1–2 mins",
  },
  {
    code: "070",
    name: "Fidelity Bank",
    shortName: "Fidelity",
    kind: "bank",
    eta: "1–2 mins",
  },
  {
    code: "221",
    name: "Stanbic IBTC Bank",
    shortName: "Stanbic IBTC",
    kind: "bank",
    eta: "1–2 mins",
  },
];

export function findPayoutDestination(code?: string | null): PayoutDestination | undefined {
  if (!code) return undefined;
  return PAYOUT_DESTINATIONS.find((d) => d.code.toUpperCase() === code.toUpperCase());
}

export function maskAccountNumber(accountNumber?: string | null): string {
  if (!accountNumber) return "";
  const clean = accountNumber.trim();
  if (clean.length <= 4) return clean;
  return `•••• ${clean.slice(-4)}`;
}
