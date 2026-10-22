import Link from "next/link";
import { ArrowUpDown, Check } from "lucide-react";

import {
  catalogHref,
  SORT_OPTIONS,
  sortLabels,
  type CatalogFilters,
} from "@/features/catalog/model/filters";
import { cn } from "@/shared/lib/utils";

type SortMenuProps = {
  basePath: string;
  filters: CatalogFilters;
};

export function SortMenu({ basePath, filters }: SortMenuProps) {
  return (
    <details className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-md border px-3 py-2 text-sm hover:bg-accent [&::-webkit-details-marker]:hidden">
        <ArrowUpDown className="size-4 text-muted-foreground" />
        <span className="text-muted-foreground">Сортировка:</span>
        <span className="font-medium">{sortLabels[filters.sort]}</span>
      </summary>
      <ul className="absolute right-0 z-20 mt-1 w-56 rounded-md border bg-popover p-1 shadow-md">
        {SORT_OPTIONS.map((option) => (
          <li key={option}>
            <Link
              href={catalogHref(basePath, { ...filters, sort: option, page: 1 })}
              className={cn(
                "flex items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-accent",
                filters.sort === option && "font-medium",
              )}
            >
              {sortLabels[option]}
              {filters.sort === option ? <Check className="size-4 text-primary" /> : null}
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}
