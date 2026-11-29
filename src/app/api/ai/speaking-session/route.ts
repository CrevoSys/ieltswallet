import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { rateLimit } from "@/lib/auth/rate-limit";
import { takeCredit, NO_CREDITS_MESSAGE } from "@/lib/payments/credits";

/** Charges one credit when an AI speaking call connects. */
// shortcut: the call itself runs on the client with the public Vapi key, so this gates honest users only;
// move call creation server-side (Vapi server API + webhook) if credit bypass becomes a real cost.
export async function POST() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "Please log in to practise with the AI examiner." }, { status: 401 });
  }
  if (!rateLimit(`speaking-session:${session.user.id}`, 20, 60 * 60 * 1000)) {
    return NextResponse.json({ error: "Too many sessions. Please wait a while." }, { status: 429 });
  }
  if (!(await takeCredit(session.user.email))) {
    return NextResponse.json({ error: NO_CREDITS_MESSAGE }, { status: 402 });
  }
  return NextResponse.json({ success: true });
}
