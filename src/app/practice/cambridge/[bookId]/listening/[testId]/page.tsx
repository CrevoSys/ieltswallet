import { redirect } from "next/navigation";

// Old listening URL (/practice/cambridge/book21/listening/test1) → new listening player.
export default async function OldListeningTest({ params }: { params: Promise<{ bookId: string; testId: string }> }) {
  const { bookId, testId } = await params;
  redirect(`/listening/${bookId.replace("book", "cam")}-${testId}`);
}
