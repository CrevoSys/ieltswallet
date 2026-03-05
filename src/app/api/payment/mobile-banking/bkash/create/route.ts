import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb-client";
import { createBkashPayment } from "@/lib/bkash";

const plans = {
  premium: {
    title: "Premium Access",
    price: 199,
    credits: 50,
  },
  institute: {
    title: "Institute Plan",
    price: 999,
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

    const tran_id = `BKASH_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const client = await clientPromise;
    const db = client.db();
    
    // Store order as PENDING
    await db.collection("orders").insertOne({
      tran_id,
      email: session.user.email,
      planId,
      amount: plan.price,
      status: "PENDING",
      paymentGateway: "bkash",
      createdAt: new Date(),
    });

    const callbackURL = `${process.env.NEXTAUTH_URL}/api/payment/mobile-banking/bkash/callback`;

    const paymentResponse = await createBkashPayment({
      amount: plan.price,
      callbackURL,
      orderID: tran_id,
      reference: planId,
    });

    if (paymentResponse.statusCode === "0000") {
      return NextResponse.json({
        bkashURL: paymentResponse.bkashURL,
        paymentID: paymentResponse.paymentID,
      });
    } else {
      return NextResponse.json(
        { message: paymentResponse.statusMessage || "Failed to create bKash payment" },
        { status: 400 }
      );
    }
  } catch (error: unknown) {
    console.error("bKash Create Payment Error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
