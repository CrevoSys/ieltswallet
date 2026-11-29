import { NextResponse } from "next/server";
import { executeBkashPayment, queryBkashPayment } from "@/lib/payments/bkash";
import { activateOrder } from "@/lib/payments/payments";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const paymentID = searchParams.get("paymentID");
  const status = searchParams.get("status");

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000";
  const redirect = (result: string, message?: string) =>
    NextResponse.redirect(
      `${baseUrl}/?payment=${encodeURIComponent(result)}` +
        (message ? `&message=${encodeURIComponent(message)}` : "")
    );

  if (status !== "success" || !paymentID) {
    return redirect(status || "failed");
  }

  try {
    let result = await executeBkashPayment(paymentID);
    // bKash sometimes fails execute for a payment that did go through; ask for its real status.
    if (result.statusCode !== "0000") {
      result = await queryBkashPayment(paymentID);
    }

    if (result.statusCode !== "0000" || result.transactionStatus !== "Completed") {
      console.error("bKash payment not completed:", result);
      return redirect("failed", result.statusMessage);
    }

    const order = await activateOrder(
      result.merchantInvoiceNumber,
      { paymentGateway: "bkash", amount: Number(result.amount) },
      { bkashPaymentID: paymentID, bkashTrxID: result.trxID }
    );

    // null here usually means a repeated callback for an order that is already active.
    return redirect(order ? "success" : "failed", order ? undefined : "Order already processed or not found");
  } catch (error: unknown) {
    console.error("bKash Callback Error:", error);
    return redirect("error");
  }
}
