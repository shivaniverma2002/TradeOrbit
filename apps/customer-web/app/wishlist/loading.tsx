import Container from "@/components/common/Container";
import CustomerShell from "@/components/layout/CustomerShell";

export default function WishlistLoading() {
  return (
    <CustomerShell>
      <Container>
        <div className="space-y-6 py-4" aria-busy="true" aria-label="Loading sample wishlist page">
          <div className="space-y-3">
            <div className="h-4 w-28 animate-pulse rounded bg-surface-100" />
            <div className="h-9 w-56 animate-pulse rounded bg-surface-100" />
            <div className="h-4 w-full max-w-xl animate-pulse rounded bg-surface-100" />
          </div>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-96 animate-pulse rounded-[1.75rem] border border-ink-950/5 bg-white"
              />
            ))}
          </div>
        </div>
      </Container>
    </CustomerShell>
  );
}
