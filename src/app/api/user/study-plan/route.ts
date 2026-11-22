import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import clientPromise from "@/lib/mongodb-client";
import TestResult from "@/models/TestResult";
import AIReview from "@/models/AIReview";
import { addDays, buildFullPlan, type ModuleStat, type StoredPlanDay } from "@/lib/study-plan";

const DEFAULT_TARGET_BAND = 7.5;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

interface StudyPlanDoc {
  startDate: string;
  duration: string | null;
  createdAt: Date;
  days: StoredPlanDay[];
  completed: string[];
}

interface UserDoc {
  email: string;
  name?: string;
  plan?: string;
  onboardingData?: { targetBand?: string; examDate?: string; targetLearningLength?: string };
  studyPlan?: StudyPlanDoc;
}

const users = async () => (await clientPromise).db().collection<UserDoc>("users");

// The client sends its local "today"; allow it to be up to a day off the server's UTC date (timezones).
const plausibleToday = (d: unknown): d is string => {
  if (typeof d !== "string" || !ISO_DATE.test(d) || Number.isNaN(Date.parse(d))) return false;
  const utc = new Date().toISOString().slice(0, 10);
  return d >= addDays(utc, -1) && d <= addDays(utc, 1);
};

async function auth() {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  return email ? { ...session.user, email } : null;
}

export async function GET() {
  const user = await auth();
  if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  const doc = await (await users()).findOne(
    { email: user.email },
    { projection: { name: 1, email: 1, plan: 1, onboardingData: 1, studyPlan: 1 } }
  );
  if (!doc) return NextResponse.json({ message: "User not found" }, { status: 404 });

  return NextResponse.json({
    user: {
      name: doc.name || user.name || "IELTS Candidate",
      email: doc.email,
      plan: doc.plan || "Free",
      targetBand: Number(doc.onboardingData?.targetBand) || DEFAULT_TARGET_BAND,
      examDate: doc.onboardingData?.examDate || null,
      studyDuration: doc.onboardingData?.targetLearningLength || null,
    },
    studyPlan: doc.studyPlan ?? null,
  });
}

/** Creates (or regenerates) the plan from today, using the user's scores and tests already taken. */
export async function POST(req: Request) {
  try {
    const user = await auth();
    if (!user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { today } = await req.json().catch(() => ({}));
    if (!plausibleToday(today)) return NextResponse.json({ message: "Invalid date" }, { status: 400 });

    await dbConnect();
    const col = await users();
    const [doc, results, reviews] = await Promise.all([
      col.findOne({ email: user.email }, { projection: { onboardingData: 1 } }),
      TestResult.find({ userId: user.id }).select("bookId moduleId testId graded bandScore").lean().exec(),
      AIReview.find({ userId: user.id }).select("type bandScore").lean().exec(),
    ]);
    if (!doc) return NextResponse.json({ message: "User not found" }, { status: 404 });

    const targetBand = Number(doc.onboardingData?.targetBand) || DEFAULT_TARGET_BAND;
    const duration: string | null = doc.onboardingData?.targetLearningLength || null;

    // Same band sources as /api/user/analytics: graded tests + AI writing/speaking reviews.
    const bands: Record<string, number[]> = { listening: [], reading: [], writing: [], speaking: [] };
    for (const r of results as { moduleId: string; graded?: boolean; bandScore?: number }[])
      if (r.graded && typeof r.bandScore === "number") bands[r.moduleId]?.push(r.bandScore);
    for (const r of reviews as { type: string; bandScore?: number }[])
      if (typeof r.bandScore === "number") bands[r.type]?.push(r.bandScore);
    const moduleStats: Record<string, ModuleStat> = Object.fromEntries(
      Object.entries(bands).map(([m, b]) => [
        m,
        { total: b.length, avgBand: b.length ? b.reduce((a, x) => a + x, 0) / b.length : 0, targetBand },
      ])
    );

    const done = new Set(
      (results as { bookId?: string; moduleId: string; testId?: string }[]).map((r) => `${r.bookId}/${r.moduleId}/${r.testId}`)
    );

    const studyPlan: StudyPlanDoc = {
      startDate: today,
      duration,
      createdAt: new Date(),
      days: buildFullPlan(moduleStats, targetBand, duration, today, done),
      completed: [],
    };
    await col.updateOne({ email: user.email }, { $set: { studyPlan } });
    return NextResponse.json({ studyPlan });
  } catch (error) {
    console.error("Study plan create error:", error);
    return NextResponse.json({ message: "Could not create study plan" }, { status: 500 });
  }
}

/** Marks one plan day done or not done. Future days can't be completed. */
export async function PATCH(req: Request) {
  try {
    const user = await auth();
    if (!user) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { date, done, today } = await req.json().catch(() => ({}));
    if (typeof date !== "string" || !ISO_DATE.test(date) || typeof done !== "boolean" || !plausibleToday(today)) {
      return NextResponse.json({ message: "Invalid request" }, { status: 400 });
    }
    if (done && date > today) {
      return NextResponse.json({ message: "You can't complete a future day" }, { status: 400 });
    }

    const result = await (await users()).updateOne(
      { email: user.email, "studyPlan.days.date": date },
      done ? { $addToSet: { "studyPlan.completed": date } } : { $pull: { "studyPlan.completed": date } }
    );
    if (result.matchedCount === 0) return NextResponse.json({ message: "Day not in your plan" }, { status: 404 });
    return NextResponse.json({ date, done });
  } catch (error) {
    console.error("Study plan update error:", error);
    return NextResponse.json({ message: "Could not update study plan" }, { status: 500 });
  }
}
