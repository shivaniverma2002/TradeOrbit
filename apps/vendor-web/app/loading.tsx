import { Container } from "@/components/common/Container";
import { LoadingState } from "@/components/common/LoadingState";

export default function PublicLoading() {
  return (
    <div className="min-h-dvh bg-surface-50 py-12">
      <Container>
        <LoadingState label="Loading sample seller preview content." />
      </Container>
    </div>
  );
}
