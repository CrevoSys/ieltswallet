import Link from "next/link";

// Shown when a Cambridge test card links to a test that isn't imported/published yet.
export default function ListeningTestNotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-2 text-2xl font-black text-foreground">This test isn&apos;t available yet</h1>
        <p className="mb-6 text-muted-foreground">We&apos;re still adding this listening test. Try one of the published tests instead.</p>
        <div className="flex justify-center gap-3">
          <Link href="/listening" className="h-11 inline-flex items-center rounded-xl bg-primary px-5 text-sm font-black text-white">
            All listening tests
          </Link>
          <Link href="/practice/cambridge" className="h-11 inline-flex items-center rounded-xl border border-border px-5 text-sm font-black text-foreground">
            Cambridge books
          </Link>
        </div>
      </div>
    </main>
  );
}
