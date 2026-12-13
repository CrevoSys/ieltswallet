import { Resend } from "resend";
import nodemailer from "nodemailer";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { generateOtp, hashOtp, OTP_TTL_MS, OTP_FIELDS, type OtpPurpose } from "@/lib/auth/otp";

// Sent from the server (the code must never reach the browser) through Gmail when GMAIL_USER is set,
// otherwise Resend (needs a domain verified in Resend).

const EMAILS: Record<OtpPurpose, { label: string; subject: (code: string) => string; title: string; intro: string; ignore: string }> = {
  verify: {
    label: "Email verification",
    subject: (code) => `${code} is your IELTS Wallet verification code`,
    title: "Verify your email",
    intro: "use this code to finish creating your IELTS Wallet account.",
    ignore: "If you didn't sign up for IELTS Wallet, ignore this email.",
  },
  reset: {
    label: "Password reset",
    subject: (code) => `${code} is your IELTS Wallet password reset code`,
    title: "Reset your password",
    intro: "use this code to set a new password for your IELTS Wallet account.",
    ignore: "If you didn't ask to reset your password, ignore this email. Your password won't change.",
  },
};

export const otpSecret = () => {
  const secret = process.env.NEXTAUTH_SECRET;
  if (!secret) throw new Error("NEXTAUTH_SECRET is not set");
  return secret;
};

/** Thrown when the email could not be sent; routes turn it into a clear message for the user. */
export class EmailSendError extends Error {}

/** Issues a fresh 6-digit code for `purpose` (replacing any older one, resetting attempts) and emails it. */
export async function sendCode(email: string, purpose: OtpPurpose) {
  const code = generateOtp();
  const f = OTP_FIELDS[purpose];
  const db = (await getMongoClient()).db();
  const user = await db.collection("users").findOneAndUpdate(
    { email },
    { $set: { [f.hash]: hashOtp(email, code, otpSecret()), [f.expires]: new Date(Date.now() + OTP_TTL_MS), [f.attempts]: 0 } },
    { projection: { name: 1 } }
  );
  const userName = escapeHtml((user?.name as string | undefined)?.split(" ")[0] || "there");
  const { label, subject } = EMAILS[purpose];
  // Reset emails get a button that opens the reset screen with the code filled in (the page strips it from the URL).
  const resetUrl =
    purpose === "reset"
      ? `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?${new URLSearchParams({ reset: "1", email, code })}`
      : undefined;

  const subjectLine = subject(code);
  const html = emailHtml(purpose, userName, code, resetUrl);

  // Not configured yet: in development print the code instead of blocking sign-ups.
  const devFallback = (reason: string) => {
    if (process.env.NODE_ENV === "production") throw new EmailSendError(reason);
    console.log(`[dev] ${label} code for ${email}: ${code}  (${reason})`);
  };

  const gmailUser = process.env.GMAIL_USER;
  if (gmailUser) {
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!pass) return devFallback("Gmail not configured: set GMAIL_APP_PASSWORD (a Google App Password)");
    // shortcut: Gmail allows ~500 emails/day and may land in spam; move to Resend with a verified domain when you grow.
    const gmail = nodemailer.createTransport({ service: "gmail", auth: { user: gmailUser, pass: pass.replace(/\s/g, "") } });
    try {
      const info = await gmail.sendMail({ from: `IELTS Wallet <${gmailUser}>`, to: email, subject: subjectLine, html });
      console.log(`${label} email sent via Gmail: ${info.messageId}`);
      return;
    } catch (err) {
      // Most common cause: a normal Google password instead of an App Password (535 "Username and Password not accepted").
      const message = err instanceof Error ? err.message : String(err);
      console.error(`Gmail refused the ${label.toLowerCase()} email to ${email}: ${message}`);
      return devFallback(`Gmail error: ${message}`);
    }
  }

  const apiKey = process.env.RESEND_API_KEY;
  // onboarding@resend.dev is Resend's test sender: it only delivers to your own Resend account email.
  const from = process.env.EMAIL_FROM || (process.env.NODE_ENV === "production" ? "" : "IELTS Wallet <onboarding@resend.dev>");

  if (!apiKey || !from) return devFallback("Email not configured: set GMAIL_USER + GMAIL_APP_PASSWORD, or RESEND_API_KEY + EMAIL_FROM");

  const resend = new Resend(apiKey);
  const payload = { from, to: email, subject: subjectLine, html };
  // One key per issued code: a retry after a network error can't send the email twice.
  const idempotencyKey = `${purpose}-email/${hashOtp(email, code, otpSecret()).slice(0, 40)}`;

  for (let attempt = 1; ; attempt++) {
    const { data, error } = await resend.emails.send(payload, { idempotencyKey });
    if (!error) {
      console.log(`${label} email sent: ${data?.id}`);
      return;
    }
    // Retry only what can succeed later: network errors (no status), rate limits and server errors.
    const retryable = error.statusCode === null || error.statusCode === 429 || error.statusCode >= 500;
    if (!retryable || attempt >= 3) {
      // Most common cause: EMAIL_FROM is not on a domain verified in Resend (403), so Resend only
      // delivers to the account owner's own address.
      console.error(`Resend refused the ${label.toLowerCase()} email to ${email} (${error.statusCode} ${error.name}): ${error.message}`);
      return devFallback(`Resend error ${error.statusCode}: ${error.message}`);
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}

// The name is user-typed, so it must not carry HTML into our email.
const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function emailHtml(purpose: OtpPurpose, userName: string, code: string, resetUrl?: string) {
  const { title, intro, ignore } = EMAILS[purpose];
  const button = resetUrl
    ? `<a href="${escapeHtml(resetUrl)}" style="display:inline-block;margin-top:24px;background:#5929C7;color:#fff;text-decoration:none;font-weight:700;padding:14px 28px;border-radius:12px">Reset password</a>`
    : "";
  return `
<div style="background:#F5F2FC;padding:40px 12px;font-family:Arial,Helvetica,sans-serif;color:#211747">
  <div style="max-width:520px;margin:auto;background:#fff;border-radius:20px;padding:36px 32px;text-align:center">
    <h1 style="margin:0 0 12px;font-size:24px">${title}</h1>
    <p style="margin:0 0 24px;color:#77718A;font-size:15px;line-height:24px">Hey ${userName}, ${intro}</p>
    <div style="background:#F7F4FF;border:1px solid #E9DFFF;border-radius:16px;padding:22px">
      <div style="color:#5929C7;font-size:36px;font-weight:800;letter-spacing:9px">${code}</div>
    </div>${button}
    <p style="margin:20px 0 0;color:#817A91;font-size:13px">This code expires in <strong>10 minutes</strong>.</p>
    <p style="margin:16px 0 0;color:#9992A8;font-size:12px">${ignore}</p>
  </div>
</div>`;
}
