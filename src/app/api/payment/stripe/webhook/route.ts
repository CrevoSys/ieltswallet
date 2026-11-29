import { NextResponse } from "next/server";
import { stripe } from "@/lib/payments/stripe";
import { activateOrder } from "@/lib/payments/payments";
import Stripe from "stripe";

// Stripe needs the raw body to verify the signature
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  // Never trust an unsigned event: anyone could POST a fake "payment succeeded".
  if (!webhookSecret || !signature) {
    console.error("Stripe webhook rejected: missing STRIPE_WEBHOOK_SECRET or signature");
    return NextResponse.json({ message: "Webhook not configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { message: "Webhook signature verification failed" },
      { status: 400 }
    );
  }

  // The app uses PaymentIntents (create-intent route), not Checkout Sessions.
  if (event.type === "payment_intent.succeeded") {
    const intent = event.data.object as Stripe.PaymentIntent;
    const tran_id = intent.metadata?.tran_id;

    if (!tran_id) {
      console.error("Missing tran_id in PaymentIntent metadata:", intent.id);
      return NextResponse.json({ received: true });
    }

    try {
      const order = await activateOrder(
        tran_id,
        { paymentGateway: "stripe", amount: intent.amount_received / 100 },
        { stripePaymentIntentId: intent.id }
      );
      if (order) {
        console.log(`Payment completed for order ${tran_id}, plan: ${order.planId}`);
      }
      // null = already processed by /confirm, or amount/order mismatch.
    } catch (dbError) {
      console.error("Database update error:", dbError);
      return NextResponse.json({ message: "Database error" }, { status: 500 });
    }
  }

  return NextResponse.json({ received: true });
}
