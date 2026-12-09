"use client";

import { Feather, RefreshCw } from "lucide-react";

export default function OfflinePage() {
  return (
    <main className="flex min-h-[100dvh] flex-col items-center justify-center bg-[var(--bg-desk)] px-4 text-center text-[var(--ink-primary)]">
      <div className="paper-sheet w-full max-w-md rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-8 py-12">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border-paper)] bg-[var(--bg-paper-alt)] text-[var(--accent)]">
          <Feather className="h-5 w-5" strokeWidth={1.8} />
        </div>
        <h1 className="font-[family-name:var(--font-playfair)] text-2xl font-semibold">
          You&apos;re Offline
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--ink-secondary)]">
          The inkwell is quiet without an internet connection. Reconnect and
          refresh to continue reading.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[var(--accent)] px-6 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Try Again
        </button>
      </div>
    </main>
  );
}
