import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { createBkashPayment } from "@/lib/payments/bkash";
import { createPendingOrder, getPlan, newTranId, PlanId } from "@/lib/payments/payments";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json(
        { message: "Unauthorized. Please login to purchase." },
        { status: 401 }
      );
    }

    const { planId } = await req.json();
    const plan = getPlan(planId);
    if (!plan) {
      return NextResponse.json({ message: "Invalid plan selected" }, { status: 400 });
    }

    const tran_id = newTranId("bkash");
    await createPendingOrder(tran_id, session.user.email, planId as PlanId, "bkash");

    const paymentResponse = await createBkashPayment({
      amount: plan.price,
      callbackURL: `${process.env.NEXTAUTH_URL}/api/payment/mobile-banking/bkash/callback`,
      orderID: tran_id,
      reference: planId,
    });

    if (paymentResponse.statusCode === "0000") {
      return NextResponse.json({
        bkashURL: paymentResponse.bkashURL,
        paymentID: paymentResponse.paymentID,
      });
    }
    return NextResponse.json(
      { message: paymentResponse.statusMessage || "Failed to create bKash payment" },
      { status: 400 }
    );
  } catch (error: unknown) {
    console.error("bKash Create Payment Error:", error);
    return NextResponse.json(
      { message: "Failed to create bKash payment" },
      { status: 500 }
    );
  }
}
