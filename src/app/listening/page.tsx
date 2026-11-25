import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import dbConnect from "@/lib/dbConnect";
import { sessionUserId } from "@/lib/listening/server";
import ListeningTest from "@/models/ListeningTest";
import ListeningAttempt from "@/models/ListeningAttempt";
import Book from "@/models/Book";

export const metadata = { title: "IELTS Listening tests" };
export const dynamic = "force-dynamic";

export default async function ListeningIndexPage() {
  const userId = await sessionUserId();
  await dbConnect();

  const [tests, books, best] = await Promise.all([
    ListeningTest.find({ published: true }, { testId: 1, book: 1, testNumber: 1, _id: 0 })
      .sort({ book: -1, testNumber: 1 })
      .lean(),
    Book.find({}, { number: 1, title: 1, _id: 0 }).lean(),
    userId
      ? ListeningAttempt.aggregate<{ _id: string; band: number }>([
          { $match: { userId } },
          { $group: { _id: "$testId", band: { $max: "$band" } } },
        ])
      : Promise.resolve([]),
  ]);

  const bestBand = new Map(best.map((b) => [b._id, b.band]));
  const titles = new Map(books.map((b) => [b.number, b.title]));
  const byBook = new Map<number, typeof tests>();
  for (const t of tests) byBook.set(t.book, [...(byBook.get(t.book) ?? []), t]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="px-4 pt-16 pb-24">
        <div className="container mx-auto max-w-5xl">
          <h1 className="mb-2 text-3xl md:text-4xl font-black tracking-tight text-foreground">Listening tests</h1>
          <p className="mb-10 text-muted-foreground">Cambridge IELTS listening tests with real exam timing.</p>

          {byBook.size === 0 && <p className="text-muted-foreground">No listening tests are published yet.</p>}

          <div className="space-y-8">
            {[...byBook].map(([book, list]) => (
              <section key={book}>
                <h2 className="mb-3 text-lg font-black text-foreground">{titles.get(book) ?? `Cambridge IELTS ${book}`}</h2>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  {list.map((t) => {
                    const band = bestBand.get(t.testId);
                    return (
                      <Link
                        key={t.testId}
                        href={`/listening/${t.testId}`}
                        className="rounded-2xl border border-border bg-card p-4 transition-colors hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                      >
                        <span className="block font-black text-foreground">Test {t.testNumber}</span>
                        <span className="block text-xs font-semibold text-muted-foreground">
                          {band !== undefined ? `Best band ${band.toFixed(1)}` : "Not attempted"}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
