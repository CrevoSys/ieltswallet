import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { stripe } from "@/lib/payments/stripe";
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

    const tran_id = newTranId("stripe");
    await createPendingOrder(tran_id, session.user.email, planId as PlanId, "stripe");

    // Amount in smallest unit (paisa for BDT)
    const paymentIntent = await stripe.paymentIntents.create({
      amount: plan.price * 100,
      currency: "bdt",
      metadata: {
        tran_id,
        planId,
        email: session.user.email,
      },
      automatic_payment_methods: {
        enabled: true,
      },
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      tranId: tran_id,
    });
  } catch (error) {
    console.error("Stripe PaymentIntent error:", error);
    return NextResponse.json(
      { message: "Failed to create payment intent" },
      { status: 500 }
    );
  }
}
