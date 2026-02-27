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

    const { onboardingData } = await req.json();

    if (!onboardingData) {
      return NextResponse.json(
        { message: "Invalid onboarding data" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    const result = await db.collection("users").findOneAndUpdate(
      { email: session.user.email },
      { 
        $set: { 
          onboardingData: { ...onboardingData, completed: true } 
        } 
      },
      { returnDocument: 'after' }
    );

    if (!result) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Onboarding completed successfully", onboardingData: result.onboardingData },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { message: "Error saving onboarding info", error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}

