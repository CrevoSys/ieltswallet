import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import clientPromise from "@/lib/mongodb-client";
import { dailyWords, type VocabWord } from "@/lib/vocab";

const DAY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** All vocabulary words, or with `?day=YYYY-MM-DD` (the user's local date) only that day's 10. */
export async function GET(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

  try {
    // Named explicitly: the connection string has no database, so db() would default to "test".
    const docs = await (await clientPromise)
      .db("ielts-wallet")
      .collection("vocabulary")
      .find({}, { projection: { level: 1, word: 1, pronunciation: 1, bangla: 1, synonym: 1, example: 1 } })
      .toArray();
    const words = docs.map(({ _id, ...w }) => ({ id: String(_id), ...w }) as VocabWord);

    const day = new URL(req.url).searchParams.get("day")?.match(DAY);
    const body = day ? dailyWords(words, new Date(+day[1], +day[2] - 1, +day[3])) : words;
    return NextResponse.json(body, { headers: { "Cache-Control": "private, max-age=3600" } });
  } catch (error) {
    console.error("Vocabulary fetch error:", error);
    return NextResponse.json({ message: "Could not load vocabulary" }, { status: 500 });
  }
}
