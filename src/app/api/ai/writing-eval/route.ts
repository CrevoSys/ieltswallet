import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import dbConnect from "@/lib/db/dbConnect";
import AIReview from "@/models/AIReview";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { rateLimit } from "@/lib/auth/rate-limit";
import { GEMINI_MODEL } from "@/lib/ai/gemini";

const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is missing.");
  }
  return new GoogleGenerativeAI(apiKey);
};

export async function POST(req: NextRequest) {
  let creditTaken = false;
  let email: string | undefined;
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id || !session.user.email) {
      return NextResponse.json({ error: "Please log in to use AI evaluation." }, { status: 401 });
    }
    const userId = session.user.id;
    email = session.user.email;

    if (!rateLimit(`writing-eval:${userId}`, 10, 60 * 60 * 1000)) {
      return NextResponse.json({ error: "Too many requests. Please wait a while." }, { status: 429 });
    }

    const { essayText, taskType = "Task 2", promptText = "General IELTS Writing Task" } = await req.json();

    if (typeof essayText !== "string" || essayText.trim().length < 20 || essayText.length > 10000) {
      return NextResponse.json(
        { error: "Essay text must be between 20 and 10,000 characters." },
        { status: 400 }
      );
    }

    // Atomic: take one credit only if the user has one (no check-then-write race).
    const db = (await getMongoClient()).db();
    const charged = await db.collection("users").findOneAndUpdate(
      { email, credits: { $gt: 0 } },
      { $inc: { credits: -1 } }
    );
    if (!charged) {
      return NextResponse.json(
        { error: "You have no credits left. Please upgrade your plan." },
        { status: 402 }
      );
    }
    creditTaken = true;

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({
      model: GEMINI_MODEL,
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const systemPrompt = `You are a certified senior IELTS Writing Examiner. 
Evaluate the following IELTS Writing (${taskType}) essay based on official IELTS criteria.

Prompt: ${promptText}
Essay:
"""
${essayText}
"""

Return ONLY a JSON object matching this schema:
{
  "taskResponseScore": number, // 1.0 - 9.0
  "coherenceScore": number, // 1.0 - 9.0
  "lexicalScore": number, // 1.0 - 9.0
  "grammarScore": number, // 1.0 - 9.0
  "overallBand": number, // average rounded to nearest 0.5
  "feedback": "detailed multi-paragraph feedback string",
  "suggestions": ["list of specific actionable improvements"]
}`;

    const result = await model.generateContent(systemPrompt);
    const responseText = result.response.text();
    const parsedData = JSON.parse(responseText);

    await dbConnect();
    await AIReview.create({
      userId,
      type: "writing",
      title: `${taskType}: ${promptText.slice(0, 40)}...`,
      inputContent: essayText,
      bandScore: parsedData.overallBand,
      taskResponseScore: parsedData.taskResponseScore,
      coherenceScore: parsedData.coherenceScore,
      lexicalScore: parsedData.lexicalScore,
      grammarScore: parsedData.grammarScore,
      feedback: parsedData.feedback,
      suggestions: parsedData.suggestions,
    });

    return NextResponse.json({
      success: true,
      evaluation: parsedData,
    });
  } catch (error) {
    console.error("AI Writing Evaluation error:", error);
    // Give the credit back if we took it but could not deliver an evaluation.
    if (creditTaken && email) {
      try {
        const db = (await getMongoClient()).db();
        await db.collection("users").updateOne({ email }, { $inc: { credits: 1 } });
      } catch (refundError) {
        console.error("Credit refund failed:", refundError);
      }
    }
    return NextResponse.json({ error: "Failed to evaluate essay" }, { status: 500 });
  }
}
