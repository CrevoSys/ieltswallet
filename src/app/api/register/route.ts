import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createUser, getUserProfile } from "@/lib/user-service";

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Missing required fields" },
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
      role: role || "Individual",
    });

    return NextResponse.json(
      { message: "User registered successfully", user: { email } },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Error registering user", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

