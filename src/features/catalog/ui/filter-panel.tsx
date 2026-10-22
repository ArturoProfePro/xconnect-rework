import Link from "next/link";
import { Check, ChevronDown } from "lucide-react";

import type { Facets } from "@/features/catalog/model/facets";
import {
  activeFilterCount,
  catalogHref,
  isBrandActive,
  isSpecActive,
  toggleBrand,
  toggleSpec,
  type CatalogFilters,
} from "@/features/catalog/model/filters";
import { cn } from "@/shared/lib/utils";

type FilterPanelProps = {
  facets: Facets;
  filters: CatalogFilters;
  basePath: string;
};

function CheckMark({ active }: { active: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-4 shrink-0 place-items-center rounded border transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background",
      )}
    >
      {active ? <Check className="size-3" strokeWidth={3} /> : null}
    </span>
  );
}

export function FilterPanel({ facets, filters, basePath }: FilterPanelProps) {
  const hasActive = activeFilterCount(filters) > 0;
  const resetHref = catalogHref(basePath, { ...filters, brands: [], specs: [], page: 1 });

  return (
    <aside aria-label="Фильтры" className="lg:sticky lg:top-24 lg:self-start">
      <div className="flex items-center justify-between border-b pb-3">
        <h2 className="text-sm font-semibold tracking-wide uppercase">Фильтры</h2>
        {hasActive ? (
          <Link href={resetHref} className="text-xs font-medium text-primary hover:underline">
            Сбросить
          </Link>
        ) : null}
      </div>

      {facets.brands.length > 0 ? (
        <details {...(filters.brands.length > 0 ? { open: true } : {})} className="group border-b py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
            Бренд
            <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
          </summary>
          <ul className="mt-3 space-y-2">
            {facets.brands.map((brand) => {
              const active = isBrandActive(filters, brand.slug);
              return (
                <li key={brand.slug}>
                  <Link
                    href={catalogHref(basePath, toggleBrand(filters, brand.slug))}
                    aria-pressed={active}
                    className="flex items-center gap-2 text-sm hover:text-primary"
                  >
                    <CheckMark active={active} />
                    <span className={cn(active && "font-medium")}>{brand.name}</span>
                    <span className="ml-auto text-xs text-muted-foreground">{brand.count}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </details>
      ) : null}

      {facets.specs.map((facet) => {
        const activeInFacet = filters.specs.filter((spec) => spec.slug === facet.slug);

        return (
          <details
            key={facet.slug}
            {...(activeInFacet.length > 0 ? { open: true } : {})}
            className="group border-b py-3"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-medium [&::-webkit-details-marker]:hidden">
              <span>
                {facet.name}
                {facet.unit ? (
                  <span className="ml-1 text-xs font-normal text-muted-foreground">, {facet.unit}</span>
                ) : null}
              </span>
              <ChevronDown className="size-4 text-muted-foreground transition-transform group-open:rotate-180" />
            </summary>
            <ul className="mt-3 space-y-2">
              {facet.values.map((item) => {
                const spec = { slug: facet.slug, value: item.value };
                const active = isSpecActive(filters, spec);

                return (
                  <li key={item.value}>
                    <Link
                      href={catalogHref(basePath, toggleSpec(filters, spec))}
                      aria-pressed={active}
                      className="flex items-center gap-2 text-sm hover:text-primary"
                    >
                      <CheckMark active={active} />
                      <span className={cn("truncate", active && "font-medium")}>{item.value}</span>
                      <span className="ml-auto shrink-0 text-xs text-muted-foreground">{item.count}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </aside>
  );
}
