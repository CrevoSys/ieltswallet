import { NextResponse } from "next/server";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { sendCode, EmailSendError } from "@/lib/auth/email-verification";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

// Same answer whether or not the email exists, so this can't be used to find accounts.
const SENT = { message: "If that account is waiting for verification, we've sent a new code." };

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!email || email.length > 254) {
      return NextResponse.json({ message: "Please enter your email" }, { status: 400 });
    }

    // Stops this being used to spam someone's inbox.
    if (
      !rateLimit(`verify-resend:${clientIp(req.headers)}`, 10, 60 * 60 * 1000) ||
      !rateLimit(`verify-resend-email:${email}`, 5, 60 * 60 * 1000)
    ) {
      return NextResponse.json({ message: "Too many requests. Please try again later." }, { status: 429 });
    }

    const db = (await getMongoClient()).db();
    const user = await db.collection("users").findOne({ email, emailVerified: null, password: { $exists: true } });
    if (user) await sendCode(email, "verify");

    return NextResponse.json(SENT);
  } catch (error) {
    console.error("Resend verification error:", error);
    return NextResponse.json(
      { message: "Could not send the email. Please try again in a few minutes." },
      { status: error instanceof EmailSendError ? 502 : 500 }
    );
  }
}
