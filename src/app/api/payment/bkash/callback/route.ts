import { NextResponse } from "next/server";
import { executeBkashPayment, queryBkashPayment } from "@/lib/bkash";
import clientPromise from "@/lib/mongodb-client";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const paymentID = searchParams.get("paymentID");
    const status = searchParams.get("status");

    const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

    if (status === "cancel" || status === "failure") {
        return NextResponse.redirect(`${baseUrl}/?status=${status}#pricing`);
    }

    if (status === "success" && paymentID) {
        try {
            // 1. Execute Payment
            const result = await executeBkashPayment(paymentID);

            // 2. Fallback: Query Payment if execute fails but return success (sometimes happens with bKash)
            let paymentStatus = result;
            if (result.statusCode !== "0000") {
                paymentStatus = await queryBkashPayment(paymentID);
            }

            if (paymentStatus.statusCode === "0000" && paymentStatus.transactionStatus === "Completed") {
                const tranId = paymentStatus.merchantInvoiceNumber;
                
                const client = await clientPromise;
                const db = client.db();

                // Find the order
                const order = await db.collection("orders").findOne({
                    tran_id: tranId,
                    status: "PENDING",
                });

                if (order) {
                    // Update order status
                    await db.collection("orders").updateOne(
                        { tran_id: tranId },
                        {
                            $set: {
                                status: "COMPLETED",
                                bkashPaymentID: paymentID,
                                bkashTrxID: paymentStatus.trxID,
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

                    return NextResponse.redirect(`${baseUrl}/?status=success#pricing`);
                }
            }

            return NextResponse.redirect(`${baseUrl}/?status=error&message=${paymentStatus.statusMessage || "Payment validation failed"}#pricing`);

        } catch (error) {
            console.error("Bkash Callback Error:", error);
            const errorMessage = error instanceof Error ? error.message : "An unknown error occurred";
            return NextResponse.redirect(`${baseUrl}/?status=error&message=${errorMessage}#pricing`);
        }
    }

    return NextResponse.redirect(`${baseUrl}/pricing?status=error`);
}
