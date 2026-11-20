import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createUser, getUserProfile } from "@/lib/user-service";
import { rateLimit, clientIp } from "@/lib/rate-limit";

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
    const role = body.role === "Institute" ? "Institute" : "Individual";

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

    const existingUser = await getUserProfile(email);

    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await createUser({
      name,
      email,
      password: hashedPassword,
      role,
    });

    return NextResponse.json(
      { message: "User registered successfully", user: { email } },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Error registering user" },
      { status: 500 }
    );
  }
}

