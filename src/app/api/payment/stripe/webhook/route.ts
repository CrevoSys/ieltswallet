import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import clientPromise from "@/lib/mongodb-client";
import Stripe from "stripe";

// Disable body parsing — Stripe needs the raw body to verify the signature
export const runtime = "nodejs";

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("stripe-signature");

  // If you have a webhook secret configured, verify the signature
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;

  try {
    if (webhookSecret && signature) {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret);
    } else {
      // For development without webhook secret, parse the event directly
      event = JSON.parse(body) as Stripe.Event;
    }
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json(
      { message: "Webhook signature verification failed" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;

    const tran_id = session.metadata?.tran_id;
    const planId = session.metadata?.planId;
    const email = session.metadata?.email;

    if (!tran_id || !planId || !email) {
      console.error("Missing metadata in Stripe session:", session.id);
      return NextResponse.json({ received: true });
    }

    try {
      const client = await clientPromise;
      const db = client.db();

      // Update the order status
      await db.collection("orders").updateOne(
        { tran_id, status: "PENDING" },
        {
          $set: {
            status: "COMPLETED",
            stripeSessionId: session.id,
            stripePaymentIntentId: session.payment_intent,
            completedAt: new Date(),
          },
        }
      );

      // Update user plan and credits
      const planData =
        {
          premium: { plan: "Premium", credits: 50 },
          institute: { plan: "Institute", credits: 999999 },
        }[planId as "premium" | "institute"] || { plan: "Premium", credits: 50 };

      await db.collection("users").updateOne(
        { email },
        {
          $set: {
            plan: planData.plan,
            credits: planData.credits,
            renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          },
        }
      );

      console.log(`Payment completed for ${email}, plan: ${planId}`);
    } catch (dbError) {
      console.error("Database update error:", dbError);
      return NextResponse.json(
        { message: "Database error" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true });
}
