import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import dbConnect from "@/lib/db/dbConnect";
import TestResult from "@/models/TestResult";
import { getTestData } from "@/app/practice/cambridge/data";
import { calculateIELTSBand, isCorrect } from "@/lib/ielts/grading";

const MODULES = ["listening", "reading", "writing", "speaking"];

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Please log in to save your result." }, { status: 401 });
    }

    const { bookId, moduleId, testId, answers, timeSpentSeconds } = await req.json();

    if (typeof bookId !== "string" || typeof testId !== "string" || !MODULES.includes(moduleId)) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const safeAnswers: Record<string, string> =
      answers && typeof answers === "object" ? answers : {};

    // Grade on the server against the answer key; never trust a client score.
    const questions = getTestData(bookId, moduleId, testId).flatMap((p) => p.questions);
    const totalQuestions = questions.length;
    const graded = totalQuestions > 0 && questions.every((q) => q.correctAnswer);
    const score = graded
      ? questions.filter((q) => isCorrect(safeAnswers[q.id], q.correctAnswer!)).length
      : 0;
    const bandScore = graded ? calculateIELTSBand(score, totalQuestions) : 0;

    await dbConnect();

    const newResult = await TestResult.create({
      userId: session.user.id,
      bookId,
      moduleId,
      testId,
      answers: safeAnswers,
      score,
      totalQuestions,
      bandScore,
      graded,
      timeSpentSeconds:
        typeof timeSpentSeconds === "number" && timeSpentSeconds > 0
          ? Math.min(timeSpentSeconds, 4 * 60 * 60)
          : 0,
      completedAt: new Date(),
    });

    return NextResponse.json({
      success: true,
      resultId: newResult._id,
      graded,
      score,
      totalQuestions,
      bandScore,
    });
  } catch (error) {
    console.error("Practice submission error:", error);
    return NextResponse.json({ error: "Failed to save submission" }, { status: 500 });
  }
}
