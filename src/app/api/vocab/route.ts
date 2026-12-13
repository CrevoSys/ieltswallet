import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth";
import { getMongoClient } from "@/lib/db/mongodb-client";
import { dailyWords, type VocabWord } from "@/lib/ielts/vocab";

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/**
 * `?day=YYYY-MM-DD` (the user's local date): that day's 10 words, free for everyone.
 * No `day`: the full list, paid plans only. Free users get 403 with the word count for the upsell.
 */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  const email = session?.user?.email;
  if (!email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    const client = await getMongoClient();
    // Named explicitly: the connection string has no database, so db() would default to "test".
    const vocabulary = client.db("ielts-wallet").collection("vocabulary");
    const day = new URL(req.url).searchParams.get("day")?.match(DAY);

    if (!day) {
      // Plan read from the DB, not the session: the session's plan can be stale right after a purchase.
      const user = await client.db().collection("users").findOne({ email }, { projection: { plan: 1 } });
      const plan = String(user?.plan || "Free").toLowerCase();
      if (plan === "free") {
        return NextResponse.json({ message: "Premium required", total: await vocabulary.estimatedDocumentCount() }, { status: 403 });
      }
    }

    const docs = await vocabulary
      .find({}, { projection: { level: 1, word: 1, pronunciation: 1, bangla: 1, synonym: 1, example: 1 } })
      .toArray();
    const words = docs.map(({ _id, ...w }) => ({ id: String(_id), ...w }) as VocabWord);
    const body = day ? dailyWords(words, new Date(+day[1], +day[2] - 1, +day[3])) : words;
    // The full list depends on the user's plan, so the browser must never reuse it (an upgrade or downgrade applies at once).
    return NextResponse.json(body, { headers: { "Cache-Control": day ? "private, max-age=3600" : "no-store" } });
  } catch (error) {
    console.error("Vocabulary fetch error:", error);
    return NextResponse.json({ message: "Could not load vocabulary" }, { status: 500 });
  }
}
