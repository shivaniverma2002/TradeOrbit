import type { ReactNode } from "react";

export function PortalPageHeader({
  title,
  description,
  eyebrow = "Vendor workspace preview",
  actions
}: Readonly<{ title: string; description: string; eyebrow?: string; actions?: ReactNode }>) {
  return (
    <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-700">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-ink-500">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
    </header>
  );
}
