import type { Metadata } from "next";
import CartPageClient from "@/components/cart/CartPageClient";
import Container from "@/components/common/Container";
import SectionHeading from "@/components/common/SectionHeading";
import CustomerShell from "@/components/layout/CustomerShell";

export const metadata: Metadata = {
  title: "Sample Cart | TradeOrbit Demo Storefront",
  description: "Review variant-aware sample cart items in the isolated TradeOrbit demo storefront."
};

export default function CartPage() {
  return (
    <CustomerShell>
      <Container>
        <SectionHeading
          as="h1"
          eyebrow="Demo basket"
          title="Sample cart"
          description="Review saved sample items, change quantities, remove options, and see a display-only subtotal."
          badge="Local demo"
        />
        <div className="mt-8">
          <CartPageClient />
        </div>
      </Container>
    </CustomerShell>
  );
}
