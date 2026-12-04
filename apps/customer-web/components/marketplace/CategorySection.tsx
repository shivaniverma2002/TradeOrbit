import SectionHeading from "@/components/common/SectionHeading";
import Container from "@/components/common/Container";
import type { CatalogCategory } from "@/lib/catalog/types";
import CategoryCard from "./CategoryCard";

export type CategorySectionProps = {
  categories: CatalogCategory[];
  notice?: string;
};

export default function CategorySection({
  categories,
  notice = "Demonstration catalog only: sample products, sample prices and no live inventory."
}: CategorySectionProps) {
  return (
    <section id="categories" className="py-12 lg:py-16">
      <Container>
        <SectionHeading
          eyebrow="Explore"
          title="Shop by category"
          description={notice}
          badge="Demo data"
        />
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      </Container>
    </section>
  );
}
