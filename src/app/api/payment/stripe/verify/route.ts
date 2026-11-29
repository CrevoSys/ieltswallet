import { NextResponse } from "next/server";
import { stripe } from "@/lib/payments/stripe";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const sessionId = url.searchParams.get("session_id");
    const tranId = url.searchParams.get("tran_id");

    if (!sessionId || !tranId) {
      return NextResponse.json(
        { message: "Missing sessionId or tranId" },
        { status: 400 }
      );
    }

    const session = await stripe.checkout.sessions.retrieve(sessionId);

    if (session.payment_status === "paid" && session.metadata?.tran_id === tranId) {
      return NextResponse.json({ status: "success", plan: session.metadata.planId });
    } else {
      return NextResponse.json({ status: "failed" }, { status: 400 });
    }
  } catch (error) {
    console.error("Stripe verify error:", error);
    return NextResponse.json(
      { message: "Verification failed" },
      { status: 500 }
    );
  }
}
