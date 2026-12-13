import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { ObjectId } from "mongodb";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { otpSecret } from "@/lib/auth/email-verification";
import { checkOtp, OTP_FIELDS, type OtpRecord } from "@/lib/auth/otp";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

const MESSAGES = {
  invalid: "That code is incorrect.",
  expired: "That code has expired. Request a new one.",
  locked: "Too many wrong codes. Request a new one.",
};
const F = OTP_FIELDS.reset;

// Checks the emailed reset code and sets the new password.
export async function POST(req: Request) {
  try {
    if (!rateLimit(`pw-reset:${clientIp(req.headers)}`, 30, 15 * 60 * 1000)) {
      return NextResponse.json({ message: "Too many attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
    // Step 1 of the UI only checks the code (without using it up) before showing the password fields.
    const checkOnly = body.checkOnly === true;
    if (!email || email.length > 254 || !code) {
      return NextResponse.json({ message: "Enter the 6-digit code" }, { status: 400 });
    }
    // bcrypt only uses the first 72 bytes
    if (!checkOnly && (newPassword.length < 8 || newPassword.length > 72)) {
      return NextResponse.json({ message: "New password must be 8 to 72 characters" }, { status: 400 });
    }

    const users = (await getMongoClient()).db().collection("users");
    const user = await users.findOne<OtpRecord & { _id: ObjectId; email: string; emailVerified?: Date | null }>(
      { email },
      { collation: { locale: "en", strength: 2 } }
    );
    // Unknown emails get the same answer as a wrong code (no account probing).
    const result = user ? checkOtp(user, "reset", user.email, code, otpSecret()) : "invalid";

    if (result !== "ok") {
      if (user && result === "invalid") await users.updateOne({ _id: user._id }, { $inc: { [F.attempts]: 1 } });
      return NextResponse.json({ message: MESSAGES[result] }, { status: 400 });
    }
    // The code stays valid; the final request (with the new password) checks it again and uses it up.
    if (checkOnly) return NextResponse.json({ message: "Code verified" });

    // Match on the code hash too, so the same code can't be used twice in a race.
    const updated = await users.updateOne(
      { _id: user!._id, [F.hash]: user![F.hash] },
      {
        $set: {
          password: await bcrypt.hash(newPassword, 10),
          // Logs out every existing session, e.g. someone who knew the old password.
          passwordChangedAt: new Date(),
          // The code proves they own the email, so an unverified account is verified too.
          ...(user!.emailVerified ? {} : { emailVerified: new Date() }),
        },
        $unset: { [F.hash]: "", [F.expires]: "", [F.attempts]: "" },
      }
    );
    if (!updated.modifiedCount) {
      return NextResponse.json({ message: MESSAGES.expired }, { status: 400 });
    }
    return NextResponse.json({ message: "Password updated", email: user!.email });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ message: "Could not reset the password. Please try again." }, { status: 500 });
  }
}
