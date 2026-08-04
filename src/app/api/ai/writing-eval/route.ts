import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import AIReview from "@/models/AIReview";
import { GoogleGenerativeAI } from "@google/generative-ai";

const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("Gemini API Key is missing.");
  }
  return new GoogleGenerativeAI(apiKey);
};

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = session?.user?.id || "guest_user";

    const { essayText, taskType = "Task 2", promptText = "General IELTS Writing Task" } = await req.json();

    if (!essayText || essayText.trim().length < 20) {
      return NextResponse.json(
        { error: "Essay text must be at least 20 characters long." },
        { status: 400 }
      );
    }

    const genAI = getGenAI();
    const model = genAI.getGenerativeModel({
      model: "gemini-2.5-flash",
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
    if (userId !== "guest_user") {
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
    }

    return NextResponse.json({
      success: true,
      evaluation: parsedData,
    });
  } catch (error) {
    console.error("AI Writing Evaluation error:", error);
    return NextResponse.json({ error: "Failed to evaluate essay" }, { status: 500 });
  }
}
