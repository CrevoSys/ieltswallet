import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { getUserChatHistory, saveMessage, syncSession } from "@/lib/ai/chat-service";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const history = await getUserChatHistory(session.user.id);
    return NextResponse.json(history);
  } catch (error) {
    console.error("History fetch error:", error);
    return NextResponse.json({ error: "Failed to fetch history" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { message, messages, sessionId } = await req.json();
    
    let res;
    if (messages && Array.isArray(messages)) {
      res = await syncSession(session.user.id, messages, sessionId);
    } else if (message) {
      res = await saveMessage(session.user.id, message, sessionId);
    } else {
      return NextResponse.json({ error: "No data provided" }, { status: 400 });
    }
    
    // If it was a new session, return the ID
    const newSessionId = res?._id || sessionId;
    
    return NextResponse.json({ success: true, sessionId: newSessionId });
  } catch (error) {
    console.error("Chat API Error:", error);
    return NextResponse.json({ error: "Failed to save message" }, { status: 500 });
  }
}
