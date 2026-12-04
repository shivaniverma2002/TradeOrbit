import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";

const requirements = [
  "Legal business name and operating country",
  "Authorized representative contact details",
  "Tax identification information",
  "Government or business registration documents",
  "Bank reference for future settlement verification",
  "Multi-factor authentication on owner and staff accounts"
];

export function RequirementsSection() {
  return (
    <section id="requirements" className="scroll-mt-24 py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        <SectionHeading
          eyebrow="Before you begin"
          title="Have these ready"
          description="Preparing the right information makes review faster. Documents are only used for marketplace verification."
        />
        <div className="rounded-[2rem] border border-ink-950/5 bg-white p-7 shadow-panel sm:p-9">
          <ul className="grid gap-4 sm:grid-cols-2">
            {requirements.map((requirement) => (
              <li key={requirement} className="flex gap-3 rounded-2xl bg-surface-50 px-4 py-3 text-sm leading-6 text-ink-700">
                <svg viewBox="0 0 20 20" className="mt-1 size-4 shrink-0 text-brand-600" aria-hidden="true">
                  <path d="m4 10 4 4 8-8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                {requirement}
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">
            Approval rules and state transitions are controlled by the marketplace backend. This page explains preparation only.
          </p>
        </div>
      </Container>
    </section>
  );
}
