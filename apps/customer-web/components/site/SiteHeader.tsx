import BrandMark from "@/components/auth/BrandMark";
import Container from "@/components/common/Container";
import type { SiteNavigationItem } from "@/lib/site-navigation";
import CartLink from "./CartLink";
import MainNavigation from "./MainNavigation";
import MobileNavigation from "./MobileNavigation";
import SearchBar from "./SearchBar";
import WishlistLink from "./WishlistLink";

export type SiteHeaderProps = {
  items?: SiteNavigationItem[];
  searchDisabled?: boolean;
};

export default function SiteHeader({ items, searchDisabled = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-950/5 bg-white/85 backdrop-blur-xl">
      <Container className="flex flex-wrap items-center gap-4 py-4 lg:py-5 xl:flex-nowrap">
        <BrandMark compact />
        <SearchBar disabled={searchDisabled} />
        <WishlistLink />
        <CartLink />
        <MainNavigation items={items} />
        <MobileNavigation items={items} />
      </Container>
    </header>
  );
}
