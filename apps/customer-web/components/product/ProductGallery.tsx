"use client";

import Image from "next/image";
import { useState } from "react";

export type ProductGalleryProps = {
  gallery: { src: string; alt: string }[];
  title: string;
};

export default function ProductGallery({ gallery, title }: ProductGalleryProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selected = gallery[selectedIndex];

  if (!selected) {
    return (
      <div className="grid min-h-96 place-items-center rounded-[2rem] border border-ink-950/5 bg-surface-100 p-8 text-center">
        <p className="text-sm font-medium text-ink-500">
          Illustrative image placeholder for {title}
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden rounded-[2rem] border border-ink-950/5 bg-surface-100">
        <Image
          key={selected.src}
          src={selected.src}
          alt={selected.alt}
          fill
          className="object-cover"
          sizes="(min-width: 1024px) 50vw, 100vw"
          unoptimized
          priority
        />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-ink-700 shadow-sm">
          Sample image
        </span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-3">
        {gallery.map((image, index) => (
          <button
            key={`${image.src}-${index}`}
            type="button"
            onClick={() => setSelectedIndex(index)}
            aria-label={`Sample view ${index + 1} of ${title}`}
            aria-pressed={index === selectedIndex}
            className={`relative aspect-square overflow-hidden rounded-2xl border outline-none transition focus-visible:ring-4 focus-visible:ring-brand-100 ${
              index === selectedIndex
                ? "border-brand-600"
                : "border-ink-950/10 hover:border-brand-200"
            }`}
          >
            <Image
              src={image.src}
              alt={image.alt}
              fill
              className="object-cover"
              sizes="120px"
              unoptimized
            />
          </button>
        ))}
      </div>
    </div>
  );
}
