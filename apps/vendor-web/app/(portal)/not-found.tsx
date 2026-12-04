import Link from "next/link";

export default function PortalNotFound() {
  return (
    <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 text-center shadow-sm sm:p-10">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700">Portal preview</p>
      <h1 className="mt-3 text-2xl font-semibold text-ink-950">This preview page does not exist</h1>
      <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-ink-500">
        The vendor portal preview includes dashboard, analytics, notification, storefront and catalogue views.
      </p>
      <Link
        href="/dashboard"
        className="mt-6 inline-flex rounded-2xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-900"
      >
        Go to dashboard preview
      </Link>
    </section>
  );
}
