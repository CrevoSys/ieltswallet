import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import TestResult from "@/models/TestResult";

// IELTS Band Conversion Matrix (Listening & Reading General Standards)
function calculateIELTSBand(rawScore: number, totalQuestions: number): number {
  if (totalQuestions === 0) return 0;
  const percentage = (rawScore / totalQuestions) * 100;

  if (percentage >= 97.5) return 9.0;
  if (percentage >= 92.5) return 8.5;
  if (percentage >= 87.5) return 8.0;
  if (percentage >= 80.0) return 7.5;
  if (percentage >= 75.0) return 7.0;
  if (percentage >= 65.0) return 6.5;
  if (percentage >= 57.5) return 6.0;
  if (percentage >= 45.0) return 5.5;
  if (percentage >= 37.5) return 5.0;
  if (percentage >= 30.0) return 4.5;
  if (percentage >= 20.0) return 4.0;
  return 3.5;
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || "guest_user";

    const { bookId, moduleId, testId, answers, totalQuestions, score, timeSpentSeconds } = await req.json();

    if (!bookId || !moduleId || !testId) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const calculatedScore = typeof score === "number" ? score : Object.keys(answers || {}).length;
    const questionsCount = typeof totalQuestions === "number" && totalQuestions > 0 ? totalQuestions : 40;
    const bandScore = calculateIELTSBand(calculatedScore, questionsCount);

    await dbConnect();

    const newResult = await TestResult.create({
      userId,
      bookId,
      moduleId,
      testId,
      answers: answers || {},
      score: calculatedScore,
      totalQuestions: questionsCount,
      bandScore,
      timeSpentSeconds: timeSpentSeconds || 0,
      completedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      resultId: newResult._id,
      score: calculatedScore,
      totalQuestions: questionsCount,
      bandScore,
    });
  } catch (error) {
    console.error("Practice submission error:", error);
    return NextResponse.json({ error: "Failed to save submission" }, { status: 500 });
  }
}
