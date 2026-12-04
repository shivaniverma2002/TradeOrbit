import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Breadcrumbs from "@/components/catalog/Breadcrumbs";
import ProductGrid from "@/components/catalog/ProductGrid";
import Container from "@/components/common/Container";
import InlineFeedback from "@/components/common/InlineFeedback";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import CampaignHero from "@/components/marketing/CampaignHero";
import { catalogSource } from "@/lib/catalog/source";

type CampaignPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: CampaignPageProps): Promise<Metadata> {
  const { slug } = await params;
  const campaign = catalogSource.getCampaign(slug);

  return {
    title: campaign
      ? `${campaign.title} — Sample Campaign | TradeOrbit`
      : "Sample Campaign Not Found | TradeOrbit",
    description: campaign
      ? `Demonstration campaign landing page for ${campaign.title}. All terms and products are mock content.`
      : "The requested sample campaign is not available in the demonstration catalog.",
    robots: { index: false, follow: false }
  };
}

export default async function CampaignPage({ params }: CampaignPageProps) {
  const { slug } = await params;
  const campaign = catalogSource.getCampaign(slug);

  if (!campaign) {
    notFound();
  }

  const products = catalogSource.listCampaignProducts(slug);
  const otherCampaigns = catalogSource.listCampaigns().filter((item) => item.slug !== slug);

  return (
    <CustomerShell>
      <CampaignHero campaign={campaign} productCount={products.length} />
      <Container>
        <Breadcrumbs
          items={[{ label: "Home", href: "/" }, { label: campaign.title }]}
        />
        <section className="py-12">
          <SectionHeading
            eyebrow={campaign.eyebrow}
            title="Sample campaign collection"
            description="Product groupings and savings labels are illustrative merchandising content only."
            badge="Demo data"
          />
          <div className="mt-8">
            {products.length > 0 ? (
              <ProductGrid products={products} loading={false} />
            ) : (
              <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-8 text-center shadow-sm">
                <p className="text-sm leading-6 text-ink-500">This mock campaign has no products.</p>
                <Link
                  href="/search"
                  className="mt-5 inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                  Search sample catalog
                </Link>
              </div>
            )}
          </div>
        </section>

        <section className="grid gap-6 pb-16 lg:grid-cols-[1fr_1fr]">
          <div className="rounded-[1.5rem] border border-ink-950/5 bg-surface-50 p-6">
            <h2 className="text-lg font-semibold text-ink-950">Illustrative campaign terms</h2>
            <div className="mt-4">
              <InlineFeedback>{campaign.terms}</InlineFeedback>
            </div>
          </div>
          <div className="rounded-[1.5rem] border border-ink-950/5 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-ink-950">Other sample campaigns</h2>
            <ul className="mt-4 grid gap-2">
              {otherCampaigns.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/campaigns/${item.slug}`}
                    className="block rounded-xl border border-ink-950/5 px-4 py-3 text-sm font-semibold text-ink-700 outline-none transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </Container>
    </CustomerShell>
  );
}
