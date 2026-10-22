import type { ProductListItem } from "@/entities/product";

import { PAGE_SIZE, type CatalogFilters, type SortOption, type SpecFilter } from "./filters";

/**
 * Чистые функции каталога: фильтрация, фасеты, сортировка, пагинация.
 * Ни БД, ни React — поэтому их легко покрыть юнит-тестами.
 */

export type BrandFacet = {
  slug: string;
  name: string;
  count: number;
};

export type SpecValueFacet = {
  value: string;
  count: number;
};

export type SpecFacet = {
  slug: string;
  name: string;
  unit: string | null;
  values: SpecValueFacet[];
};

export type Facets = {
  brands: BrandFacet[];
  specs: SpecFacet[];
};

const matchesBrands = (product: ProductListItem, brands: string[]) =>
  brands.length === 0 || (product.brand ? brands.includes(product.brand.slug) : false);

const matchesSpecs = (product: ProductListItem, specs: SpecFilter[]) =>
  specs.every((spec) =>
    product.attributes.some(
      (attribute) => attribute.slug === spec.slug && attribute.value === spec.value,
    ),
  );

export function filterProducts(
  products: ProductListItem[],
  filters: Pick<CatalogFilters, "brands" | "specs">,
): ProductListItem[] {
  return products.filter(
    (product) => matchesBrands(product, filters.brands) && matchesSpecs(product, filters.specs),
  );
}

export function buildBrandFacets(products: ProductListItem[]): BrandFacet[] {
  const counter = new Map<string, BrandFacet>();

  for (const product of products) {
    if (!product.brand) continue;
    const existing = counter.get(product.brand.slug);
    if (existing) {
      existing.count += 1;
    } else {
      counter.set(product.brand.slug, {
        slug: product.brand.slug,
        name: product.brand.name,
        count: 1,
      });
    }
  }

  return [...counter.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "ru"));
}

export function buildSpecFacets(products: ProductListItem[]): SpecFacet[] {
  const facets = new Map<string, { facet: SpecFacet; counts: Map<string, number> }>();

  for (const product of products) {
    for (const attribute of product.attributes) {
      let entry = facets.get(attribute.slug);

      if (!entry) {
        entry = {
          facet: { slug: attribute.slug, name: attribute.name, unit: attribute.unit, values: [] },
          counts: new Map(),
        };
        facets.set(attribute.slug, entry);
      }

      entry.counts.set(attribute.value, (entry.counts.get(attribute.value) ?? 0) + 1);
    }
  }

  return [...facets.values()]
    .map(({ facet, counts }) => ({
      ...facet,
      values: [...counts.entries()]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => a.value.localeCompare(b.value, "ru", { numeric: true })),
    }))
    // Характеристика, у которой во всей выборке одно значение, ничего не фильтрует.
    .filter((facet) => facet.values.length > 1)
    .sort((a, b) => b.values.length - a.values.length || a.name.localeCompare(b.name, "ru"))
    .slice(0, 8);
}

/**
 * Фасеты считаются с учётом «чужих» фильтров, но без собственного:
 * бренды не сужаются выбранным брендом, характеристики — выбранной характеристикой.
 * Так пользователь видит, какие ещё значения доступны.
 */
export function buildFacets(
  products: ProductListItem[],
  filters: CatalogFilters,
): Facets {
  const forBrands = filterProducts(products, { brands: [], specs: filters.specs });
  const forSpecs = filterProducts(products, { brands: filters.brands, specs: [] });

  return {
    brands: buildBrandFacets(forBrands),
    specs: buildSpecFacets(forSpecs),
  };
}

export function sortProducts(products: ProductListItem[], sort: SortOption): ProductListItem[] {
  const items = [...products];

  switch (sort) {
    case "name":
      return items.sort((a, b) => a.name.localeCompare(b.name, "ru"));
    case "new":
      return items.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    default:
      return items.sort((a, b) => {
        if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
        return a.name.localeCompare(b.name, "ru");
      });
  }
}

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
};

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number = PAGE_SIZE,
): Paginated<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;

  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page: safePage,
    pageCount,
  };
}
