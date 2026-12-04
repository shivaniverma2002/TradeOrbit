import type { ReactNode } from "react";

export function OrderDetailPanel({
  id,
  title,
  description,
  children,
}: Readonly<{
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}>) {
  return (
    <section
      aria-labelledby={id}
      className="rounded-[1.75rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6"
    >
      <header className="mb-5">
        <h2 id={id} className="text-lg font-semibold text-ink-950">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-ink-500">{description}</p>
      </header>
      {children}
    </section>
  );
}
