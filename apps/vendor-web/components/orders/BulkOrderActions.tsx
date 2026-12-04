"use client";

import { useRef, useState } from "react";
import { FormNotice } from "@/components/common/FormNotice";
import { SubmitButton } from "@/components/common/SubmitButton";
import { useOrdersStore } from "@/lib/orders-store";
import type { SampleOrder } from "@/lib/orders-types";
import { hasOrdersErrors } from "@/lib/orders-validation";

export interface BulkRunResult {
  accepted: number;
  skipped: number;
  errors: number;
  failedReferences: string[];
}

export function BulkOrderActions({
  orders,
  onCompleted,
}: Readonly<{
  orders: SampleOrder[];
  onCompleted: (result: BulkRunResult) => void;
}>) {
  const { decideOrder } = useOrdersStore();
  const [isBusy, setIsBusy] = useState(false);
  const [result, setResult] = useState<BulkRunResult | null>(null);
  const busyRef = useRef(false);

  const eligibleCount = orders.filter(
    (order) => order.sampleStatus === "Awaiting decision",
  ).length;
  const skippedCount = orders.length - eligibleCount;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (busyRef.current || orders.length === 0) {
      return;
    }

    busyRef.current = true;
    setIsBusy(true);
    setResult(null);

    try {
      let accepted = 0;
      let skipped = 0;
      let errors = 0;
      const failedReferences: string[] = [];

      for (const order of orders) {
        if (order.sampleStatus !== "Awaiting decision") {
          skipped += 1;
          continue;
        }

        const actionResult = decideOrder({
          orderId: order.id,
          values: { decision: "Accept", reason: "" },
        });

        if (actionResult.ok && !hasOrdersErrors(actionResult.errors)) {
          accepted += 1;
        } else {
          errors += 1;
          failedReferences.push(order.orderNumber);
        }
      }

      const runResult: BulkRunResult = {
        accepted,
        skipped,
        errors,
        failedReferences,
      };

      setResult(runResult);

      if (accepted > 0) {
        onCompleted(runResult);
      }
    } finally {
      busyRef.current = false;
      setIsBusy(false);
    }
  }

  return (
    <section
      aria-labelledby="bulk-order-actions-title"
      className="min-w-0 rounded-[1.5rem] border border-brand-200 bg-brand-50/60 p-5 shadow-sm"
    >
      <h2
        id="bulk-order-actions-title"
        className="text-lg font-semibold text-ink-950"
      >
        Bulk sample order actions
      </h2>
      <p className="mt-1 text-sm leading-6 text-ink-600">
        {orders.length} selected · {eligibleCount} eligible for sample accept ·{" "}
        {skippedCount} skipped. Only selected visible sample orders are
        processed.
      </p>

      {result ? (
        <div className="mt-4">
          <FormNotice
            tone={result.errors > 0 ? "error" : "success"}
            title={
              result.errors > 0
                ? "Bulk preview completed with errors"
                : "Bulk preview complete"
            }
          >
            <p>
              {result.accepted} accepted · {result.skipped} skipped ·{" "}
              {result.errors} failed.
            </p>
            {result.failedReferences.length > 0 ? (
              <p className="mt-1">
                Failed references: {result.failedReferences.join(", ")}.
              </p>
            ) : null}
          </FormNotice>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="mt-4" noValidate>
        <SubmitButton
          label="Accept selected eligible sample orders"
          busyLabel="Processing sample accept"
          isBusy={isBusy}
          className="sm:w-auto"
        />
      </form>
      <p className="mt-3 text-xs leading-5 text-ink-500">
        Local preview only. Every accepted order is processed through the
        existing sample decision reducer; no authoritative transition, deadline
        or backend action is applied.
      </p>
    </section>
  );
}
