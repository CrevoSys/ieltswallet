import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";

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

    await connectDB();

    const updatedUser = await User.findOneAndUpdate(
      { email: session.user.email },
      { 
        $set: { 
          onboardingData: { ...onboardingData, completed: true } 
        } 
      },
      { new: true }
    );

    if (!updatedUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Onboarding completed successfully", onboardingData: updatedUser.onboardingData },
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
