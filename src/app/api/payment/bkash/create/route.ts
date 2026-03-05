import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createBkashPayment } from "@/lib/bkash";
import clientPromise from "@/lib/mongodb-client";

const plans = {
  premium: {
    title: "Premium Access",
    price: 200, // Matching Stripe's config for consistency
    credits: 50,
  },
  institute: {
    title: "Institute Plan",
    price: 500, // Matching Stripe's config for consistency
    credits: 999999,
  },
};

export async function POST(req: Request) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !session.user || !session.user.email) {
            return NextResponse.json({ message: "Unauthorized. Please login to purchase." }, { status: 401 });
        }

        const body = await req.json();
        const planId = body.planId as keyof typeof plans;
        
        const plan = plans[planId];
        if (!plan) {
            return NextResponse.json({ message: "Invalid plan selected" }, { status: 400 });
        }

        const tran_id = `BKASH_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
        const callbackURL = process.env.BKASH_CALLBACK_URL || `${process.env.NEXTAUTH_URL}/api/payment/bkash/callback`;

        // Create an order in the DB
        const client = await clientPromise;
        const db = client.db();
        await db.collection("orders").insertOne({
            tran_id,
            email: session.user.email,
            planId,
            amount: plan.price,
            status: "PENDING",
            paymentGateway: "bkash",
            createdAt: new Date(),
        });

        const payment = await createBkashPayment({
            amount: plan.price.toString(),
            callbackURL,
            orderID: tran_id,
            reference: planId
        });

        if (payment && payment.bkashURL) {
            return NextResponse.json({ bkashURL: payment.bkashURL });
        }

        return NextResponse.json({ 
            message: payment.statusMessage || "Failed to create bKash payment",
            details: payment 
        }, { status: 400 });

    } catch (error) {
        console.error("Bkash Create API Error:", error);
        const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
        return NextResponse.json({ message: errorMessage }, { status: 500 });
    }
}
