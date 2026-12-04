import type { CatalogProductDetail } from "@/lib/catalog/types";

export type DeliveryReturnPanelProps = {
  detail: CatalogProductDetail;
};

export default function DeliveryReturnPanel({ detail }: DeliveryReturnPanelProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <section className="rounded-[1.5rem] border border-ink-950/5 bg-surface-50 p-5">
        <h3 className="text-sm font-semibold text-ink-950">Sample delivery estimate</h3>
        <p className="mt-2 text-sm leading-6 text-ink-500">{detail.deliveryEstimate}</p>
      </section>
      <section className="rounded-[1.5rem] border border-ink-950/5 bg-surface-50 p-5">
        <h3 className="text-sm font-semibold text-ink-950">Illustrative return policy</h3>
        <p className="mt-2 text-sm leading-6 text-ink-500">{detail.returnPolicy}</p>
        <p className="mt-2 text-xs leading-5 text-ink-500">
          This is demonstration content and is not a customer policy.
        </p>
      </section>
    </div>
  );
}
