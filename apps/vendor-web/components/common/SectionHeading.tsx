import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  description,
  children,
  centered = false
}: Readonly<{
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
  centered?: boolean;
}>) {
  return (
    <div className={centered ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
      <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-700">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-7 text-ink-500">{description}</p>}
      {children}
    </div>
  );
}
