import Link from "next/link";
import Container from "@/components/common/Container";

const footerGroups = [
  {
    title: "Explore",
    items: [
      { label: "Home", href: "/" },
      { label: "Categories", href: "/categories/electronics" },
      { label: "Search", href: "/search" },
      { label: "Compare", href: "/compare" }
    ]
  },
  {
    title: "Demo pages",
    items: [
      { label: "Brands", href: "/brands/northstar-audio" },
      { label: "Campaigns", href: "/campaigns/weekend-tech" },
      { label: "Vendors", href: "/vendors/vendor-orbit-digital" }
    ]
  },
  {
    title: "Account demo",
    items: [
      { label: "Dashboard", href: "/account" },
      { label: "Profile", href: "/account/profile" },
      { label: "Addresses", href: "/account/addresses" },
      { label: "Wishlist", href: "/wishlist" },
      { label: "Cart", href: "/cart" }
    ]
  }
];

export default function SiteFooter() {
  return (
    <footer className="border-t border-ink-950/5 bg-white">
      <Container className="grid gap-10 py-12 md:grid-cols-2 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div>
          <p className="text-lg font-semibold tracking-tight text-ink-950">
            Trade<span className="text-brand-600">Orbit</span>
          </p>
          <p className="mt-3 max-w-sm text-sm leading-6 text-ink-500">
            A demonstration marketplace interface showing how customers could discover products and
            sellers. No live inventory, prices, cart, or checkout are connected.
          </p>
        </div>
        {footerGroups.map((group) => (
          <div key={group.title}>
            <h2 className="text-sm font-semibold text-ink-950">{group.title}</h2>
            <ul className="mt-4 space-y-3 text-sm text-ink-500">
              {group.items.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="rounded outline-none transition hover:text-brand-600 focus-visible:ring-4 focus-visible:ring-brand-100"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </Container>
      <div className="border-t border-ink-950/5">
        <Container className="py-6 text-center text-xs text-ink-500">
          Demonstration UI only. Legal and support pages are planned and not yet implemented.
        </Container>
      </div>
    </footer>
  );
}
