import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { otpSecret } from "@/lib/auth/email-verification";
import { checkOtp, type OtpRecord } from "@/lib/auth/otp";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

const MESSAGES = {
  invalid: "That code is incorrect.",
  expired: "That code has expired. Request a new one.",
  locked: "Too many wrong codes. Request a new one.",
};

// Checks the 6-digit code from the verification email and activates the account.
export async function POST(req: Request) {
  try {
    if (!rateLimit(`verify-code:${clientIp(req.headers)}`, 30, 15 * 60 * 1000)) {
      return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    if (!email || email.length > 254 || !code) {
      return NextResponse.json({ message: "Enter the 6-digit code" }, { status: 400 });
    }

    const users = (await getMongoClient()).db().collection("users");
    const user = await users.findOne<OtpRecord & { _id: ObjectId }>({ email, emailVerified: null, password: { $exists: true } });
    // Unknown or already-verified emails get the same answer as a wrong code (no account probing).
    const result = user ? checkOtp(user, "verify", email, code, otpSecret()) : "invalid";

    if (result !== "ok") {
      // Every wrong guess counts; after 5 the code is dead (see OTP_MAX_ATTEMPTS).
      if (user && result === "invalid") await users.updateOne({ _id: user._id }, { $inc: { emailVerifyAttempts: 1 } });
      return NextResponse.json({ message: MESSAGES[result] }, { status: 400 });
    }

    // Match on the hash too, so the same code can't be used twice in a race.
    const updated = await users.updateOne(
      { _id: user!._id, emailVerifyCodeHash: user!.emailVerifyCodeHash },
      {
        $set: { emailVerified: new Date() },
        $unset: { emailVerifyCodeHash: "", emailVerifyExpires: "", emailVerifyAttempts: "" },
      }
    );
    if (!updated.modifiedCount) {
      return NextResponse.json({ message: MESSAGES.expired }, { status: 400 });
    }
    return NextResponse.json({ message: "Email verified" });
  } catch (error) {
    console.error("Verify email error:", error);
    return NextResponse.json({ message: "Could not verify the code. Please try again." }, { status: 500 });
  }
}
