import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { rateLimit } from "@/lib/auth/rate-limit";
import { takeCredit, refundCredit, NO_CREDITS_MESSAGE } from "@/lib/payments/credits";
import { generateJson, feedbackLanguageLine } from "@/lib/ai/gemini";

interface Rewrite {
  rewrittenEssay: string;
  changes: Array<{ original: string; improved: string; reason: string }>;
}

const TARGET_BANDS = [7, 7.5, 8, 8.5, 9];

/** Rewrites a user's essay at a higher band and explains each key upgrade. Costs one credit. */
export async function POST(req: NextRequest) {
  let creditTaken = false;
  let email: string | undefined;
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ error: "Please log in to use the AI rewriter." }, { status: 401 });
    }
    email = session.user.email;

    if (!rateLimit(`writing-rewrite:${session.user.id}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many requests. Please wait a while." }, { status: 429 });
    }

    const { essayText, taskType = "Task 2", promptText = "General IELTS Writing Task", targetBand = 8, language } =
      await req.json();

    if (typeof essayText !== "string" || essayText.trim().length < 20 || essayText.length > 10000) {
      return NextResponse.json({ error: "Essay text must be between 20 and 10,000 characters." }, { status: 400 });
    }
    if (!TARGET_BANDS.includes(Number(targetBand))) {
      return NextResponse.json({ error: "Target band must be between 7 and 9." }, { status: 400 });
    }

    if (!(await takeCredit(email))) {
      return NextResponse.json({ error: NO_CREDITS_MESSAGE }, { status: 402 });
    }
    creditTaken = true;

    const rewrite = await generateJson<Rewrite>(`You are a senior IELTS Writing Examiner and tutor.
Rewrite the candidate's IELTS Writing (${taskType}) essay so it would score Band ${targetBand}.
Keep the candidate's own ideas, position and structure; upgrade vocabulary, grammar range, cohesion and task response.
The rewritten essay must be in English. ${feedbackLanguageLine(language)}

Prompt: ${promptText}
Essay:
"""
${essayText}
"""

Return ONLY a JSON object matching this schema:
{
  "rewrittenEssay": "the full rewritten essay, paragraphs separated by \\n\\n",
  "changes": [ { "original": "short phrase from the essay", "improved": "the upgraded phrase", "reason": "why it scores higher" } ] // 5-8 most important changes
}`);

    if (typeof rewrite?.rewrittenEssay !== "string" || !Array.isArray(rewrite.changes)) {
      throw new Error("Malformed rewrite from model");
    }

    return NextResponse.json({ success: true, rewrite });
  } catch (error) {
    console.error("AI Writing Rewrite error:", error);
    if (creditTaken && email) await refundCredit(email);
    return NextResponse.json({ error: "Failed to rewrite essay" }, { status: 500 });
  }
}
