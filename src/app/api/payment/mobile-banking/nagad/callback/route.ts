import { NextResponse } from "next/server";
import { NagadPayment } from "@/lib/payments/nagad";
import { activateOrder } from "@/lib/payments/payments";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const orderId = searchParams.get("order_id");
  const paymentRefId = searchParams.get("payment_ref_id");

  if (status === "Success" && paymentRefId && orderId) {
    try {
      // Trust only Nagad's server-side verification, never the query string.
      const verification = await new NagadPayment().verifyPayment(paymentRefId);

      if (verification.status === "Success" && verification.orderId === orderId) {
        const order = await activateOrder(
          orderId,
          { paymentGateway: "nagad", amount: Number(verification.amount) },
          { paymentRefId }
        );
        if (order) {
          return NextResponse.redirect(new URL("/dashboard?payment=success", req.url));
        }
      }
    } catch (error) {
      console.error("Nagad callback verification error:", error);
    }
  }

  return NextResponse.redirect(new URL("/dashboard?payment=failed", req.url));
}
