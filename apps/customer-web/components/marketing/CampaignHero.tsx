import Container from "@/components/common/Container";
import type { CatalogCampaign } from "@/lib/catalog/types";

export type CampaignHeroProps = {
  campaign: CatalogCampaign;
  productCount: number;
};

export default function CampaignHero({ campaign, productCount }: CampaignHeroProps) {
  return (
    <section className="bg-ink-950 py-14 text-white sm:py-20">
      <Container>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-200">
          {campaign.eyebrow}
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">
          {campaign.title}
        </h1>
        <p className="mt-4 max-w-2xl leading-7 text-white/70">{campaign.description}</p>
        <p className="mt-6 text-sm font-medium text-white/60">
          {productCount} illustrative product{productCount === 1 ? "" : "s"} in this mock campaign.
        </p>
      </Container>
    </section>
  );
}
