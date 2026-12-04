"use client";

import { TextField } from "@/components/common/TextField";

export function ProductMediaPreview({
  labels,
  videoLabel,
  documentLabel,
  onVideoChange,
  onDocumentChange
}: Readonly<{
  labels: string[];
  videoLabel: string;
  documentLabel: string;
  onVideoChange: (value: string) => void;
  onDocumentChange: (value: string) => void;
}>) {
  return (
    <section aria-labelledby="product-media-title" className="rounded-[1.5rem] border border-ink-950/5 bg-white p-5 shadow-sm sm:p-6">
      <h2 id="product-media-title" className="text-lg font-semibold text-ink-950">
        Sample media placeholders
      </h2>
      <p className="mt-2 text-sm leading-6 text-ink-500">
        No media upload, storage, image processing, CDN delivery or document scanning is connected in this preview.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {labels.map((label, index) => (
          <div
            key={`${label}-${index}`}
            className="grid min-h-28 place-items-center rounded-2xl border border-dashed border-surface-200 bg-surface-50 px-4 text-center text-sm text-ink-500"
          >
            {label}
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <TextField
          id="product-video"
          label="Sample video label"
          value={videoLabel}
          onChange={(event) => onVideoChange(event.target.value)}
          hint="Preview label only; no video link is opened or stored"
        />
        <TextField
          id="product-document"
          label="Sample downloadable document label"
          value={documentLabel}
          onChange={(event) => onDocumentChange(event.target.value)}
          hint="Preview label only; no document is uploaded or served"
        />
      </div>
    </section>
  );
}
