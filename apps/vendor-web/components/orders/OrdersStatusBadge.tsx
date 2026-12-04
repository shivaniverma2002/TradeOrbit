import { StatusPill } from "@/components/portal/StatusPill";
import { sampleOrderStatusTone, sampleStatusLabel } from "@/lib/orders-preview";
import type { SampleOrderStatus } from "@/lib/orders-types";

export function OrdersStatusBadge({
  status,
}: Readonly<{ status: SampleOrderStatus }>) {
  return (
    <StatusPill
      status={sampleStatusLabel(status)}
      tone={sampleOrderStatusTone(status)}
    />
  );
}
