import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb-client";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { name, email, password, role } = await req.json();

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Missing required fields" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const existingUser = await db.collection("users").findOne({ email });

    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = {
      name,
      email,
      password: hashedPassword,
      role: role || "Individual",
      credits: 5,
      plan: 'Free',
      renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      lastLogin: new Date(),
      createdAt: new Date(),
    };

    await db.collection("users").insertOne(newUser);

    return NextResponse.json(
      { message: "User registered successfully", user: { email: newUser.email } },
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
