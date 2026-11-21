import { Resend } from "resend";
import clientPromise from "@/lib/mongodb-client";
import { generateOtp, hashOtp, OTP_TTL_MS, OTP_FIELDS, type OtpPurpose } from "@/lib/otp";

// Templates live in Resend (dashboard → Templates) so their copy can change without a deploy.
// Both use the variables USER_NAME and OTP_CODE.
const EMAILS: Record<OtpPurpose, { templateId: string; subject: (code: string) => string; label: string }> = {
  verify: {
    templateId: process.env.RESEND_VERIFY_TEMPLATE_ID || "email-verification",
    subject: (code) => `${code} is your IELTS Wallet verification code`,
    label: "Email verification",
  },
  reset: {
    templateId: process.env.RESEND_RESET_TEMPLATE_ID || "password-reset",
    subject: (code) => `${code} is your IELTS Wallet password reset code`,
    label: "Password reset",
  },
};

export const otpSecret = () => {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return secret;
};

// Resend inserts variables unescaped; the name is user-typed, so it must not carry HTML into our email.
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// shortcut: used only while the "password-reset" template doesn't exist in Resend; create it to manage the copy there.
const resetFallbackHtml = (userName: string, code: string) => `
<div style="background:#F5F2FC;padding:40px 12px;font-family:Arial,Helvetica,sans-serif;color:#211747">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:20px;padding:36px 32px;text-align:center">
    <h1 style="margin:0 0 12px;font-size:24px">Reset your password</h1>
    <p style="margin:0 0 24px;color:#77718A;font-size:15px;line-height:24px">Hey ${userName}, use this code to set a new password for your IELTS Wallet account.</p>
    <div style="background:#F7F4FF;border:1px solid #E9DFFF;border-radius:16px;padding:22px">
      <div style="color:#5929C7;font-size:36px;font-weight:800;letter-spacing:9px">${code}</div>
    </div>
    <p style="margin:20px 0 0;color:#817A91;font-size:13px">This code expires in <strong>10 minutes</strong>.</p>
    <p style="margin:16px 0 0;color:#9992A8;font-size:12px">If you didn't ask to reset your password, ignore this email. Your password won't change.</p>
  </div>
</div>`;

/** Thrown when the email could not be sent; routes turn it into a clear message for the user. */
export class EmailSendError extends Error {}

/** Issues a fresh 6-digit code for `purpose` (replacing any older one, resetting attempts) and emails it. */
export async function sendCode(email: string, purpose: OtpPurpose) {
  const code = generateOtp();
  const codeHash = hashOtp(email, code, otpSecret());
  const f = OTP_FIELDS[purpose];
  const db = (await clientPromise).db();
  const user = await db.collection("users").findOneAndUpdate(
    { email },
    { $set: { [f.hash]: codeHash, [f.expires]: new Date(Date.now() + OTP_TTL_MS), [f.attempts]: 0 } },
    { projection: { name: 1 } }
  );
  const userName = escapeHtml((user?.name as string | undefined)?.split(" ")[0] || "there");
  const { templateId, subject, label } = EMAILS[purpose];

  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") throw new Error("RESEND_API_KEY is not set");
    console.log(`[dev] ${label} code for ${email}: ${code}`);
    return;
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  // One key per issued code: a retry after a network error can't send the email twice.
  const idempotencyKey = `${purpose}-email/${codeHash.slice(0, 40)}`;
  let useTemplate = true;

  for (let attempt = 1; ; attempt++) {
    const base = {
      // shortcut: onboarding@resend.dev only delivers to your own Resend account email; set EMAIL_FROM to a verified domain for real users.
      from: process.env.EMAIL_FROM || "IELTS Wallet <onboarding@resend.dev>",
      to: email,
      subject: subject(code),
    };
    const { data, error } = await resend.emails.send(
      useTemplate
        ? { ...base, template: { id: templateId, variables: { USER_NAME: userName, OTP_CODE: code } } }
        : { ...base, html: resetFallbackHtml(userName, code) },
      { idempotencyKey: useTemplate ? idempotencyKey : `${idempotencyKey}-html` }
    );
    if (!error) {
      console.log(`${label} email sent: ${data?.id}`);
      return;
    }
    if (error.statusCode === 404 && purpose === "reset" && useTemplate) {
      console.warn(`Resend template "${templateId}" not found; sending the built-in reset email instead.`);
      useTemplate = false;
      continue;
    }
    // Retry only what can succeed later: network errors (no status), rate limits and server errors.
    const retryable = error.statusCode === null || error.statusCode === 429 || error.statusCode >= 500;
    if (!retryable || attempt >= 3) {
      // Most common cause: EMAIL_FROM is not on a domain verified in Resend, so Resend (403) only
      // delivers to the account owner's own address.
      console.error(`Resend refused the ${label.toLowerCase()} email to ${email} (${error.statusCode} ${error.name}): ${error.message}`);
      if (process.env.NODE_ENV !== "production") {
        // Don't block local testing on email setup: the code is in the terminal instead.
        console.log(`[dev] ${label} code for ${email}: ${code}`);
        return;
      }
      throw new EmailSendError(error.message);
    }
    await new Promise((r) => setTimeout(r, 500 * 2 ** attempt));
  }
}
