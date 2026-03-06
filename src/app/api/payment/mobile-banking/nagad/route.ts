import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb-client";
import { NagadPayment } from "@/lib/nagad";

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

    const tran_id = `NAGAD_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

    const client = await clientPromise;
    const db = client.db();
    
    // Create an order in the DB
    await db.collection("orders").insertOne({
      tran_id,
      email: session.user.email,
      planId,
      amount: plan.price,
      status: "PENDING",
      paymentGateway: "nagad",
      createdAt: new Date(),
    });

    const nagad = new NagadPayment();
    const paymentResponse = await nagad.createPayment({
      orderId: tran_id,
      amount: plan.price.toString(),
      phone: "01XXXXXXXXX", // This could be the user's phone if available
      callbackUrl: process.env.NAGAD_CALLBACK_URL || "http://localhost:3000/api/payment/mobile-banking/nagad/callback",
    });

    if (paymentResponse.reasonCode === "000") {
        return NextResponse.json({
            paymentUrl: paymentResponse.callBackUrl,
            tranId: tran_id,
        });
    } else {
        return NextResponse.json(
            { message: paymentResponse.message || "Nagad payment initiation failed" },
            { status: 500 }
        );
    }
  } catch (error: unknown) {
    console.error("Nagad route error:", error);
    const message = error instanceof Error ? error.message : "Failed to initiate Nagad payment";
    return NextResponse.json(
      { message },
      { status: 500 }
    );
  }
}
