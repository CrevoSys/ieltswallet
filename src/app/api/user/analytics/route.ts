import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import TestResult from "@/models/TestResult";
import AIReview from "@/models/AIReview";
import MockAttempt from "@/models/MockAttempt";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = session.user.id;

    const [testResults, aiReviews, mockAttempts] = await Promise.all([
      TestResult.find({ userId }).sort({ completedAt: -1 }).exec(),
      AIReview.find({ userId }).sort({ createdAt: -1 }).exec(),
      MockAttempt.find({ userId }).sort({ completedAt: -1 }).exec(),
    ]);

    const moduleStats: Record<string, { total: number; sumBand: number; avgBand: number }> = {
      listening: { total: 0, sumBand: 0, avgBand: 0 },
      reading: { total: 0, sumBand: 0, avgBand: 0 },
      writing: { total: 0, sumBand: 0, avgBand: 0 },
      speaking: { total: 0, sumBand: 0, avgBand: 0 },
    };

    let totalTimeSpent = 0;

    testResults.forEach((res) => {
      if (moduleStats[res.moduleId]) {
        moduleStats[res.moduleId].total += 1;
        moduleStats[res.moduleId].sumBand += res.bandScore;
      }
      totalTimeSpent += res.timeSpentSeconds || 0;
    });

    Object.keys(moduleStats).forEach((mod) => {
      if (moduleStats[mod].total > 0) {
        moduleStats[mod].avgBand = Number(
          (moduleStats[mod].sumBand / moduleStats[mod].total).toFixed(1)
        );
      }
    });

    const recentResults = testResults.slice(0, 10).map((r) => ({
      id: r._id,
      bookId: r.bookId,
      moduleId: r.moduleId,
      testId: r.testId,
      score: r.score,
      totalQuestions: r.totalQuestions,
      bandScore: r.bandScore,
      completedAt: r.completedAt,
    }));

    return NextResponse.json({
      success: true,
      summary: {
        totalTestsTaken: testResults.length,
        totalAIReviews: aiReviews.length,
        totalMockAttempts: mockAttempts.length,
        totalTimeSpentMinutes: Math.round(totalTimeSpent / 60),
        moduleStats,
      },
      recentResults,
      recentAIReviews: aiReviews.slice(0, 5),
    });
  } catch (error) {
    console.error("Analytics fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
