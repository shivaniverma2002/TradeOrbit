import Link from "next/link";
import Container from "@/components/common/Container";
import { catalogSource } from "@/lib/catalog/source";

export function SkeletonCard() {
  return (
    <div
      aria-hidden="true"
      className="h-full animate-pulse overflow-hidden rounded-[1.75rem] border border-ink-950/5 bg-white p-5 shadow-sm"
    >
      <div className="aspect-[5/4] rounded-2xl bg-surface-100" />
      <div className="mt-5 h-3 w-24 rounded bg-surface-200" />
      <div className="mt-3 h-5 w-3/4 rounded bg-surface-200" />
      <div className="mt-4 h-4 w-1/2 rounded bg-surface-100" />
      <div className="mt-6 h-6 w-2/3 rounded bg-surface-100" />
      <div className="mt-5 h-11 rounded-2xl bg-surface-100" />
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <Container className="py-6">
      <div aria-live="polite" className="sr-only">
        Loading sample catalog results.
      </div>
      <div className="rounded-[2rem] border border-ink-950/5 bg-white p-8">
        <div className="h-3 w-28 animate-pulse rounded bg-surface-100" />
        <div className="mt-4 h-10 w-2/3 max-w-md animate-pulse rounded bg-surface-100" />
        <div className="mt-4 h-4 w-full max-w-xl animate-pulse rounded bg-surface-100" />
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <SkeletonCard key={index} />
        ))}
      </div>
    </Container>
  );
}

type MessageStateProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function MessageState({ title, description, actionLabel, onAction }: MessageStateProps) {
  return (
    <div className="rounded-[2rem] border border-ink-950/5 bg-white px-6 py-12 text-center shadow-sm">
      <h2 className="text-xl font-semibold text-ink-950">{title}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-ink-500">{description}</p>
      {actionLabel && onAction ? (
        <button
          type="button"
          onClick={onAction}
          className="mt-6 min-h-11 rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          {actionLabel}
        </button>
      ) : null}
    </div>
  );
}

export function InvalidCategoryState() {
  return (
    <MessageState
      title="This sample category was not found"
      description="The requested category is not part of the isolated mock catalog. Choose another sample category below."
    />
  );
}

export function CategoryNavigationLinks() {
  return (
    <div className="mt-6 flex flex-wrap justify-center gap-2">
      {catalogSource.listCategories().map((category) => (
        <Link
          key={category.slug}
          href={`/categories/${category.slug}`}
          className="min-h-11 rounded-2xl border border-ink-950/10 px-4 py-2 text-sm font-semibold text-ink-700 outline-none transition hover:border-brand-200 hover:bg-brand-50 hover:text-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          {category.name}
        </Link>
      ))}
    </div>
  );
}
