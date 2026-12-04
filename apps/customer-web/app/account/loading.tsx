import Container from "@/components/common/Container";
import CustomerShell from "@/components/layout/CustomerShell";

export default function AccountLoading() {
  return (
    <CustomerShell>
      <Container>
        <div className="space-y-6 py-4" aria-busy="true" aria-label="Loading sample account area">
          <div className="space-y-3">
            <div className="h-4 w-28 animate-pulse rounded bg-surface-100" />
            <div className="h-9 w-64 animate-pulse rounded bg-surface-100" />
            <div className="h-4 w-full max-w-xl animate-pulse rounded bg-surface-100" />
          </div>
          <div className="grid gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
            <div className="h-72 animate-pulse rounded-[1.5rem] border border-ink-950/5 bg-white" />
            <div className="h-96 animate-pulse rounded-[1.5rem] border border-ink-950/5 bg-white" />
          </div>
        </div>
      </Container>
    </CustomerShell>
  );
}
