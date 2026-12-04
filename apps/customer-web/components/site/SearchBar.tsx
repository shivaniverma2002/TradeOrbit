"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export type SearchBarProps = {
  id?: string;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
};

export default function SearchBar({
  id = "marketplace-search",
  placeholder,
  className = "",
  disabled = false
}: SearchBarProps) {
  const router = useRouter();
  const [term, setTerm] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (disabled) {
      return;
    }

    const trimmed = term.trim();
    router.push(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : "/search");
  }

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`order-3 w-full lg:order-none lg:mx-auto lg:max-w-xl ${className}`}
    >
      <label htmlFor={id} className="sr-only">
        {disabled ? "Sample search is unavailable in this preview" : "Search the demonstration marketplace"}
      </label>
      <div className="relative">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-500"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" strokeLinecap="round" />
        </svg>
        <input
          id={id}
          type="search"
          placeholder={placeholder ?? (disabled ? "Sample search unavailable" : "Search demo products")}
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          disabled={disabled}
          title={disabled ? "Search is not implemented in the mock catalog preview" : undefined}
          className="h-11 w-full rounded-2xl border border-ink-950/10 bg-surface-50 pl-11 pr-12 text-sm outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-surface-100 disabled:text-ink-500/70"
        />
        <button
          type="submit"
          disabled={disabled}
          aria-label="Submit sample product search"
          className="absolute right-1.5 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-xl bg-brand-600 text-white outline-none transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-100 disabled:cursor-not-allowed disabled:bg-brand-200"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4" aria-hidden="true">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </form>
  );
}
