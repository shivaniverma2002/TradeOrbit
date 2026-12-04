"use client";

import { type FormEvent, useId, useState } from "react";
import Link from "next/link";
import InlineFeedback from "@/components/common/InlineFeedback";
import SampleStatusBadge from "@/components/account/SampleStatusBadge";
import { getSampleReturnsForOrder, type SampleOrder } from "@/lib/customer-orders";
import {
  getReturnRequestsForOrder,
  submitReturnRequest,
  useCustomerState,
  type SubmittedReturnInput
} from "@/lib/customer-state";

type ReturnFormErrors = Partial<Record<"productSlug" | "reason" | "comments", string>>;
type Feedback = { message: string; tone: "success" | "error" };

const EMPTY_FORM: SubmittedReturnInput = {
  orderId: "",
  productSlug: "",
  reason: "",
  comments: "",
  evidenceName: ""
};

export default function ReturnRequestForm({ order }: { order: SampleOrder }) {
  const fieldId = useId();
  const customerState = useCustomerState();
  const [form, setForm] = useState<SubmittedReturnInput>({ ...EMPTY_FORM, orderId: order.id });
  const [errors, setErrors] = useState<ReturnFormErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);
  const [fileKey, setFileKey] = useState(0);

  const localReturns = customerState.returnRequests.filter((record) => record.orderId === order.id);
  const staticReturns = getSampleReturnsForOrder(order.id);
  const existingSlugs = new Set(
    [...localReturns, ...staticReturns].map((record) => record.productSlug)
  );
  const availableItems = order.items.filter((item) => !existingSlugs.has(item.productSlug));

  function updateField<K extends keyof SubmittedReturnInput>(
    key: K,
    value: SubmittedReturnInput[K]
  ) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function saveReturn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: ReturnFormErrors = {};

    if (!form.productSlug) {
      nextErrors.productSlug = "Choose a sample order item.";
    }
    if (!form.reason.trim()) {
      nextErrors.reason = "Enter a reason for this sample return.";
    }
    if (!form.comments.trim()) {
      nextErrors.comments = "Enter comments for this sample return.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback({ message: "Please complete the required sample return fields.", tone: "error" });
      return;
    }

    const message = submitReturnRequest(form);
    const success = message.startsWith("Sample return request recorded");

    if (success) {
      const [latest] = getReturnRequestsForOrder(order.id);
      setCreatedId(latest?.id ?? null);
      setForm({ ...EMPTY_FORM, orderId: order.id });
      setFileKey((current) => current + 1);
    }

    setErrors({});
    setFeedback({ message, tone: success ? "success" : "error" });
  }

  return (
    <div className="space-y-6">
      <InlineFeedback>
        Return eligibility, approval, inspection, pickup, and refund rules are not evaluated here.
        This form records reason, comments, and an evidence file name for this visit only.
      </InlineFeedback>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/account/orders/${order.id}`}
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Back to order
        </Link>
        <Link
          href="/account/returns"
          className="inline-flex min-h-11 items-center rounded-2xl border border-ink-950/10 px-5 text-sm font-semibold text-ink-700 outline-none transition hover:bg-surface-100 focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          Sample returns
        </Link>
      </div>

      <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-ink-500">
              Order {order.orderNumber}
            </p>
            <h2 className="mt-2 text-xl font-semibold text-ink-950">Request a sample return</h2>
          </div>
          <SampleStatusBadge label={order.statusLabel} />
        </div>

        {feedback ? (
          <div className="mt-5">
            <InlineFeedback tone={feedback.tone}>{feedback.message}</InlineFeedback>
          </div>
        ) : null}

        {createdId ? (
          <div className="mt-4">
            <Link
              href={`/account/returns/${createdId}`}
              className="inline-flex min-h-11 items-center rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              View recorded return
            </Link>
          </div>
        ) : null}

        {availableItems.length === 0 ? (
          <p className="mt-5 rounded-2xl border border-ink-950/5 bg-surface-50 p-4 text-sm leading-6 text-ink-600">
            Every item in this sample order already has a return record shown in this demo.
          </p>
        ) : (
          <form className="mt-6 grid gap-5" onSubmit={saveReturn} noValidate>
            <div className="grid gap-2">
              <label htmlFor={`${fieldId}-item`} className="text-sm font-semibold text-ink-800">
                Sample order item
              </label>
              <select
                id={`${fieldId}-item`}
                value={form.productSlug}
                onChange={(event) => updateField("productSlug", event.target.value)}
                aria-invalid={Boolean(errors.productSlug)}
                aria-describedby={errors.productSlug ? `${fieldId}-item-error` : undefined}
                className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                <option value="">Choose an item</option>
                {availableItems.map((item) => (
                  <option key={item.productSlug} value={item.productSlug}>
                    {item.title} · Quantity {item.quantity}
                  </option>
                ))}
              </select>
              {errors.productSlug ? (
                <p id={`${fieldId}-item-error`} className="text-xs font-medium text-red-700">
                  {errors.productSlug}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${fieldId}-reason`} className="text-sm font-semibold text-ink-800">
                Reason
              </label>
              <input
                id={`${fieldId}-reason`}
                value={form.reason}
                onChange={(event) => updateField("reason", event.target.value)}
                aria-invalid={Boolean(errors.reason)}
                aria-describedby={errors.reason ? `${fieldId}-reason-error` : undefined}
                className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
              />
              {errors.reason ? (
                <p id={`${fieldId}-reason-error`} className="text-xs font-medium text-red-700">
                  {errors.reason}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${fieldId}-comments`} className="text-sm font-semibold text-ink-800">
                Comments
              </label>
              <textarea
                id={`${fieldId}-comments`}
                value={form.comments}
                onChange={(event) => updateField("comments", event.target.value)}
                aria-invalid={Boolean(errors.comments)}
                aria-describedby={errors.comments ? `${fieldId}-comments-error` : undefined}
                rows={4}
                className="rounded-2xl border border-ink-950/10 bg-white px-4 py-3 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
              />
              {errors.comments ? (
                <p id={`${fieldId}-comments-error`} className="text-xs font-medium text-red-700">
                  {errors.comments}
                </p>
              ) : null}
            </div>

            <div className="grid gap-2">
              <label htmlFor={`${fieldId}-evidence`} className="text-sm font-semibold text-ink-800">
                Evidence file name (optional)
              </label>
              <input
                key={fileKey}
                id={`${fieldId}-evidence`}
                type="file"
                onChange={(event) => updateField("evidenceName", event.target.files?.[0]?.name ?? "")}
                className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 py-2 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
              />
              <p className="text-xs leading-5 text-ink-500">
                File contents are not uploaded, read, or stored. Only the name is shown in this
                sample return.
              </p>
            </div>

            <button
              type="submit"
              className="min-h-11 justify-self-start rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100"
            >
              Record sample return
            </button>
          </form>
        )}
      </section>

      {(localReturns.length > 0 || staticReturns.length > 0) && (
        <section className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-ink-950">Returns already shown</h2>
          <div className="mt-4 space-y-3">
            {[...localReturns, ...staticReturns].map((record) => (
              <Link
                key={record.id}
                href={`/account/returns/${record.id}`}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-ink-950/5 bg-surface-50 p-4 outline-none transition hover:border-brand-200 focus-visible:ring-4 focus-visible:ring-brand-100"
              >
                <div>
                  <p className="text-sm font-semibold text-ink-950">{record.returnNumber}</p>
                  <p className="mt-1 text-sm text-ink-500">{record.itemTitle}</p>
                </div>
                <SampleStatusBadge label={record.statusLabel} />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
