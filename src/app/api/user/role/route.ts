import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { updateUserProfile } from "@/lib/auth/user-service";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { role } = await req.json();

    // Institute is under development; only Individual can be chosen for now.
    if (role !== 'Individual') {
      return NextResponse.json(
        { message: "Invalid role" },
        { status: 400 }
      );
    }

    const result = await updateUserProfile(session.user.email, { role });

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Role updated successfully", role },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Role update error:", error);
    return NextResponse.json(
      { message: "Error updating role" },
      { status: 500 }
    );
  }
}


