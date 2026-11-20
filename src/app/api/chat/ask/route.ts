import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { getGeminiResponse } from "@/lib/gemini";
import { rateLimit } from "@/lib/rate-limit";

const MAX_PROMPT_CHARS = 4000;
const MAX_HISTORY = 40;

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!rateLimit(`chat:${session.user.email}`, 30, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many messages. Please wait a while." }, { status: 429 });
  }

  try {
    const { prompt, history } = await req.json();

    if (typeof prompt !== "string" || !prompt.trim() || prompt.length > MAX_PROMPT_CHARS) {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    const safeHistory = (Array.isArray(history) ? history : [])
      .slice(-MAX_HISTORY)
      .filter(
        (m: { role?: unknown; parts?: { text?: unknown }[] }) =>
          (m?.role === "user" || m?.role === "model") &&
          typeof m?.parts?.[0]?.text === "string"
      )
      .map((m: { role: string; parts: { text: string }[] }) => ({
        role: m.role,
        parts: [{ text: m.parts[0].text.slice(0, MAX_PROMPT_CHARS) }],
      }));

    const text = await getGeminiResponse(prompt, safeHistory);
    return NextResponse.json({ text });
  } catch (error) {
    console.error("Chat ask error:", error);
    return NextResponse.json({ error: "Failed to get a response" }, { status: 500 });
  }
}
