import { redirect } from "next/navigation";

// Old listening URL (/practice/cambridge/book21/listening/test1) → /listening/21/1.
export default async function OldListeningTest({ params }: { params: Promise<{ bookId: string; testId: string }> }) {
  const { bookId, testId } = await params;
  redirect(`/listening/${bookId.replace(/\D/g, "")}/${testId.replace(/\D/g, "")}`);
}
