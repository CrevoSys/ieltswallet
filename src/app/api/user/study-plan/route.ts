import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import dbConnect from "@/lib/db/dbConnect";
import { getMongoClient } from "@/lib/db/mongodb-client";
import TestResult from "@/models/TestResult";
import AIReview from "@/models/AIReview";
import { addDays, buildFullPlan, type ModuleStat, type StoredPlanDay } from "@/lib/ielts/study-plan";
import { generateJson } from "@/lib/ai/gemini";

const DEFAULT_TARGET_BAND = 7.5;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

interface StudyPlanDoc {
  startDate: string;
  duration: string | null;
  createdAt: Date;
  days: StoredPlanDay[];
  completed: string[];
  weekNotes?: string[];
}

interface UserDoc {
  email: string;
  name?: string;
  plan?: string;
  onboardingData?: { targetBand?: string; examDate?: string; targetLearningLength?: string };
  studyPlan?: StudyPlanDoc;
}

/** One short Gemini coaching note per week. Best effort: the plan still saves without notes. */
async function coachNotes(days: StoredPlanDay[], stats: Record<string, ModuleStat>, targetBand: number, examDate: string | null) {
  const weeks: string[] = [];
  for (const d of days) weeks[d.week - 1] = `${weeks[d.week - 1] ?? `Week ${d.week} (${d.phase}):`} ${d.module}`;
  const scores = Object.entries(stats).map(([m, s]) => `${m}: ${s.total ? s.avgBand.toFixed(1) : "no score yet"}`).join(", ");
  try {
    const notes = await generateJson<unknown>(`You are an IELTS coach. A student's target band is ${targetBand}. Current bands: ${scores}.
${examDate ? `Exam date: ${examDate}.` : ""}
Their study plan, week by week (task module for each day):
${weeks.filter(Boolean).join("\n")}
For EACH week, write one motivating, specific focus tip (max 30 words) saying what to concentrate on that week and why.
Return a JSON array of exactly ${weeks.length} strings, in week order.`);
    return Array.isArray(notes) ? weeks.map((_, i) => (typeof notes[i] === "string" ? notes[i].slice(0, 300) : "")) : undefined;
  } catch (e) {
    console.error("Study plan coach notes failed:", e);
    return undefined;
  }
}

const users = async () => (await getMongoClient()).db().collection<UserDoc>("users");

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

/**
 * Creates (or regenerates) the plan from today, using the user's scores and tests already taken.
 * `keepProgress: true` (sent when the exam date changes) only rebuilds an existing plan, keeping past days and ticks.
 */
export async function POST(req: Request) {
  try {
    const user = await auth();
    if (!user?.id) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const { today, keepProgress } = await req.json().catch(() => ({}));
    if (!plausibleToday(today)) return NextResponse.json({ message: "Invalid date" }, { status: 400 });

    await dbConnect();
    const col = await users();
    const [doc, results, reviews] = await Promise.all([
      col.findOne({ email: user.email }, { projection: { onboardingData: 1, studyPlan: 1 } }),
      TestResult.find({ userId: user.id }).select("bookId moduleId testId graded bandScore").lean().exec(),
      AIReview.find({ userId: user.id }).select("type bandScore").lean().exec(),
    ]);
    if (!doc) return NextResponse.json({ message: "User not found" }, { status: 404 });
    if (keepProgress && !doc.studyPlan) return NextResponse.json({ studyPlan: null });

    const targetBand = Number(doc.onboardingData?.targetBand) || DEFAULT_TARGET_BAND;
    const examDate = doc.onboardingData?.examDate || null;
    const duration: string | null = examDate && examDate > today ? "Until exam" : doc.onboardingData?.targetLearningLength || null;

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

    const old = keepProgress ? doc.studyPlan : undefined;
    const past = old?.days.filter((d) => d.date < today) ?? [];
    const weekOffset = past.at(-1)?.week ?? 0;
    const days = [
      ...past,
      ...buildFullPlan(moduleStats, targetBand, doc.onboardingData?.targetLearningLength, today, done, examDate).map((d) => ({
        ...d,
        week: d.week + weekOffset,
      })),
    ];
    const studyPlan: StudyPlanDoc = {
      startDate: old?.startDate ?? today,
      duration,
      createdAt: new Date(),
      days,
      completed: old?.completed.filter((c) => c <= today) ?? [],
      weekNotes: await coachNotes(days, moduleStats, targetBand, examDate),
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
