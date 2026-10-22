import Link from "next/link";

import {
  categoryPath,
  type CategoryCard as CategoryCardData,
} from "@/entities/category";
import {
  buildFacets,
  filterProducts,
  paginate,
  sortProducts,
  type Paginated,
} from "@/features/catalog/model/facets";
import {
  catalogHref,
  PAGE_SIZE,
  parseCatalogFilters,
  type CatalogFilters,
  type RawSearchParams,
} from "@/features/catalog/model/filters";
import { getProductsByCategorySlugs } from "@/features/catalog/api/queries";
import { FilterPanel } from "@/features/catalog/ui/filter-panel";
import { MobileFilters } from "@/features/catalog/ui/mobile-filters";
import { Pagination } from "@/features/catalog/ui/pagination";
import { ProductCard } from "@/features/catalog/ui/product-card";
import { SortMenu } from "@/features/catalog/ui/sort-menu";
import type { ProductListItem } from "@/entities/product";

type CategoryListingProps = {
  category: CategoryCardData;
  searchParams: Promise<RawSearchParams>;
};

export function CategoryListingSkeleton() {
  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
      <div className="hidden space-y-3 lg:block">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="h-9 animate-pulse rounded-md bg-muted" />
        ))}
      </div>
      <div>
        <div className="h-10 w-full animate-pulse rounded-md bg-muted" />
        <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-lg bg-muted" />
          ))}
        </div>
      </div>
    </div>
  );
}

export async function CategoryListing({ category, searchParams }: CategoryListingProps) {
  const filters: CatalogFilters = parseCatalogFilters(await searchParams);
  const slugs = [category.slug, ...category.children.map((child) => child.slug)];

  const products = await getProductsByCategorySlugs(slugs);
  const facets = buildFacets(products, filters);
  const filtered = sortProducts(filterProducts(products, filters), filters.sort);
  const page: Paginated<ProductListItem> = paginate(filtered, filters.page);

  const basePath = categoryPath(category.slug);
  const first = (page.page - 1) * PAGE_SIZE + 1;
  const last = Math.min(page.page * PAGE_SIZE, page.total);

  return (
    <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
      <div className="hidden lg:block">
        <FilterPanel facets={facets} filters={filters} basePath={basePath} />
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground" aria-live="polite">
            {page.total > 0
              ? `Показано ${first}–${last} из ${page.total}`
              : "Товаров нет"}
          </p>
          <SortMenu basePath={basePath} filters={filters} />
        </div>

        <div className="mt-3 lg:hidden">
          <MobileFilters facets={facets} filters={filters} basePath={basePath} />
        </div>

        {page.items.length > 0 ? (
          <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-3">
            {page.items.map((product, index) => (
              <ProductCard key={product.id} product={product} eager={index < 4} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-lg border border-dashed p-10 text-center">
            <p className="font-medium">По выбранным фильтрам ничего не найдено</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Попробуйте убрать часть условий или посмотреть все товары категории.
            </p>
            <Link
              href={catalogHref(basePath, { ...filters, brands: [], specs: [], page: 1 })}
              className="mt-4 inline-block text-sm font-medium text-primary hover:underline"
            >
              Сбросить фильтры
            </Link>
          </div>
        )}

        <div className="mt-8">
          <Pagination
            basePath={basePath}
            filters={filters}
            page={page.page}
            pageCount={page.pageCount}
          />
        </div>
      </div>
    </div>
  );
}
