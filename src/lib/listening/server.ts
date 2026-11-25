import { getServerSession } from "next-auth";
import { Types } from "mongoose";
import { authOptions } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import ListeningTest from "@/models/ListeningTest";
import { TestSchema, type ListeningTestData } from "./schema";

/** Logged-in user's id as an ObjectId, or null. */
export async function sessionUserId(): Promise<Types.ObjectId | null> {
  const session = await getServerSession(authOptions);
  const id = session?.user?.id;
  return id && Types.ObjectId.isValid(id) ? new Types.ObjectId(id) : null;
}

/** A published test, parsed through Zod so the result is plain, serializable and answer-free. */
export async function getPublishedTest(testId: string): Promise<ListeningTestData | null> {
  await dbConnect();
  const doc = await ListeningTest.findOne({ testId, published: true }).lean();
  return doc ? TestSchema.parse(doc) : null;
}
