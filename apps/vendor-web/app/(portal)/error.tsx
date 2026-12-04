"use client";

import Link from "next/link";

export default function PortalError({ reset }: Readonly<{ error: Error & { digest?: string }; reset: () => void }>) {
  return (
    <section role="alert" className="rounded-[1.5rem] border border-rose-200 bg-rose-50 p-6 sm:p-8">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-700">Preview error</p>
      <h1 className="mt-3 text-2xl font-semibold text-rose-950">This sample view could not be rendered</h1>
      <p className="mt-3 max-w-2xl text-sm leading-6 text-rose-900">
        The portal preview hit an interface error. No vendor account, session, approval or marketplace data was affected.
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
          href="/dashboard"
          className="rounded-2xl border border-rose-200 bg-white px-5 py-3 text-sm font-semibold text-rose-900 transition hover:border-rose-300"
        >
          Return to dashboard preview
        </Link>
      </div>
    </section>
  );
}
