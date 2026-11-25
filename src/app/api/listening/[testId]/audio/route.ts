import { NextResponse } from "next/server";
import { sessionUserId, getPublishedTest } from "@/lib/listening/server";
import { audioKeyFor, presignAudio, AUDIO_URL_TTL_S } from "@/lib/listening/r2";

export async function GET(_req: Request, { params }: { params: Promise<{ testId: string }> }) {
  if (!(await sessionUserId())) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }
  const { testId } = await params;
  try {
    const test = await getPublishedTest(testId);
    if (!test) return NextResponse.json({ error: "Test not found" }, { status: 404 });
    const urls = await Promise.all(test.parts.map((p) => presignAudio(audioKeyFor(test.book, test.testNumber, p.partNumber))));
    return NextResponse.json(
      { urls, expiresAt: Date.now() + AUDIO_URL_TTL_S * 1000 },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (err) {
    console.error("Listening audio URL error:", err);
    return NextResponse.json({ error: "Audio is unavailable right now." }, { status: 500 });
  }
}
