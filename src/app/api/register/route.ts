import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createUser } from "@/lib/auth/user-service";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { sendCode, EmailSendError } from "@/lib/auth/email-verification";
import { rateLimit, clientIp } from "@/lib/auth/rate-limit";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    if (!rateLimit(`register:${clientIp(req.headers)}`, 5, 60 * 60 * 1000)) {
      return NextResponse.json(
        { message: "Too many sign-ups from this network. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    // shortcut: Institute workspaces are under development, so every sign-up is Individual for now.
    const role = "Individual";

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }
    if (name.length > 100 || !EMAIL_RE.test(email) || email.length > 254) {
      return NextResponse.json({ message: "Please enter a valid name and email" }, { status: 400 });
    }
    // bcrypt only uses the first 72 bytes
    if (password.length < 8 || password.length > 72) {
      return NextResponse.json(
        { message: "Password must be 8 to 72 characters" },
        { status: 400 }
      );
    }

    // Case-insensitive: older accounts may be stored as "Name@Gmail.com"; don't create a second one.
    const users = (await getMongoClient()).db().collection("users");
    const existingUser = await users.findOne(
      { email },
      { collation: { locale: "en", strength: 2 }, projection: { _id: 1, emailVerified: 1, password: 1 } }
    );
    // An account that signed up but never verified proves nothing about who owns the email,
    // so a new sign-up replaces it (the old code stops working). Everything else is a real account.
    const isUnverifiedSignup = existingUser?.emailVerified === null && !!existingUser.password;

    if (existingUser && !isUnverifiedSignup) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    if (existingUser) {
      await users.updateOne({ _id: existingUser._id }, { $set: { name, password: hashedPassword, role } });
    } else {
      await createUser({
        name,
        email,
        password: hashedPassword,
        role,
        emailVerified: null,
      });
    }

    await sendCode(email, "verify");

    return NextResponse.json(
      { message: "We emailed you a verification code", needsVerification: true, user: { email } },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Registration error:", error);
    if (error instanceof EmailSendError) {
      // The account exists but is unverified; signing up again replaces it, so the user can just retry.
      return NextResponse.json(
        { message: "We couldn't send your verification email. Please try again in a few minutes." },
        { status: 502 }
      );
    }
    return NextResponse.json(
      { message: "Error registering user" },
      { status: 500 }
    );
  }
}

