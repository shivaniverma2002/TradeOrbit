import Container from "@/components/common/Container";
import CustomerShell from "@/components/layout/CustomerShell";

export default function ReturnsLoading() {
  return (
    <CustomerShell>
      <Container>
        <div className="space-y-6 py-4" aria-busy="true" aria-label="Loading sample returns">
          <div className="space-y-3">
            <div className="h-4 w-28 animate-pulse rounded bg-surface-100" />
            <div className="h-9 w-56 animate-pulse rounded bg-surface-100" />
            <div className="h-4 w-full max-w-xl animate-pulse rounded bg-surface-100" />
          </div>
          <div className="grid gap-4">
            {[0, 1, 2].map((item) => (
              <div
                key={item}
                className="h-32 animate-pulse rounded-[1.5rem] border border-ink-950/5 bg-white"
              />
            ))}
          </div>
        </div>
      </Container>
    </CustomerShell>
  );
}
