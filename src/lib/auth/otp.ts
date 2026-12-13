// Email verification codes. Pure (only node:crypto) so `node --test` can check it.
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const OTP_TTL_MS = 10 * 60 * 1000; // matches "expires in 10 minutes" in emailHtml (email-verification.ts)
export const OTP_MAX_ATTEMPTS = 5;

export const generateOtp = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

// HMAC with a server secret, not a plain hash: a 6-digit code has only 1M values, so a plain
// hash from a leaked database could be reversed instantly. Bound to the email so codes don't transfer.
export function hashOtp(email: string, code: string, secret: string) {
  return createHmac("sha256", secret).update(`${email.toLowerCase()}:${code}`).digest("hex");
}

/** Codes are stored on the user under a per-purpose prefix, so a verify code can't reset a password. */
export const OTP_FIELDS = {
  verify: { hash: "emailVerifyCodeHash", expires: "emailVerifyExpires", attempts: "emailVerifyAttempts" },
  reset: { hash: "passwordResetCodeHash", expires: "passwordResetExpires", attempts: "passwordResetAttempts" },
} as const;
export type OtpPurpose = keyof typeof OTP_FIELDS;

export type OtpRecord = Record<string, unknown>;
export type OtpResult = "ok" | "invalid" | "expired" | "locked";

export function checkOtp(
  record: OtpRecord,
  purpose: OtpPurpose,
  email: string,
  code: string,
  secret: string,
  now = Date.now()
): OtpResult {
  const f = OTP_FIELDS[purpose];
  const hash = record[f.hash] as string | undefined;
  const expires = record[f.expires] as Date | string | undefined;
  if (!hash || !expires) return "expired";
  if (((record[f.attempts] as number | undefined) ?? 0) >= OTP_MAX_ATTEMPTS) return "locked";
  if (new Date(expires).getTime() <= now) return "expired";
  if (!/^\d{6}$/.test(code)) return "invalid";
  const a = Buffer.from(hashOtp(email, code, secret));
  const b = Buffer.from(hash);
  return a.length === b.length && timingSafeEqual(a, b) ? "ok" : "invalid";
}
