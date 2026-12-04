import Container from "@/components/common/Container";

export default function SearchLoading() {
  return (
    <main aria-busy="true" className="py-12">
      <Container>
        <div className="h-5 w-32 animate-pulse rounded bg-surface-200" />
        <div className="mt-6 h-10 w-80 max-w-full animate-pulse rounded-2xl bg-surface-200" />
        <div className="mt-10 grid gap-8 lg:grid-cols-[16rem_1fr]">
          <div className="h-96 rounded-[1.5rem] bg-surface-200" />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-80 rounded-[1.75rem] bg-surface-200" />
            ))}
          </div>
        </div>
        <span className="sr-only">Loading sample search results</span>
      </Container>
    </main>
  );
}
