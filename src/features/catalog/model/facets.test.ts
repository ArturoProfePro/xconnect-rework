import { describe, expect, it } from "vitest";

import type { ProductListItem } from "@/entities/product";

import {
  buildFacets,
  filterProducts,
  paginate,
  sortProducts,
} from "./facets";
import type { CatalogFilters } from "./filters";

const base: ProductListItem = {
  id: "1",
  slug: "product-1",
  name: "Товар 1",
  sku: "SKU-1",
  shortDescription: null,
  availability: "IN_STOCK",
  leadTime: null,
  isFeatured: false,
  createdAt: "2026-01-01T00:00:00.000Z",
  brand: { slug: "bdcom", name: "BDCOM" },
  category: { slug: "gpon", name: "GPON" },
  image: null,
  attributes: [],
};

const make = (over: Partial<ProductListItem>): ProductListItem => ({ ...base, ...over });

const products: ProductListItem[] = [
  make({
    id: "1",
    slug: "olt-4",
    name: "OLT 4 порта",
    brand: { slug: "bdcom", name: "BDCOM" },
    isFeatured: true,
    createdAt: "2026-01-01T00:00:00.000Z",
    attributes: [
      { slug: "port-count", name: "Количество портов", unit: "шт", value: "4", numericValue: 4 },
    ],
  }),
  make({
    id: "2",
    slug: "olt-8",
    name: "OLT 8 портов",
    brand: { slug: "huawei", name: "Huawei" },
    createdAt: "2026-03-01T00:00:00.000Z",
    attributes: [
      { slug: "port-count", name: "Количество портов", unit: "шт", value: "8", numericValue: 8 },
    ],
  }),
  make({
    id: "3",
    slug: "onu-4",
    name: "ONU 4 порта",
    brand: { slug: "bdcom", name: "BDCOM" },
    createdAt: "2026-02-01T00:00:00.000Z",
    attributes: [
      { slug: "port-count", name: "Количество портов", unit: "шт", value: "4", numericValue: 4 },
    ],
  }),
];

const filters = (over: Partial<CatalogFilters> = {}): CatalogFilters => ({
  brands: [],
  specs: [],
  page: 1,
  sort: "featured",
  ...over,
});

describe("filterProducts", () => {
  it("без фильтров возвращает всё", () => {
    expect(filterProducts(products, filters())).toHaveLength(3);
  });

  it("фильтрует по бренду", () => {
    const result = filterProducts(products, filters({ brands: ["bdcom"] }));
    expect(result.map((item) => item.slug)).toEqual(["olt-4", "onu-4"]);
  });

  it("фильтрует по характеристике", () => {
    const result = filterProducts(
      products,
      filters({ specs: [{ slug: "port-count", value: "4" }] }),
    );
    expect(result.map((item) => item.slug)).toEqual(["olt-4", "onu-4"]);
  });

  it("применяет бренд и характеристику одновременно", () => {
    const result = filterProducts(
      products,
      filters({ brands: ["bdcom"], specs: [{ slug: "port-count", value: "8" }] }),
    );
    expect(result).toEqual([]);
  });

  it("не падает на товарах без бренда", () => {
    const withoutBrand = [make({ id: "4", slug: "no-brand", brand: null })];
    expect(filterProducts(withoutBrand, filters({ brands: ["bdcom"] }))).toEqual([]);
  });
});

describe("buildFacets", () => {
  it("считает бренды и значения характеристик", () => {
    const { brands, specs } = buildFacets(products, filters());

    expect(brands).toEqual([
      { slug: "bdcom", name: "BDCOM", count: 2 },
      { slug: "huawei", name: "Huawei", count: 1 },
    ]);

    expect(specs).toHaveLength(1);
    expect(specs[0]?.values).toEqual([
      { value: "4", count: 2 },
      { value: "8", count: 1 },
    ]);
  });

  it("не сужает фасет брендов выбранным брендом", () => {
    const { brands } = buildFacets(products, filters({ brands: ["huawei"] }));
    expect(brands.map((brand) => brand.slug)).toEqual(["bdcom", "huawei"]);
  });

  it("не сужает фасет характеристик выбранной характеристикой", () => {
    const { specs } = buildFacets(
      products,
      filters({ specs: [{ slug: "port-count", value: "8" }] }),
    );
    expect(specs[0]?.values).toEqual([
      { value: "4", count: 2 },
      { value: "8", count: 1 },
    ]);
  });

  it("учитывает чужие фильтры при подсчёте", () => {
    const { specs } = buildFacets(products, filters({ brands: ["huawei"] }));
    expect(specs[0]?.values).toEqual([{ value: "8", count: 1 }]);
  });
});

describe("sortProducts", () => {
  it("выводит популярные первыми", () => {
    expect(sortProducts(products, "featured")[0]?.slug).toBe("olt-4");
  });

  it("сортирует по названию", () => {
    expect(sortProducts(products, "name").map((item) => item.name)).toEqual([
      "OLT 4 порта",
      "OLT 8 портов",
      "ONU 4 порта",
    ]);
  });

  it("сортирует новые первыми", () => {
    expect(sortProducts(products, "new").map((item) => item.slug)).toEqual([
      "olt-8",
      "onu-4",
      "olt-4",
    ]);
  });

  it("не мутирует исходный массив", () => {
    const original = [...products];
    sortProducts(products, "name");
    expect(products).toEqual(original);
  });
});

describe("paginate", () => {
  it("режет на страницы", () => {
    const page = paginate(products, 1, 2);
    expect(page.items).toHaveLength(2);
    expect(page.total).toBe(3);
    expect(page.pageCount).toBe(2);
  });

  it("ограничивает номер страницы сверху", () => {
    expect(paginate(products, 99, 2).page).toBe(2);
  });

  it("ограничивает номер страницы снизу", () => {
    expect(paginate(products, 0, 2).page).toBe(1);
  });

  it("возвращает одну страницу для пустого списка", () => {
    const page = paginate([], 1, 2);
    expect(page).toMatchObject({ total: 0, page: 1, pageCount: 1 });
  });
});
