import Link from "next/link";
import Container from "@/components/common/Container";
import type { CatalogCategory } from "@/lib/catalog/types";

export type CategoryHeroProps = {
  category: CatalogCategory;
  categories: CatalogCategory[];
};

export default function CategoryHero({ category, categories }: CategoryHeroProps) {
  const otherCategories = categories.filter((item) => item.slug !== category.slug).slice(0, 4);

  return (
    <section id="categories" className="pb-6">
      <Container>
        <div className="rounded-[2rem] border border-ink-950/5 bg-white p-6 shadow-sm sm:p-8 lg:min-h-44 lg:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-600">
                Sample category
              </p>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink-950 sm:text-4xl lg:text-5xl">
                {category.name}
              </h1>
              <p className="mt-3 max-w-2xl text-sm leading-6 text-ink-500 sm:text-base">
                {category.description}
              </p>
            </div>
            <span className="rounded-full bg-surface-100 px-3 py-1 text-xs font-semibold text-ink-700">
              Mock catalog data
            </span>
          </div>

          {otherCategories.length > 0 ? (
            <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-ink-950/5 pt-5">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-ink-500">
                Browse other sample categories
              </span>
              {otherCategories.map((item) => (
                <Link
                  key={item.slug}
                  href={`/categories/${item.slug}`}
                  className="min-h-11 rounded-2xl border border-ink-950/10 px-4 py-2 text-sm font-semibold text-ink-700 outline-none transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
