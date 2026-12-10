import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import dbConnect from "@/lib/db/dbConnect";
import TestResult from "@/models/TestResult";
import { progressFrom } from "@/lib/ielts/listening";

/** The signed-in user's latest listening (or `?module=reading`) result per book/test. */
export async function GET(req: NextRequest) {
  const moduleId = req.nextUrl.searchParams.get("module") === "reading" ? "reading" : "listening";
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    await dbConnect();
    const docs = await TestResult.find({ userId: session.user.id, moduleId, graded: true })
      .select("bookId testId score bandScore")
      .sort({ completedAt: -1 })
      .lean()
      .exec();
    return NextResponse.json(
      { progress: progressFrom(docs as unknown as Parameters<typeof progressFrom>[0]) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (error) {
    console.error("Listening progress error:", error);
    return NextResponse.json({ error: "Failed to load progress" }, { status: 500 });
  }
}
