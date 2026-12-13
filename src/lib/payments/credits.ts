import { getMongoClient } from "@/lib/db/mongodb-client";

/** Atomically take one credit if the user has one (no check-then-write race). Returns false if none left. */
export async function takeCredit(email: string): Promise<boolean> {
  const db = (await getMongoClient()).db();
  const charged = await db.collection("users").findOneAndUpdate(
    { email, credits: { $gt: 0 } },
    { $inc: { credits: -1 } }
  );
  return Boolean(charged);
}

/** Give a credit back when we took one but could not deliver the result. Never throws. */
export async function refundCredit(email: string): Promise<void> {
  try {
    const db = (await getMongoClient()).db();
    await db.collection("users").updateOne({ email }, { $inc: { credits: 1 } });
  } catch (err) {
    console.error("Credit refund failed:", err);
  }
}

export const NO_CREDITS_MESSAGE = "You have no credits left. Please upgrade your plan.";
