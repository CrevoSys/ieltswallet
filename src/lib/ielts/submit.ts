import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import dbConnect from "@/lib/db/dbConnect";
import TestResult from "@/models/TestResult";
import { loadReadingTest, loadTest } from "@/lib/ielts/listening-data";
import { grade, READING_BANDS, type Module } from "@/lib/ielts/listening";
import { BOOKS, READING_BOOKS, TESTS, groupIds, type Answers, type Group } from "@/types/listening";

const MAX_LEN = 200;

const LOAD: Record<Module, (b: number, t: number) => ReturnType<typeof loadReadingTest> | ReturnType<typeof loadTest>> = {
  listening: loadTest,
  reading: loadReadingTest,
};

/** POST { book, test, answers }: grade on the server against the answer key and save a TestResult. */
export const submitHandler = (module: Module) =>
  async function POST(req: NextRequest) {
    try {
      const session = await getServerSession(authOptions);
      if (!session?.user?.id) return NextResponse.json({ error: "Log in to save your result." }, { status: 401 });

      const body = await req.json().catch(() => null);
      const book = Number(body?.book);
      const testNo = Number(body?.test);
      const books = module === "reading" ? READING_BOOKS : BOOKS;
      if (!books.includes(book) || !TESTS.includes(testNo)) {
        return NextResponse.json({ error: `book must be ${books[0]}–${books.at(-1)} and test 1–4` }, { status: 400 });
      }
      const loaded = await LOAD[module](book, testNo);
      if (!loaded.ok) return NextResponse.json({ error: "Test data unavailable" }, { status: 404 });
      const test = loaded.test as { parts: { groups: Group[] }[] };

      // Keep only this test's question ids, as short strings or string lists.
      const raw = body?.answers && typeof body.answers === "object" ? (body.answers as Record<string, unknown>) : {};
      const answers: Answers = {};
      for (const id of test.parts.flatMap((p) => p.groups.flatMap(groupIds))) {
        const v = raw[id];
        if (typeof v === "string") answers[id] = v.slice(0, MAX_LEN);
        else if (Array.isArray(v)) answers[id] = v.filter((x): x is string => typeof x === "string").slice(0, 10).map((x) => x.slice(0, MAX_LEN));
      }

      // Never trust a client score.
      const r = module === "reading" ? grade(test, answers, READING_BANDS) : grade(test, answers);
      await dbConnect();
      const saved = await TestResult.create({
        userId: session.user.id,
        bookId: `cambridge-${book}`,
        moduleId: module,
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
      console.error(`${module} submit error:`, error);
      return NextResponse.json({ error: "Failed to save result" }, { status: 500 });
    }
  };
