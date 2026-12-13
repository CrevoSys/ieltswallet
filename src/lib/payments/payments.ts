import { getMongoClient } from "@/lib/db/mongodb-client";
import { PLANS, PlanId, activateOrderIn } from "./payments-core";

export { PLANS, getPlan } from "./payments-core";
export type { PlanId } from "./payments-core";

export const newTranId = (gateway: string) =>
  `${gateway.toUpperCase()}_${Date.now()}_${crypto.randomUUID().slice(0, 8)}`;

export async function createPendingOrder(tran_id: string, email: string, planId: PlanId, gateway: string) {
  const db = (await getMongoClient()).db();
  await db.collection("orders").insertOne({
    tran_id,
    email,
    planId,
    amount: PLANS[planId].price,
    status: "PENDING",
    paymentGateway: gateway,
    createdAt: new Date(),
  });
}

/** See activateOrderIn in payments-core.ts (kept DB-agnostic so it can be unit tested). */
export async function activateOrder(
  tran_id: string,
  match: Record<string, unknown>,
  gatewayFields: Record<string, unknown>
) {
  return activateOrderIn((await getMongoClient()).db(), tran_id, match, gatewayFields);
}
