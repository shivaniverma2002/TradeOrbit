import Link from "next/link";

export function BrandMark({ compact = false, inverse = false }: Readonly<{ compact?: boolean; inverse?: boolean }>) {
  return (
    <Link
      href="/"
      aria-label="TradeOrbit Seller home"
      className={`inline-flex items-center gap-3 rounded-xl font-semibold tracking-tight focus-visible:ring-4 focus-visible:ring-brand-200 ${
        inverse ? "text-white" : "text-ink-950"
      }`}
    >
      <span
        className={`grid size-10 place-items-center rounded-xl border ${
          inverse ? "border-white/20 bg-white/10" : "border-brand-200 bg-brand-50"
        }`}
      >
        <svg viewBox="0 0 32 32" className="size-6" aria-hidden="true">
          <path d="M5 21.5 16 5l11 16.5-11 5.5-11-5.5Z" fill="currentColor" opacity="0.18" />
          <path d="M9.5 20.5 16 10l6.5 10.5L16 23l-6.5-2.5Z" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="16" cy="18" r="2.5" fill="currentColor" />
        </svg>
      </span>
      {!compact && (
        <span className="text-lg">
          TradeOrbit <span className={inverse ? "text-brand-200" : "text-brand-700"}>Seller</span>
        </span>
      )}
    </Link>
  );
}
