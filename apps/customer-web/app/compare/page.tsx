import type { Metadata } from "next";
import Breadcrumbs from "@/components/catalog/Breadcrumbs";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CompareTable from "@/components/compare/CompareTable";
import CustomerShell from "@/components/layout/CustomerShell";
import { defaultQuery } from "@/lib/catalog/query";
import { catalogSource } from "@/lib/catalog/source";

export const metadata: Metadata = {
  title: "Compare Sample Products | TradeOrbit",
  description: "Compare selected TradeOrbit demonstration products using in-memory session data.",
  robots: { index: false, follow: false }
};

export default function ComparePage() {
  const products = catalogSource.searchProducts("", {
    ...defaultQuery(),
    pageSize: 100
  }).items;

  return (
    <CustomerShell>
      <Container>
        <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Compare" }]} />
        <section className="py-12">
          <SectionHeading
            as="h1"
            eyebrow="Demo comparison"
            title="Compare sample products"
            description="Selected products are stored only in memory. Prices, specifications and policies are illustrative mock data."
            badge="Session only"
          />
          <div className="mt-10">
            <CompareTable products={products} />
          </div>
        </section>
      </Container>
    </CustomerShell>
  );
}
