import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { updateUserProfile } from "@/lib/user-service";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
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

    const completedData = { ...onboardingData, completed: true };
    const result = await updateUserProfile(session.user.email, { 
      onboardingData: completedData 
    });

    if (result.matchedCount === 0) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Onboarding completed successfully", onboardingData: completedData },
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


