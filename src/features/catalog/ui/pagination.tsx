import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { catalogHref, type CatalogFilters } from "@/features/catalog/model/filters";
import { cn } from "@/shared/lib/utils";

type PaginationProps = {
  basePath: string;
  filters: CatalogFilters;
  page: number;
  pageCount: number;
};

type PageItem = number | "gap";

export function pageItems(page: number, pageCount: number): PageItem[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const items: PageItem[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(pageCount - 1, page + 1);

  if (start > 2) items.push("gap");
  for (let current = start; current <= end; current += 1) items.push(current);
  if (end < pageCount - 1) items.push("gap");

  items.push(pageCount);
  return items;
}

export function Pagination({ basePath, filters, page, pageCount }: PaginationProps) {
  if (pageCount <= 1) return null;

  const hrefFor = (target: number) => catalogHref(basePath, { ...filters, page: target });

  const cellClass =
    "inline-flex size-9 items-center justify-center rounded-md border text-sm transition-colors";

  return (
    <nav aria-label="Пагинация" className="flex items-center justify-center gap-1.5">
      {page > 1 ? (
        <Link href={hrefFor(page - 1)} aria-label="Предыдущая страница" className={cn(cellClass, "hover:bg-accent")}>
          <ChevronLeft className="size-4" />
        </Link>
      ) : (
        <span aria-hidden="true" className={cn(cellClass, "opacity-40")}>
          <ChevronLeft className="size-4" />
        </span>
      )}

      {pageItems(page, pageCount).map((item, index) =>
        item === "gap" ? (
          <span key={`gap-${index}`} className="px-1 text-sm text-muted-foreground">
            …
          </span>
        ) : (
          <Link
            key={item}
            href={hrefFor(item)}
            aria-current={item === page ? "page" : undefined}
            className={cn(
              cellClass,
              item === page
                ? "border-primary bg-primary text-primary-foreground font-medium"
                : "hover:bg-accent",
            )}
          >
            {item}
          </Link>
        ),
      )}

      {page < pageCount ? (
        <Link href={hrefFor(page + 1)} aria-label="Следующая страница" className={cn(cellClass, "hover:bg-accent")}>
          <ChevronRight className="size-4" />
        </Link>
      ) : (
        <span aria-hidden="true" className={cn(cellClass, "opacity-40")}>
          <ChevronRight className="size-4" />
        </span>
      )}
    </nav>
  );
}
