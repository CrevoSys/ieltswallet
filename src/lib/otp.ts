// Email verification codes. Pure (only node:crypto) so `node --test` can check it.
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const OTP_TTL_MS = 10 * 60 * 1000; // matches "expires in 10 minutes" in the Resend template
export const OTP_MAX_ATTEMPTS = 5;

export const generateOtp = () => String(randomInt(0, 1_000_000)).padStart(6, "0");

// HMAC with a server secret, not a plain hash: a 6-digit code has only 1M values, so a plain
// hash from a leaked database could be reversed instantly. Bound to the email so codes don't transfer.
export function hashOtp(email: string, code: string, secret: string) {
  return createHmac("sha256", secret).update(`${email.toLowerCase()}:${code}`).digest("hex");
}

export interface OtpRecord {
  emailVerifyCodeHash?: string;
  emailVerifyExpires?: Date | string;
  emailVerifyAttempts?: number;
}

export type OtpResult = "ok" | "invalid" | "expired" | "locked";

export function checkOtp(record: OtpRecord, email: string, code: string, secret: string, now = Date.now()): OtpResult {
  if (!record.emailVerifyCodeHash || !record.emailVerifyExpires) return "expired";
  if ((record.emailVerifyAttempts ?? 0) >= OTP_MAX_ATTEMPTS) return "locked";
  if (new Date(record.emailVerifyExpires).getTime() <= now) return "expired";
  if (!/^\d{6}$/.test(code)) return "invalid";
  const a = Buffer.from(hashOtp(email, code, secret));
  const b = Buffer.from(record.emailVerifyCodeHash);
  return a.length === b.length && timingSafeEqual(a, b) ? "ok" : "invalid";
}
