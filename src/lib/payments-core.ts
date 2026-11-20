import type { Db } from "mongodb";

// Single source of truth for paid plans. Prices are in BDT and must match src/components/Pricing.tsx.
export const PLANS = {
  premium: { title: "Premium Access", price: 199, plan: "Premium", credits: 50 },
  institute: { title: "Institute Plan", price: 999, plan: "Institute", credits: 999999 },
} as const;

export type PlanId = keyof typeof PLANS;

export const getPlan = (planId: unknown) =>
  typeof planId === "string" && planId in PLANS ? PLANS[planId as PlanId] : null;

/**
 * Marks a PENDING order COMPLETED and upgrades the user, exactly once.
 * The PENDING filter + findOneAndUpdate is atomic, so two callbacks for the same
 * payment cannot both apply. `match` adds checks (gateway, amount, email).
 * Returns the order, or null if it was not pending / did not match.
 */
export async function activateOrderIn(
  db: Db,
  tran_id: string,
  match: Record<string, unknown>,
  gatewayFields: Record<string, unknown>
) {
  const order = await db.collection("orders").findOneAndUpdate(
    { ...match, tran_id, status: "PENDING" },
    { $set: { ...gatewayFields, status: "COMPLETED", completedAt: new Date() } }
  );
  if (!order) return null;

  const plan = getPlan(order.planId);
  if (!plan) {
    console.error(`Order ${tran_id} has unknown planId ${order.planId}`);
    return null;
  }

  await db.collection("users").updateOne(
    { email: order.email },
    {
      $set: {
        plan: plan.plan,
        credits: plan.credits,
        renewalDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
      },
    }
  );

  return order;
}
