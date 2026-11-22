import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import TestResult from "@/models/TestResult";
import AIReview from "@/models/AIReview";
import User from "@/models/User";

interface TestResultDoc {
  _id: string | { toString(): string };
  bookId?: string;
  moduleId: string;
  testId?: string;
  score: number;
  totalQuestions: number;
  bandScore: number;
  graded?: boolean;
  timeSpentSeconds?: number;
  completedAt: Date | string;
}

interface AIReviewDoc {
  type: string;
  bandScore?: number;
  createdAt: Date | string;
}

const DEFAULT_TARGET_BAND = 7.5;
const MODULE_TARGETS: Record<string, number> = {
  listening: 8.0,
  reading: 7.5,
  writing: 7.0,
  speaking: 7.5,
};
const DAY_MS = 24 * 60 * 60 * 1000;

const round1 = (n: number) => Math.round(n * 10) / 10;
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const dayKey = (d: Date | string) => new Date(d).toISOString().slice(0, 10);

/** Consecutive days with any activity, ending today (or yesterday, so the streak survives until tonight). */
function computeStreak(dates: (Date | string)[]): number {
  const days = new Set(dates.map(dayKey));
  let cursor = Date.now();
  if (!days.has(dayKey(new Date(cursor)))) cursor -= DAY_MS;
  let streak = 0;
  while (days.has(dayKey(new Date(cursor)))) {
    streak++;
    cursor -= DAY_MS;
  }
  return streak;
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = session.user.id;

    const [userDoc, rawTestResults, rawAiReviews] = await Promise.all([
      session.user.email ? User.findOne({ email: session.user.email }).lean().exec() : null,
      TestResult.find({ userId }).sort({ completedAt: -1 }).limit(500).lean().exec(),
      AIReview.find({ userId }).select("type bandScore createdAt").sort({ createdAt: -1 }).limit(500).lean().exec(),
    ]);

    const testResults = (rawTestResults || []) as unknown as TestResultDoc[];
    const aiReviews = (rawAiReviews || []) as unknown as AIReviewDoc[];
    // Only results graded against an answer key carry a real band score.
    const graded = testResults.filter((r) => r.graded === true);

    // Per-module bands from graded tests + AI reviews (writing/speaking)
    const bandsByModule: Record<string, number[]> = { listening: [], reading: [], writing: [], speaking: [] };
    graded.forEach((r) => bandsByModule[r.moduleId]?.push(r.bandScore));
    aiReviews.forEach((r) => {
      if (typeof r.bandScore === "number") bandsByModule[r.type]?.push(r.bandScore);
    });

    const moduleStats = Object.fromEntries(
      Object.entries(bandsByModule).map(([mod, bands]) => [
        mod,
        { total: bands.length, avgBand: round1(avg(bands)), targetBand: MODULE_TARGETS[mod] },
      ])
    );

    const modulesWithData = Object.values(moduleStats).filter((m) => m.total > 0);
    const overallBand = round1(avg(modulesWithData.map((m) => m.avgBand)));

    const totalTimeSpent = testResults.reduce((sum, r) => sum + (r.timeSpentSeconds || 0), 0);

    // Growth: average band of the 5 latest graded tests vs the 5 before them.
    const latest = graded.slice(0, 5).map((r) => r.bandScore);
    const previous = graded.slice(5, 10).map((r) => r.bandScore);
    const growthPercentage =
      latest.length && previous.length && avg(previous) > 0
        ? round1(((avg(latest) - avg(previous)) / avg(previous)) * 100)
        : 0;

    // Lost: share of questions answered wrong across graded tests.
    const totalQ = graded.reduce((s, r) => s + (r.totalQuestions || 0), 0);
    const totalCorrect = graded.reduce((s, r) => s + (r.score || 0), 0);
    const lostPercentage = totalQ > 0 ? round1(((totalQ - totalCorrect) / totalQ) * 100) : 0;

    // Last 7 days of activity (oldest first), for the weekly chart.
    const weeklyActivity = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(Date.now() - (6 - i) * DAY_MS);
      const key = dayKey(date);
      const dayResults = graded.filter((r) => dayKey(r.completedAt) === key);
      return {
        day: date.toLocaleDateString("en-US", { weekday: "short" }),
        tests: testResults.filter((r) => dayKey(r.completedAt) === key).length,
        band: round1(avg(dayResults.map((r) => r.bandScore))),
      };
    });

    const recentResults = testResults.slice(0, 10).map((r) => {
      const bookNumber = (r.bookId || "").replace(/[^0-9]/g, "");
      const testNum = (r.testId || "").replace(/[^0-9]/g, "");
      const isGraded = r.graded === true;
      return {
        id: r._id.toString(),
        bookTitle: `Cambridge IELTS ${bookNumber} - Test ${testNum}`,
        bookId: r.bookId,
        moduleId: r.moduleId,
        testId: r.testId,
        score: isGraded ? r.score : 0,
        totalQuestions: r.totalQuestions,
        bandScore: isGraded ? r.bandScore : 0,
        graded: isGraded,
        completedAt: r.completedAt,
        accuracyPercentage: isGraded ? Math.round((r.score / (r.totalQuestions || 40)) * 100) : 0,
      };
    });

    const speakingCount = bandsByModule.speaking.length;
    const writingCount = aiReviews.filter((r) => r.type === "writing").length;

    // Daily vocab is learning content (same for everyone), not user data.
    const dailyVocab = {
      word: "Substantiate",
      phonetic: "/səbˈstæn.ʃi.eɪt/",
      partOfSpeech: "verb",
      bandTarget: "Band 8.0+ Academic",
      definition: "To provide evidence or factual support to prove the truth or validity of an assertion.",
      synonyms: ["Corroborate", "Validate", "Authenticate", "Vindicate"],
      example: "In Task 2 essays, candidates must substantiate their arguments with empirical data rather than mere generalisations.",
      quiz: {
        question: "Which of the following is the closest academic synonym for 'Substantiate'?",
        options: [
          { text: "Conceal", isCorrect: false },
          { text: "Corroborate", isCorrect: true },
          { text: "Diminish", isCorrect: false },
          { text: "Contemplate", isCorrect: false },
        ],
        explanation: "'Corroborate' means to confirm or give support to a statement, theory, or finding with evidence.",
      },
    };

    const targetBand = Number(userDoc?.onboardingData?.targetBand) || DEFAULT_TARGET_BAND;
    const streakDays = computeStreak([
      ...testResults.map((r) => r.completedAt),
      ...aiReviews.map((r) => r.createdAt),
    ]);

    return NextResponse.json({
      success: true,
      user: {
        name: userDoc?.name || session.user.name || "IELTS Candidate",
        email: userDoc?.email || session.user.email,
        targetBand,
        examDate: userDoc?.onboardingData?.examDate || null,
        studyDuration: userDoc?.onboardingData?.targetLearningLength || null,
        currentBand: overallBand,
        streakDays,
        credits: userDoc?.credits ?? 0,
        plan: userDoc?.plan || "Free",
      },
      summary: {
        totalTestsTaken: testResults.length,
        totalAIReviews: aiReviews.length,
        totalMockAttempts: 0,
        totalSpeakingSessions: speakingCount,
        totalMinutesSpoken: 0, // shortcut: speaking minutes are not recorded yet; add when Vapi sessions are saved.
        totalWritingEvaluations: writingCount,
        totalTimeSpentMinutes: Math.round(totalTimeSpent / 60),
        overallBand,
        targetBand,
        moduleStats,
        growthPercentage,
        lostPercentage,
        growthHighlights: [],
        lostPointsAnalysis: [],
        weeklyActivity,
      },
      // shortcut: no resumable mock flow exists yet (/mock-tests/[id] is missing), so nothing to resume.
      unfinishedTask: null,
      recentResults,
      upcomingMocks: [],
      dailyVocab,
    });
  } catch (error) {
    console.error("Analytics fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
