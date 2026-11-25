import { NextResponse } from "next/server";
import { sessionUserId, getPublishedTest } from "@/lib/listening/server";
import { SubmitSchema, AnswerKeySchema } from "@/lib/listening/schema";
import { grade } from "@/lib/listening/grading";
import { bandFromScore } from "@/lib/listening/bands";
import ListeningAnswerKey from "@/models/ListeningAnswerKey";
import ListeningAttempt from "@/models/ListeningAttempt";

const MAX_TEST_MS = 4 * 60 * 60 * 1000;

export async function POST(req: Request, { params }: { params: Promise<{ testId: string }> }) {
  const userId = await sessionUserId();
  if (!userId) return NextResponse.json({ error: "Please log in to submit." }, { status: 401 });

  const parsed = SubmitSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid submission" }, { status: 400 });
  const { mode, responses, startedAt } = parsed.data;

  const { testId } = await params;
  try {
    const test = await getPublishedTest(testId);
    if (!test) return NextResponse.json({ error: "Test not found" }, { status: 404 });

    const keyDoc = await ListeningAnswerKey.findOne({ testId }).lean();
    if (!keyDoc) return NextResponse.json({ error: "This test has no answer key yet." }, { status: 409 });
    const key = AnswerKeySchema.parse(keyDoc.answers);

    const { score, perQuestion } = grade(test.parts, key, responses);
    const now = Date.now();
    // Client clock is untrusted: clamp to a sane window.
    const started = startedAt <= now && now - startedAt <= MAX_TEST_MS ? startedAt : now;

    const attempt = await ListeningAttempt.create({
      userId,
      testId,
      mode,
      responses,
      score,
      band: bandFromScore(score),
      perQuestion,
      startedAt: new Date(started),
      submittedAt: new Date(now),
    });

    return NextResponse.json({ attemptId: String(attempt._id), score, band: attempt.band });
  } catch (err) {
    console.error("Listening submit error:", err);
    return NextResponse.json({ error: "Failed to save your answers. Please try again." }, { status: 500 });
  }
}
