import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb-client";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { role } = await req.json();

    if (!role || !['Individual', 'Institute'].includes(role)) {
      return NextResponse.json(
        { message: "Invalid role" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("users").findOneAndUpdate(
      { email: session.user.email },
      { $set: { role } },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Role updated successfully", role: result.role },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Role update error:", error);
    return NextResponse.json(
      { message: "Error updating role", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

