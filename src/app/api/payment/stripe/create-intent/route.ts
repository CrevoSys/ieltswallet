import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import clientPromise from "@/lib/mongodb-client";

const plans = {
  premium: {
    title: "Premium Access",
    price: 200, // BDT
    credits: 50,
  },
  institute: {
    title: "Institute Plan",
    price: 500, // BDT
    credits: 999999,
  },
};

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

    const plan = plans[planId as keyof typeof plans];
    if (!plan) {
      return NextResponse.json(
        { message: "Invalid plan selected" },
        { status: 400 }
      );
    }

    // Create an order in the DB
    const tran_id = `STRIPE_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const client = await clientPromise;
    const db = client.db();
    await db.collection("orders").insertOne({
      tran_id,
      email: session.user.email,
      planId,
      amount: plan.price,
      status: "PENDING",
      paymentGateway: "stripe",
      createdAt: new Date(),
    });

    // Create a PaymentIntent (amount in smallest unit — paisa for BDT)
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
