import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";

const benefits = [
  {
    title: "A focused seller workspace",
    description: "Keep onboarding, verification and future catalogue work in one clear environment built around seller tasks.",
    icon: "M4 5h16v14H4zM8 9h8M8 13h5"
  },
  {
    title: "Verification with clear status",
    description: "Understand what has been submitted, what is under review and what needs attention next.",
    icon: "M12 3 5 6v5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-3Z"
  },
  {
    title: "Room to grow",
    description: "Prepare your business profile and product information now, then expand into orders and performance tools after approval.",
    icon: "M4 18 10 12l4 4 6-8M15 8h5v5"
  },
  {
    title: "Security by default",
    description: "Privileged seller roles require multi-factor authentication and access is derived from backend authorization.",
    icon: "M7 10V8a5 5 0 0 1 10 0v2M6 10h12v10H6z"
  }
];

export function BenefitsSection() {
  return (
    <section id="benefits" className="scroll-mt-24 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Why sell with us"
          title="Built for sellers who value clarity and control"
          description="TradeOrbit separates account creation, business verification and marketplace approval so every step has a clear purpose."
        />
        <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => (
            <li key={benefit.title} className="rounded-3xl border border-ink-950/5 bg-white p-6 shadow-sm transition hover:-translate-y-1 motion-reduce:hover:translate-y-0">
              <span className="grid size-11 place-items-center rounded-2xl bg-brand-50 text-brand-700">
                <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                  <path d={benefit.icon} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <h3 className="mt-5 text-base font-semibold text-ink-950">{benefit.title}</h3>
              <p className="mt-2 text-sm leading-6 text-ink-500">{benefit.description}</p>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
