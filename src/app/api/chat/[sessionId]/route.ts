import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { getSessionMessages } from "@/lib/ai/chat-service";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { sessionId } = await params;
    const messages = await getSessionMessages(sessionId, session.user.id);
    return NextResponse.json(messages);
  } catch (err) {
    console.error("Fetch Session Error:", err);
    return NextResponse.json({ error: "Failed to fetch session" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { sessionId } = await params;
    const { deleteChatSession } = await import("@/lib/ai/chat-service");
    await deleteChatSession(sessionId, session.user.id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("Delete Session Error:", err);
    return NextResponse.json({ error: "Failed to delete session" }, { status: 500 });
  }
}
