import { StatusPill } from "@/components/portal/StatusPill";
import { formatSampleStatus } from "@/lib/inventory-format";
import type { SampleStockStatus } from "@/lib/inventory-types";
import type { StatusTone } from "@/lib/vendor-types";

const tones: Record<SampleStockStatus, StatusTone> = {
  "In stock": "emerald",
  "Low stock": "amber",
  "Out of stock": "rose",
};

export function StockStatusPill({
  status,
}: Readonly<{ status: SampleStockStatus }>) {
  return (
    <StatusPill status={formatSampleStatus(status)} tone={tones[status]} />
  );
}
