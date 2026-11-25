import { notFound, redirect } from "next/navigation";
import { isValidObjectId } from "mongoose";
import dbConnect from "@/lib/dbConnect";
import { sessionUserId } from "@/lib/listening/server";
import ListeningAttempt from "@/models/ListeningAttempt";
import ResultView from "@/components/listening/ResultView";

export const metadata = { title: "Listening result" };

export default async function ListeningResultPage({
  params,
}: {
  params: Promise<{ testId: string; attemptId: string }>;
}) {
  const { testId, attemptId } = await params;
  const userId = await sessionUserId();
  if (!userId) redirect("/login");
  if (!isValidObjectId(attemptId)) notFound();

  await dbConnect();
  // Owner-only: filtering by userId means someone else's attempt id is simply "not found".
  const a = await ListeningAttempt.findOne({ _id: attemptId, userId, testId }).lean();
  if (!a) notFound();

  const m = testId.match(/^cam(\d+)-test(\d)$/);
  return (
    <ResultView
      testId={testId}
      title={m ? `Cambridge ${m[1]} Listening Test ${m[2]}` : testId}
      mode={a.mode}
      score={a.score}
      band={a.band}
      minutes={Math.max(1, Math.round((a.submittedAt.getTime() - a.startedAt.getTime()) / 60000))}
      perQuestion={a.perQuestion.map((q) => ({ number: q.number, correct: q.correct, given: q.given, accepted: [...q.accepted] }))}
    />
  );
}
