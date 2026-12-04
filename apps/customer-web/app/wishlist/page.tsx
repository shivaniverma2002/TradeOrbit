import type { Metadata } from "next";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";
import WishlistPageClient from "@/components/wishlist/WishlistPageClient";

export const metadata: Metadata = {
  title: "Sample Wishlist | TradeOrbit Demo Storefront",
  description: "Review demo products saved to the isolated TradeOrbit customer wishlist."
};

export default function WishlistPage() {
  return (
    <CustomerShell>
      <Container>
        <SectionHeading
          as="h1"
          eyebrow="Demo account"
          title="Sample wishlist"
          description="Saved demo products stay in this browser only. No account, order, or payment data is stored."
          badge="Local saved items"
        />
        <div className="mt-8">
          <WishlistPageClient />
        </div>
      </Container>
    </CustomerShell>
  );
}
