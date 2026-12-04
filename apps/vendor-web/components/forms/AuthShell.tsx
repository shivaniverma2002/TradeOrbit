import type { ReactNode } from "react";
import { BrandMark } from "@/components/common/BrandMark";

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  panelTitle,
  panelDescription,
  footer
}: Readonly<{
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
  panelTitle: string;
  panelDescription: string;
  footer?: ReactNode;
}>) {
  return (
    <main className="min-h-dvh bg-surface-50">
      <div className="mx-auto grid min-h-dvh w-full max-w-7xl lg:grid-cols-[0.85fr_1.15fr]">
        <section className="flex flex-col px-5 py-8 sm:px-10 lg:px-12">
          <BrandMark />
          <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-700">{eyebrow}</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">{title}</h1>
            <p className="mt-4 text-sm leading-6 text-ink-500">{description}</p>
            <div className="mt-8 rounded-3xl border border-ink-950/5 bg-white p-6 shadow-panel sm:p-8">{children}</div>
            {footer && <div className="mt-6 text-sm text-ink-500">{footer}</div>}
          </div>
          <p className="text-xs text-ink-500">TradeOrbit Seller — frontend interface only.</p>
        </section>
        <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col lg:justify-end">
          <div aria-hidden="true" className="absolute -right-24 top-10 size-[30rem] rounded-full bg-brand-500/20 blur-3xl" />
          <div aria-hidden="true" className="absolute -bottom-32 -left-16 size-[26rem] rounded-full bg-accent-500/10 blur-3xl" />
          <div className="relative max-w-lg">
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-brand-200">Seller workspace</p>
            <h2 className="mt-5 text-4xl font-semibold leading-tight tracking-tight">{panelTitle}</h2>
            <p className="mt-5 text-base leading-7 text-white/70">{panelDescription}</p>
            <div className="mt-10 rounded-3xl border border-white/10 bg-white/5 p-6 backdrop-blur">
              <p className="text-sm font-semibold text-white">Separation of duties</p>
              <p className="mt-2 text-sm leading-6 text-white/65">
                Account creation, business verification and marketplace approval are distinct. Vendor access follows backend approval only.
              </p>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}
