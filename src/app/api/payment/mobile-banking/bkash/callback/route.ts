import { NextResponse } from "next/server";
import { executeBkashPayment } from "@/lib/bkash";
import clientPromise from "@/lib/mongodb-client";
import { updateUserProfile } from "@/lib/user-service";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const paymentID = searchParams.get("paymentID");
  const status = searchParams.get("status");

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";

  if (status === "success" && paymentID) {
    try {
      const executeResponse = await executeBkashPayment(paymentID);

      if (executeResponse.statusCode === "0000" && executeResponse.transactionStatus === "Completed") {
        // Payment successful
        const client = await clientPromise;
        const db = client.db();
        
        const tran_id = executeResponse.merchantInvoiceNumber;
        
        // Find the order
        const order = await db.collection("orders").findOne({ tran_id });
        
        if (order && order.status === "PENDING") {
          // Update order status
          await db.collection("orders").updateOne(
            { tran_id },
            { 
              $set: { 
                status: "COMPLETED", 
                updatedAt: new Date(),
                bkashPaymentID: paymentID,
                trxID: executeResponse.trxID
              } 
            }
          );

          // Update user plan
          const plans = {
            premium: { plan: "Premium", credits: 50 },
            institute: { plan: "Institute", credits: 999999 },
          };
          
          const planConfig = plans[order.planId as keyof typeof plans] || plans.premium;
          
          await updateUserProfile(order.email, {
            plan: planConfig.plan,
            credits: planConfig.credits,
            renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
          });

          return NextResponse.redirect(`${baseUrl}/?payment=success`);
        }
      } else {
        console.error("bKash Execution Failed:", executeResponse);
        return NextResponse.redirect(`${baseUrl}/?payment=failed&message=${executeResponse.statusMessage}`);
      }
    } catch (error: unknown) {
      console.error("bKash Callback Error:", error);
      return NextResponse.redirect(`${baseUrl}/?payment=error`);
    }
  }

  // Handle other statuses (cancel, failure, error)
  return NextResponse.redirect(`${baseUrl}/?payment=${status || 'failed'}`);
}
