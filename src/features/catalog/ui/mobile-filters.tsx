import { FilterPanel } from "@/features/catalog/ui/filter-panel";
import type { Facets } from "@/features/catalog/model/facets";
import { activeFilterCount, type CatalogFilters } from "@/features/catalog/model/filters";

type MobileFiltersProps = {
  facets: Facets;
  filters: CatalogFilters;
  basePath: string;
};

export function MobileFilters({ facets, filters, basePath }: MobileFiltersProps) {
  const count = activeFilterCount(filters);

  return (
    <details className="rounded-lg border bg-card">
      <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
        <span>Фильтры{count > 0 ? ` (${count})` : ""}</span>
        <span className="text-xs text-muted-foreground">Показать</span>
      </summary>
      <div className="border-t px-4 pb-4">
        <FilterPanel facets={facets} filters={filters} basePath={basePath} />
      </div>
    </details>
  );
}
