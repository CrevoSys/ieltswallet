import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import bcrypt from "bcryptjs";
import { authOptions } from "@/lib/auth/auth";
import { getUserProfile, updateUserProfile } from "@/lib/auth/user-service";
import { rateLimit } from "@/lib/auth/rate-limit";
import { isBcrypt } from "@/lib/auth/password-rules";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    const email = session?.user?.email;
    if (!email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    // Same budget as login: stops guessing the current password through this route.
    if (!rateLimit(`password:${email.toLowerCase()}`, 10, 15 * 60 * 1000)) {
      return NextResponse.json({ message: "Too many attempts. Please try again in 15 minutes." }, { status: 429 });
    }

    const body = await req.json();
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    // bcrypt only uses the first 72 bytes
    if (newPassword.length < 8 || newPassword.length > 72) {
      return NextResponse.json({ message: "New password must be 8 to 72 characters" }, { status: 400 });
    }

    const user = await getUserProfile(email);
    if (!user) {
      return NextResponse.json({ message: "User not found" }, { status: 404 });
    }

    // Google/Facebook accounts have no password yet, so they can set one without the current one.
    if (user.password) {
      const ok = isBcrypt(user.password) && (await bcrypt.compare(currentPassword, user.password));
      if (!ok) {
        return NextResponse.json({ message: "Current password is incorrect" }, { status: 400 });
      }
    }

    // passwordChangedAt logs out every other session (see the jwt callback in lib/auth.ts).
    await updateUserProfile(email, {
      password: await bcrypt.hash(newPassword, 10),
      passwordChangedAt: new Date(),
      // No password yet = a Google/Facebook account, whose email the provider already verified.
      ...(!user.password && !user.emailVerified ? { emailVerified: new Date() } : {}),
    });

    return NextResponse.json({ message: user.password ? "Password updated" : "Password set" });
  } catch (error) {
    console.error("Password change error:", error);
    return NextResponse.json({ message: "Internal server error" }, { status: 500 });
  }
}
