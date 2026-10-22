import { z } from "zod";

/**
 * Состояние каталога целиком живёт в URL.
 * Здесь — только разбор строки запроса и сборка обратно, без React и без БД.
 */

export const PAGE_SIZE = 12;

export const SORT_OPTIONS = ["featured", "name", "new"] as const;
export type SortOption = (typeof SORT_OPTIONS)[number];

export const sortLabels: Record<SortOption, string> = {
  featured: "По популярности",
  name: "По названию",
  new: "Сначала новые",
};

export type SpecFilter = {
  slug: string;
  value: string;
};

export type CatalogFilters = {
  brands: string[];
  specs: SpecFilter[];
  page: number;
  sort: SortOption;
};

export type RawSearchParams = Record<string, string | string[] | undefined>;

const pageSchema = z.coerce.number().int().min(1);

const sortSchema = z.enum(SORT_OPTIONS);

const specSchema = z.object({
  slug: z.string().min(1),
  value: z.string().min(1),
});

const toArray = (value: string | string[] | undefined): string[] => {
  if (!value) return [];
  return Array.isArray(value) ? value : [value];
};

const parseSpec = (raw: string): SpecFilter | null => {
  const separator = raw.indexOf(":");
  if (separator <= 0) return null;

  const parsed = specSchema.safeParse({
    slug: raw.slice(0, separator),
    value: raw.slice(separator + 1),
  });

  return parsed.success ? parsed.data : null;
};

const uniqueSpecs = (specs: SpecFilter[]): SpecFilter[] => {
  const seen = new Set<string>();
  return specs.filter((spec) => {
    const key = `${spec.slug}:${spec.value}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export function parseCatalogFilters(input: RawSearchParams): CatalogFilters {
  const brands = [
    ...new Set(
      toArray(input.brand)
        .flatMap((value) => value.split(","))
        .map((value) => value.trim())
        .filter(Boolean),
    ),
  ].sort();

  const specs = uniqueSpecs(
    toArray(input.spec)
      .map(parseSpec)
      .filter((spec): spec is SpecFilter => spec !== null),
  );

  const page = pageSchema.safeParse(input.page);
  const sort = sortSchema.safeParse(input.sort);

  return {
    brands,
    specs,
    page: page.success ? page.data : 1,
    sort: sort.success ? sort.data : "featured",
  };
}

export function toSearchParams(filters: CatalogFilters): string {
  const params = new URLSearchParams();

  if (filters.brands.length > 0) {
    params.set("brand", filters.brands.join(","));
  }

  for (const spec of filters.specs) {
    params.append("spec", `${spec.slug}:${spec.value}`);
  }

  if (filters.page > 1) {
    params.set("page", String(filters.page));
  }

  if (filters.sort !== "featured") {
    params.set("sort", filters.sort);
  }

  const query = params.toString();
  return query ? `?${query}` : "";
}

export function catalogHref(basePath: string, filters: CatalogFilters): string {
  return `${basePath}${toSearchParams(filters)}`;
}

export function isBrandActive(filters: CatalogFilters, slug: string): boolean {
  return filters.brands.includes(slug);
}

export function toggleBrand(filters: CatalogFilters, slug: string): CatalogFilters {
  const brands = filters.brands.includes(slug)
    ? filters.brands.filter((item) => item !== slug)
    : [...filters.brands, slug].sort();

  return { ...filters, brands, page: 1 };
}

export function isSpecActive(filters: CatalogFilters, spec: SpecFilter): boolean {
  return filters.specs.some(
    (item) => item.slug === spec.slug && item.value === spec.value,
  );
}

export function toggleSpec(filters: CatalogFilters, spec: SpecFilter): CatalogFilters {
  const specs = isSpecActive(filters, spec)
    ? filters.specs.filter(
        (item) => !(item.slug === spec.slug && item.value === spec.value),
      )
    : [...filters.specs, spec];

  return { ...filters, specs: uniqueSpecs(specs), page: 1 };
}

export function activeFilterCount(filters: CatalogFilters): number {
  return filters.brands.length + filters.specs.length;
}
