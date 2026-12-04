import { Container } from "@/components/common/Container";
import { SectionHeading } from "@/components/common/SectionHeading";

const faqs = [
  {
    question: "Does registering make me an approved seller?",
    answer: "No. Registration creates a pending application. Business review, KYC and marketplace approval are separate steps, and selling access is not granted automatically."
  },
  {
    question: "When can I list products?",
    answer: "Product tools become available only after the backend records an approved vendor and your effective seller role is active."
  },
  {
    question: "Why is MFA required for seller accounts?",
    answer: "Owner and staff accounts can manage business and order information, so the marketplace requires multi-factor authentication before privileged access."
  },
  {
    question: "What happens if my application is rejected?",
    answer: "A rejection state explains that changes are needed. Follow the guidance shown in your application status before resubmitting any information."
  },
  {
    question: "Can staff access my seller account immediately?",
    answer: "No. Staff access is assigned within an approved vendor and remains subject to backend authorization and MFA policy."
  }
];

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 bg-white py-20 sm:py-24">
      <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHeading eyebrow="Questions" title="Seller FAQ" description="Clear answers about onboarding, approval and access." />
        <div className="divide-y divide-surface-200 rounded-[2rem] border border-ink-950/5 bg-surface-50 px-6 sm:px-8">
          {faqs.map((faq) => (
            <details key={faq.question} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink-900 marker:hidden">
                {faq.question}
                <span aria-hidden="true" className="text-brand-700 transition group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-3 pr-8 text-sm leading-6 text-ink-500">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Container>
    </section>
  );
}
