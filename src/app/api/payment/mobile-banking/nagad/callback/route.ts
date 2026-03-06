import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb-client";
import { NagadPayment } from "@/lib/nagad";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const orderId = searchParams.get("order_id");
  const paymentRefId = searchParams.get("payment_ref_id");

  if (status === "Success" && paymentRefId) {
    try {
      const nagad = new NagadPayment();
      const verification = await nagad.verifyPayment(paymentRefId);

      if (verification.status === "Success" && verification.orderId === orderId) {
        // Update order in DB
        const client = await clientPromise;
        const db = client.db();
        
        const order = await db.collection("orders").findOneAndUpdate(
          { tran_id: orderId, status: "PENDING" },
          { 
            $set: { 
              status: "PAID", 
              paymentRefId: paymentRefId,
              verifiedAt: new Date()
            } 
          },
          { returnDocument: "after" }
        );

        if (order) {
            // Update user plan/credits if needed
            // This logic depends on how plans are activated (webhook or direct update)
            await db.collection("users").updateOne(
                { email: order.email },
                { 
                    $set: { 
                        plan: order.planId,
                        credits: order.planId === "premium" ? 50 : 999999
                    } 
                }
            );
            
            // Redirect to success page
            return NextResponse.redirect(new URL("/dashboard?payment=success", req.url));
        }
      }
    } catch (error) {
      console.error("Nagad callback verification error:", error);
    }
  }

  // If failed or verification failed
  return NextResponse.redirect(new URL("/dashboard?payment=failed", req.url));
}
