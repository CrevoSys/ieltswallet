"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ListeningError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="mb-2 text-2xl font-black text-foreground">Something went wrong</h1>
        <p className="mb-6 text-muted-foreground">
          The test couldn&apos;t be displayed. Your answers are saved on this device, so you can pick up where you left off.
        </p>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={reset} className="h-11 rounded-xl bg-primary px-5 text-sm font-black text-white">
            Try again
          </button>
          <Link href="/listening" className="h-11 inline-flex items-center rounded-xl border border-border px-5 text-sm font-black text-foreground">
            All tests
          </Link>
        </div>
      </div>
    </main>
  );
}
