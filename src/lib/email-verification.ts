import { Resend } from "resend";
import clientPromise from "@/lib/mongodb-client";
import { generateOtp, hashOtp, OTP_TTL_MS } from "@/lib/otp";

// Template lives in Resend (dashboard → Templates) so its copy can change without a deploy.
const TEMPLATE_ID = process.env.RESEND_VERIFY_TEMPLATE_ID || "email-verification";

export const otpSecret = () => {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return secret;
};

// Resend inserts variables unescaped; the name is user-typed, so it must not carry HTML into our email.
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Thrown when the email could not be sent; routes turn it into a clear message for the user. */
export class EmailSendError extends Error {}

/** Issues a fresh 6-digit code (replacing any older one, resetting attempts) and emails it. */
export async function sendVerificationCode(email: string) {
  const code = generateOtp();
  const codeHash = hashOtp(email, code, otpSecret());
  const db = (await clientPromise).db();
  const user = await db.collection("users").findOneAndUpdate(
    { email },
    { $set: { emailVerifyCodeHash: codeHash, emailVerifyExpires: new Date(Date.now() + OTP_TTL_MS), emailVerifyAttempts: 0 } },
    { projection: { name: 1 } }
  );
  const userName = escapeHtml((user?.name as string | undefined)?.split(" ")[0] || "there");

  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    console.log(`[dev] Email verification code for ${email}: ${code}`);
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  // One key per issued code: a retry after a network error can't send the email twice.
  const idempotencyKey = `verify-email/${codeHash.slice(0, 40)}`;

  for (let attempt = 1; ; attempt++) {
    const { data, error } = await resend.emails.send(
      {
        // shortcut: onboarding@resend.dev only delivers to your own Resend account email; set EMAIL_FROM to a verified domain for real users.
        from: process.env.EMAIL_FROM || "IELTS Wallet <onboarding@resend.dev>",
        to: email,
        subject: `${code} is your IELTS Wallet verification code`,
        template: { id: TEMPLATE_ID, variables: { USER_NAME: userName, OTP_CODE: code } },
      },
      { idempotencyKey }
    );
    if (!error) {
      console.log(`Verification email sent: ${data?.id}`);
      return;
    }
    // Retry only what can succeed later: network errors (no status), rate limits and server errors.
    const retryable = error.statusCode === null || error.statusCode === 429 || error.statusCode >= 500;
    if (!retryable || attempt >= 3) {
      // Most common cause: EMAIL_FROM is not on a domain verified in Resend, so Resend (403) only
      // delivers to the account owner's own address.
      console.error(`Resend refused the verification email to ${email} (${error.statusCode} ${error.name}): ${error.message}`);
      if (process.env.NODE_ENV !== "production") {
        // Don't block local sign-ups on email setup: the code is in the terminal instead.
        console.log(`[dev] Email verification code for ${email}: ${code}`);
        return;
      }
      throw new EmailSendError(error.message);
    }
    await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
  }
}
