// Shared formatters & validators. All UI formatting goes through this file so a
// rule changes in one place. See CLAUDE.md §11.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isEmail(value: string): boolean {
  return EMAIL_RE.test(value.trim());
}

// Indian mobile: exactly 10 digits, leading 6-9. Strips +91 / 91 / 0 prefixes
// and any spaces/dashes the user typed.
export function normalizeMobile(value: string): string {
  const digits = value.replace(/[\s-]/g, "").replace(/^(\+?91|0)/, "");
  return digits;
}

export function isIndianMobile(value: string): boolean {
  const digits = normalizeMobile(value);
  return /^[6-9]\d{9}$/.test(digits);
}

export function formatIndianMobile(value: string): string {
  const d = normalizeMobile(value);
  if (d.length !== 10) return value;
  return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
}

// "Looks like a phone attempt" — used to route validation between email vs mobile
// when a single field accepts either.
export function looksLikePhone(value: string): boolean {
  const stripped = value.replace(/[\s-]/g, "");
  return /^[+\d]/.test(stripped);
}

const INR_NO_PAISE = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

// ₹1,50,000 — Indian digit grouping (lakh/crore). Paise omitted by default.
export function formatINR(value: number): string {
  return INR_NO_PAISE.format(value);
}

const INR_PAISE = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

// Exact money for unit rates and tax lines (§11: paise only where billing
// requires them). ₹1.20 keeps paise; ₹145 stays whole.
export function formatINRExact(value: number): string {
  const paise = Math.round(value * 100);
  if (paise % 100 === 0) return INR_NO_PAISE.format(paise / 100);
  return INR_PAISE.format(paise / 100);
}

const TWO = (n: number) => n.toString().padStart(2, "0");

// dd/MM (e.g., 07/03) — short date for tick labels.
export function formatDateShort(date: Date): string {
  return `${TWO(date.getDate())}/${TWO(date.getMonth() + 1)}`;
}

// HH:mm (24-hour) — clinical time format per §11.
export function formatTimeShort(date: Date): string {
  return `${TWO(date.getHours())}:${TWO(date.getMinutes())}`;
}

// ---- ID validators (India) ----

// Aadhaar: 12 digits. Accepts grouped input ("1234 5678 9012"). No Verhoeff
// check here — that belongs server-side once we add it.
export function isAadhaar(value: string): boolean {
  return /^\d{12}$/.test(value.replace(/\s/g, ""));
}

export function normalizeAadhaar(value: string): string {
  return value.replace(/\s/g, "");
}

// Mask all but last 4 digits per §11: "XXXX XXXX 9012".
export function maskAadhaar(value: string): string {
  const digits = normalizeAadhaar(value);
  if (digits.length !== 12) return value;
  return `XXXX XXXX ${digits.slice(-4)}`;
}

// ABHA: 14-digit number "12-3456-7890-1234" OR address "name@abdm".
const ABHA_NUMBER_RE = /^\d{14}$/;
const ABHA_ADDRESS_RE = /^[a-zA-Z0-9._-]+@[a-zA-Z]+$/;

export function isABHA(value: string): boolean {
  const stripped = value.replace(/[\s-]/g, "");
  return ABHA_NUMBER_RE.test(stripped) || ABHA_ADDRESS_RE.test(value.trim());
}

export function normalizeABHA(value: string): string {
  const trimmed = value.trim();
  if (trimmed.includes("@")) return trimmed.toLowerCase();
  return trimmed.replace(/[\s-]/g, "");
}

// 6-digit PIN code.
export function isPIN(value: string): boolean {
  return /^\d{6}$/.test(value.trim());
}

// ---- Indian date (dd/MM/yyyy) ----

const INDIAN_DATE_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

export function parseIndianDate(value: string): Date | null {
  const m = INDIAN_DATE_RE.exec(value.trim());
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  // Reject overflow (e.g., 31/02/2024 → 02/03/2024).
  if (
    d.getFullYear() !== year ||
    d.getMonth() !== month - 1 ||
    d.getDate() !== day
  ) {
    return null;
  }
  return d;
}

export function formatIndianDate(date: Date): string {
  return `${TWO(date.getDate())}/${TWO(date.getMonth() + 1)}/${date.getFullYear()}`;
}

// dd/MM/yyyy HH:mm — clinical events always show date *and* time (§11).
export function formatIndianDateTime(date: Date): string {
  return `${formatIndianDate(date)} ${formatTimeShort(date)}`;
}

// Convenience wrappers for the ISO timestamps used across clinical records.
export function formatIsoDateTime(iso: string): string {
  return formatIndianDateTime(new Date(iso));
}

export function formatIsoTime(iso: string): string {
  return formatTimeShort(new Date(iso));
}

// ---- Age <-> DOB ----

// Whole-year age from DOB (clinical display uses years for adults; months/days for
// infants — covered separately when the EMR needs it).
export function ageFromDOB(dob: Date, now: Date = new Date()): number {
  let age = now.getFullYear() - dob.getFullYear();
  const beforeBirthdayThisYear =
    now.getMonth() < dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() < dob.getDate());
  if (beforeBirthdayThisYear) age -= 1;
  return age;
}

// When only age is known (§11: "if only age is known (common), store estimated DOB
// and flag it"). Returns a Jan-1 DOB of the implied year.
export function estimatedDOBFromAge(
  ageYears: number,
  now: Date = new Date(),
): Date {
  return new Date(now.getFullYear() - ageYears, 0, 1);
}
