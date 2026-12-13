import { NextResponse } from "next/server";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { sendCode, EmailSendError } from "@/lib/auth/email-verification";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

// Same answer whether or not the email exists, so this can't be used to find accounts.
const SENT = { message: "If an account exists for that email, we've sent a reset code." };

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || email.length > 254) {
      return NextResponse.json({ message: "Please enter your email" }, { status: 400 });
    }

    // Stops this being used to flood someone's inbox.
    if (
      !rateLimit(`pw-forgot:${clientIp(req.headers)}`, 10, 60 * 60 * 1000) ||
      !rateLimit(`pw-forgot-email:${email}`, 5, 60 * 60 * 1000)
    ) {
      return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
    }

    // Case-insensitive: older accounts may be stored as "Name@Gmail.com".
    const user = await (await getMongoClient())
      .db()
      .collection("users")
      .findOne({ email }, { collation: { locale: "en", strength: 2 }, projection: { email: 1 } });
    if (user) await sendCode(user.email as string, "reset");

    return NextResponse.json(SENT);
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json(
      { message: "Could not send the email. Please try again in a few minutes." },
      { status: error instanceof EmailSendError ? 502 : 500 }
    );
  }
}
