import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import dbConnect from "@/lib/db/dbConnect";
import TestResult from "@/models/TestResult";
import { loadTest } from "@/lib/ielts/listening-data";
import { grade } from "@/lib/ielts/listening";
import { BOOKS, TESTS, groupIds, type Answers } from "@/types/listening";

const MAX_LEN = 200;

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Log in to save your result." }, { status: 401 });

    const body = await req.json().catch(() => null);
    const book = Number(body?.book);
    const testNo = Number(body?.test);
    if (!BOOKS.includes(book) || !TESTS.includes(testNo)) {
      return NextResponse.json({ error: "book must be 10–21 and test 1–4" }, { status: 400 });
    }
    const loaded = await loadTest(book, testNo);
    if (!loaded.ok) return NextResponse.json({ error: "Test data unavailable" }, { status: 404 });
    const test = loaded.test;

    // Keep only this test's question ids, as short strings or string lists.
    const raw = body?.answers && typeof body.answers === "object" ? (body.answers as Record<string, unknown>) : {};
    const answers: Answers = {};
    for (const id of test.parts.flatMap((p) => p.groups.flatMap(groupIds))) {
      const v = raw[id];
      if (typeof v === "string") answers[id] = v.slice(0, MAX_LEN);
      else if (Array.isArray(v)) answers[id] = v.filter((x): x is string => typeof x === "string").slice(0, 10).map((x) => x.slice(0, MAX_LEN));
    }

    // Grade on the server against the answer key; never trust a client score.
    const r = grade(test, answers);
    await dbConnect();
    const saved = await TestResult.create({
      userId: session.user.id,
      bookId: `cambridge-${book}`,
      moduleId: "listening",
      testId: `test-${testNo}`,
      answers,
      score: r.score,
      totalQuestions: r.results.length,
      bandScore: r.band,
      graded: true,
      completedAt: new Date(),
    });
    return NextResponse.json({ success: true, resultId: saved._id, score: r.score, band: r.band });
  } catch (error) {
    console.error("Listening submit error:", error);
    return NextResponse.json({ error: "Failed to save result" }, { status: 500 });
  }
}
