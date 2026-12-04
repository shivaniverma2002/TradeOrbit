"use client";

import { type FormEvent, useId, useState } from "react";
import InlineFeedback from "@/components/common/InlineFeedback";
import { submitProductReview } from "@/lib/customer-state";

type ReviewFormState = {
  rating: number;
  title: string;
  body: string;
};

type ReviewFormErrors = Partial<Record<"rating" | "title" | "body", string>>;
type Feedback = { message: string; tone: "success" | "error" };

const EMPTY_REVIEW: ReviewFormState = { rating: 0, title: "", body: "" };

export default function ProductReviewForm({
  productSlug,
  productName
}: {
  productSlug: string;
  productName: string;
}) {
  const fieldId = useId();
  const [form, setForm] = useState<ReviewFormState>(EMPTY_REVIEW);
  const [errors, setErrors] = useState<ReviewFormErrors>({});
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  function updateField<K extends keyof ReviewFormState>(key: K, value: ReviewFormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function saveReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors: ReviewFormErrors = {};

    if (!Number.isFinite(form.rating) || form.rating < 1 || form.rating > 5) {
      nextErrors.rating = "Choose a sample rating from 1 to 5.";
    }
    if (!form.title.trim()) {
      nextErrors.title = "Enter a short review title.";
    }
    if (!form.body.trim()) {
      nextErrors.body = "Enter review text.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFeedback({ message: "Please complete the required sample review fields.", tone: "error" });
      return;
    }

    const message = submitProductReview({ ...form, productSlug, productName });
    const success = message.startsWith("Sample review for");

    if (success) {
      setForm(EMPTY_REVIEW);
    }

    setErrors({});
    setFeedback({ message, tone: success ? "success" : "error" });
  }

  return (
    <form
      className="mt-8 grid gap-3 rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:grid-cols-2 sm:p-6"
      onSubmit={saveReview}
      noValidate
    >
      <h3 className="text-base font-semibold text-ink-950 sm:col-span-2">
        Add a sample review for {productName}
      </h3>
      <p className="text-sm leading-6 text-ink-500 sm:col-span-2">
        Ratings and reviews are kept for this visit only. No verified-purchase claim is made and no
        moderation, media upload, or review API is connected.
      </p>

      {feedback ? (
        <div className="sm:col-span-2">
          <InlineFeedback tone={feedback.tone}>{feedback.message}</InlineFeedback>
        </div>
      ) : null}

      <div className="grid gap-2">
        <label htmlFor={`${fieldId}-rating`} className="text-sm font-semibold text-ink-800">
          Sample rating
        </label>
        <select
          id={`${fieldId}-rating`}
          value={form.rating || ""}
          onChange={(event) => updateField("rating", Number(event.target.value))}
          aria-invalid={Boolean(errors.rating)}
          aria-describedby={errors.rating ? `${fieldId}-rating-error` : undefined}
          className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        >
          <option value="">Choose a rating</option>
          {[1, 2, 3, 4, 5].map((rating) => (
            <option key={rating} value={rating}>
              {rating} of 5
            </option>
          ))}
        </select>
        {errors.rating ? (
          <p id={`${fieldId}-rating-error`} className="text-xs font-medium text-red-700">
            {errors.rating}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <label htmlFor={`${fieldId}-title`} className="text-sm font-semibold text-ink-800">
          Review title
        </label>
        <input
          id={`${fieldId}-title`}
          value={form.title}
          onChange={(event) => updateField("title", event.target.value)}
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? `${fieldId}-title-error` : undefined}
          className="min-h-11 rounded-2xl border border-ink-950/10 bg-white px-4 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        />
        {errors.title ? (
          <p id={`${fieldId}-title-error`} className="text-xs font-medium text-red-700">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2 sm:col-span-2">
        <label htmlFor={`${fieldId}-body`} className="text-sm font-semibold text-ink-800">
          Review text
        </label>
        <textarea
          id={`${fieldId}-body`}
          value={form.body}
          onChange={(event) => updateField("body", event.target.value)}
          aria-invalid={Boolean(errors.body)}
          aria-describedby={errors.body ? `${fieldId}-body-error` : undefined}
          rows={4}
          className="rounded-2xl border border-ink-950/10 bg-white px-4 py-3 text-sm text-ink-900 outline-none focus-visible:ring-4 focus-visible:ring-brand-100"
        />
        {errors.body ? (
          <p id={`${fieldId}-body-error`} className="text-xs font-medium text-red-700">
            {errors.body}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        className="min-h-11 justify-self-start rounded-2xl bg-brand-600 px-5 text-sm font-semibold text-white shadow-control outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 sm:col-span-2"
      >
        Record sample review
      </button>
    </form>
  );
}
