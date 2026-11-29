import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { updateUserProfile } from "@/lib/auth/user-service";

const ONBOARDING_FIELDS = [
  "testType",
  "targetBand",
  "examDate",
  "learningType",
  "currentEducation",
  "targetCountry",
  "targetLearningLength",
  "instituteName",
  "estimatedStudents",
] as const;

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

    if (!onboardingData || typeof onboardingData !== "object") {
      return NextResponse.json(
        { message: "Invalid onboarding data" },
        { status: 400 }
      );
    }

    // Store only known string fields; the client must not be able to write arbitrary keys.
    const completedData: Record<string, unknown> = { completed: true };
    for (const key of ONBOARDING_FIELDS) {
      const value = onboardingData[key];
      if (typeof value === "string" && value.trim()) completedData[key] = value.trim().slice(0, 100);
    }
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
      { message: "Error saving onboarding info" },
      { status: 500 }
    );
  }
}


