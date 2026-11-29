import { BOOKS, TESTS } from "@/types/listening";
import { loadTest } from "@/lib/ielts/listening-data";
import ListeningTest from "@/components/listening/ListeningTest";

type Params = { params: Promise<{ book: string; test: string }> };

// All 48 tests are prerendered from data/listening at build time; any other book/test 404s.
export const dynamicParams = false;
export const generateStaticParams = () => BOOKS.flatMap((b) => TESTS.map((t) => ({ book: String(b), test: String(t) })));

export async function generateMetadata({ params }: Params) {
  const { book, test } = await params;
  return { title: `Cambridge IELTS ${book} – Listening Test ${test}` };
}

export default async function ListeningTestPage({ params }: Params) {
  const { book, test } = await params;
  const r = await loadTest(Number(book), Number(test));
  if (r.ok) return <ListeningTest test={r.test} />;
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <div role="alert" className="rounded-lg border border-red-500/40 bg-red-500/5 p-6">
        <h1 className="mb-2 text-lg font-black text-red-600">This test&apos;s data is invalid</h1>
        <p className="mb-3 text-sm">
          Fix <code className="font-bold">{r.file}</code>:
        </p>
        <ul className="list-disc space-y-1 pl-5 font-mono text-sm">
          {r.errors.map((e) => <li key={e}>{e}</li>)}
        </ul>
      </div>
    </main>
  );
}
