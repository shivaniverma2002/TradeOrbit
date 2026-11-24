import FilterPanel, { type FilterPanelProps } from "./FilterPanel";

export default function FilterSidebar(props: FilterPanelProps) {
  return (
    <aside
      aria-label="Product filters"
      className="hidden max-h-[calc(100dvh-7rem)] w-64 shrink-0 overflow-y-auto rounded-[1.75rem] border border-ink-950/5 bg-white p-5 shadow-sm lg:sticky lg:top-24 lg:block"
    >
      <FilterPanel {...props} idPrefix="desktop-filter" />
    </aside>
  );
}
