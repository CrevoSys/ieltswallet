import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedTest } from "@/lib/listening/server";
import ListeningTestClient from "@/components/listening/ListeningTestClient";

type Params = { params: Promise<{ testId: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const m = (await params).testId.match(/^cam(\d+)-test(\d)$/);
  return { title: m ? `Cambridge ${m[1]} Listening Test ${m[2]}` : "Listening test" };
}

// Answers live in a separate collection and are never loaded here.
export default async function ListeningTestPage({ params }: Params) {
  const test = await getPublishedTest((await params).testId);
  if (!test) notFound();
  return <ListeningTestClient test={test} />;
}
