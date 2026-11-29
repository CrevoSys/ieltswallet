import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { NagadPayment } from "@/lib/payments/nagad";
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

    const tran_id = newTranId("nagad");
    await createPendingOrder(tran_id, session.user.email, planId as PlanId, "nagad");

    const nagad = new NagadPayment();
    const paymentResponse = await nagad.createPayment({
      orderId: tran_id,
      amount: plan.price.toString(),
      callbackUrl:
        process.env.NAGAD_CALLBACK_URL ||
        `${process.env.NEXTAUTH_URL}/api/payment/mobile-banking/nagad/callback`,
    });

    if (paymentResponse.reasonCode === "000") {
      return NextResponse.json({
        paymentUrl: paymentResponse.callBackUrl,
        tranId: tran_id,
      });
    }
    return NextResponse.json(
      { message: paymentResponse.message || "Nagad payment initiation failed" },
      { status: 500 }
    );
  } catch (error: unknown) {
    console.error("Nagad route error:", error);
    return NextResponse.json({ message: "Failed to initiate Nagad payment" }, { status: 500 });
  }
}
