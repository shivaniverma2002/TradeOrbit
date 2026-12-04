"use client";

import Link from "next/link";

export default function PublicError({ reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-surface-50 px-5 py-12">
      <section role="alert" className="w-full max-w-2xl rounded-[1.5rem] border border-rose-200 bg-rose-50 p-6 sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">Preview error</p>
        <h1 className="mt-3 text-2xl font-semibold text-rose-950">This sample page could not be rendered</h1>
        <p className="mt-3 text-sm leading-6 text-rose-900">
          The seller preview hit an interface error. No account, application, session or marketplace data was affected.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-2xl bg-rose-800 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-900"
          >
            Try again
          </button>
          <Link
            href="/"
            className="rounded-2xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-900 transition hover:border-rose-300"
          >
            Return to seller home
          </Link>
          <Link
            href="/login"
            className="rounded-2xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-900 transition hover:border-rose-300"
          >
            Sign in preview
          </Link>
        </div>
      </section>
    </main>
  );
}
