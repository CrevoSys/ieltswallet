import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import clientPromise from "@/lib/mongodb-client";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { paymentIntentId, tranId } = await req.json();

    if (!paymentIntentId || !tranId) {
      return NextResponse.json(
        { message: "Missing paymentIntentId or tranId" },
        { status: 400 }
      );
    }

    // Verify with Stripe that the payment actually succeeded
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json(
        { message: "Payment not completed" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db();

    // Find and update the order
    const order = await db.collection("orders").findOne({
      tran_id: tranId,
      status: "PENDING",
    });

    if (!order) {
      // Order may have already been completed by webhook
      const completedOrder = await db.collection("orders").findOne({
        tran_id: tranId,
        status: "COMPLETED",
      });
      if (completedOrder) {
        return NextResponse.json({ status: "success", alreadyProcessed: true });
      }
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    // Update order status
    await db.collection("orders").updateOne(
      { tran_id: tranId },
      {
        $set: {
          status: "COMPLETED",
          stripePaymentIntentId: paymentIntentId,
          completedAt: new Date(),
        },
      }
    );

    // Update user plan and credits
    const planData =
      {
        premium: { plan: "Premium", credits: 50 },
        institute: { plan: "Institute", credits: 999999 },
      }[order.planId as "premium" | "institute"] || {
        plan: "Premium",
        credits: 50,
      };

    await db.collection("users").updateOne(
      { email: order.email },
      {
        $set: {
          plan: planData.plan,
          credits: planData.credits,
          renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
      }
    );

    return NextResponse.json({ status: "success" });
  } catch (error) {
    console.error("Payment confirmation error:", error);
    return NextResponse.json(
      { message: "Confirmation failed" },
      { status: 500 }
    );
  }
}
