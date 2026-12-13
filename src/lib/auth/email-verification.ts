import { getMongoClient } from "@/lib/db/mongodb-client";
import { generateOtp, hashOtp, OTP_TTL_MS, OTP_FIELDS, type OtpPurpose } from "@/lib/auth/otp";

// Sent through EmailJS's REST API from the server: the code must never reach the browser.
// Templates live in the EmailJS dashboard: "To Email" must be {{email}} (the user's address), content uses {{USER_NAME}} and {{OTP_CODE}};
// the reset template also gets {{RESET_URL}} for its button.
const EMAILJS_URL = "https://api.emailjs.com/api/v1.0/email/send";

const EMAILS: Record<OtpPurpose, { templateEnv: string; label: string }> = {
  verify: { templateEnv: "EMAILJS_VERIFY_TEMPLATE_ID", label: "Email verification" },
  reset: { templateEnv: "EMAILJS_RESET_TEMPLATE_ID", label: "Password reset" },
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
  // No escaping here: EmailJS escapes {{double-brace}} variables itself.
  const userName = (user?.name as string | undefined)?.split(" ")[0] || "there";
  const { templateEnv, label } = EMAILS[purpose];

  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env[templateEnv];
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;

  // Not configured yet: in development print the code instead of blocking sign-ups.
  const devFallback = (reason: string) => {
    if (process.env.NODE_ENV === "production") throw new EmailSendError(reason);
    console.log(`[dev] ${label} code for ${email}: ${code}  (${reason})`);
  };

  if (!serviceId || !templateId || !publicKey || !privateKey) {
    return devFallback(`EmailJS not configured: set EMAILJS_SERVICE_ID, ${templateEnv}, EMAILJS_PUBLIC_KEY and EMAILJS_PRIVATE_KEY`);
  }

  const body = JSON.stringify({
    service_id: serviceId,
    template_id: templateId,
    user_id: publicKey,
    // Private key: required for server calls ("Use Private Key" + "Allow EmailJS API for non-browser applications").
    accessToken: privateKey,
    template_params: {
      email,
      USER_NAME: userName,
      OTP_CODE: code,
      // Reset emails get a button that opens the reset screen with the code filled in (the page strips it from the URL).
      ...(purpose === "reset" && {
        RESET_URL: `${process.env.NEXTAUTH_URL || "http://localhost:3000"}/login?${new URLSearchParams({ reset: "1", email, code })}`,
      }),
    },
  });

  for (let attempt = 1; ; attempt++) {
    let status = 0;
    let text = "";
    try {
      const res = await fetch(EMAILJS_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body });
      status = res.status;
      text = await res.text();
      if (res.ok) {
        console.log(`${label} email sent to ${email}`);
        return;
      }
    } catch (err) {
      text = err instanceof Error ? err.message : String(err); // network error: status stays 0
    }

    // Retry only what can succeed later: network errors, rate limit (EmailJS allows 1 request/second) and server errors.
    // A duplicate email on retry is harmless: it carries the same code.
    const retryable = status === 0 || status === 429 || status >= 500;
    if (!retryable || attempt >= 3) {
      console.error(`EmailJS refused the ${label.toLowerCase()} email to ${email} (${status}): ${text}`);
      return devFallback(`EmailJS error ${status}: ${text}`);
    }
    await new Promise((r) => setTimeout(r, 1000 * attempt));
  }
}
