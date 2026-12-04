import Link from "next/link";

export default function CartEmptyState() {
  return (
    <section className="rounded-[1.5rem] border border-dashed border-ink-950/10 bg-white p-8 text-center shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-widest text-brand-700">Sample cart</p>
      <h2 className="mt-2 text-xl font-semibold text-ink-950">No sample items saved yet</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-ink-500">
        Browse the demonstration catalog and add a mapped product option to preview a variant-aware
        cart.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link
          href="/search"
          className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Explore sample products
        </Link>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Return home
        </Link>
      </div>
    </section>
  );
}
