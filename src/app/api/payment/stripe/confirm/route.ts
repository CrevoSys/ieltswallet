import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { stripe } from "@/lib/payments/stripe";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { activateOrder } from "@/lib/payments/payments";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || !session.user || !session.user.email) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { paymentIntentId, tranId } = await req.json();

    if (typeof paymentIntentId !== "string" || typeof tranId !== "string") {
      return NextResponse.json(
        { message: "Missing paymentIntentId or tranId" },
        { status: 400 }
      );
    }

    // Verify with Stripe that the payment actually succeeded
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

    if (paymentIntent.status !== "succeeded") {
      return NextResponse.json({ message: "Payment not completed" }, { status: 400 });
    }

    // The PaymentIntent must be the one created for this order and this user,
    // otherwise one paid intent could unlock any other pending order.
    if (
      paymentIntent.metadata?.tran_id !== tranId ||
      paymentIntent.metadata?.email !== session.user.email
    ) {
      return NextResponse.json({ message: "Payment does not match order" }, { status: 400 });
    }

    const order = await activateOrder(
      tranId,
      {
        email: session.user.email,
        paymentGateway: "stripe",
        amount: paymentIntent.amount_received / 100,
      },
      { stripePaymentIntentId: paymentIntentId }
    );

    if (!order) {
      // Order may have already been completed by the webhook
      const db = (await getMongoClient()).db();
      const completedOrder = await db.collection("orders").findOne({
        tran_id: tranId,
        email: session.user.email,
        status: "COMPLETED",
        stripePaymentIntentId: paymentIntentId,
      });
      if (completedOrder) {
        return NextResponse.json({ status: "success", alreadyProcessed: true });
      }
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({ status: "success" });
  } catch (error) {
    console.error("Payment confirmation error:", error);
    return NextResponse.json({ message: "Confirmation failed" }, { status: 500 });
  }
}
