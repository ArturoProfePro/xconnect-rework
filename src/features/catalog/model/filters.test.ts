import { describe, expect, it } from "vitest";

import {
  activeFilterCount,
  catalogHref,
  isBrandActive,
  isSpecActive,
  parseCatalogFilters,
  toSearchParams,
  toggleBrand,
  toggleSpec,
  type CatalogFilters,
} from "./filters";

const empty: CatalogFilters = { brands: [], specs: [], page: 1, sort: "featured" };

describe("parseCatalogFilters", () => {
  it("возвращает значения по умолчанию для пустого запроса", () => {
    expect(parseCatalogFilters({})).toEqual(empty);
  });

  it("разбирает бренды через запятую и убирает дубли", () => {
    expect(parseCatalogFilters({ brand: "bdcom,huawei,bdcom" }).brands).toEqual([
      "bdcom",
      "huawei",
    ]);
  });

  it("разбирает повторяющиеся spec", () => {
    expect(parseCatalogFilters({ spec: ["port-count:4", "poe:да"] }).specs).toEqual([
      { slug: "port-count", value: "4" },
      { slug: "poe", value: "да" },
    ]);
  });

  it("сохраняет двоеточия внутри значения", () => {
    const [spec] = parseCatalogFilters({ spec: "connector:SC/UPC — SC/UPC" }).specs;
    expect(spec?.value).toBe("SC/UPC — SC/UPC");
  });

  it("игнорирует битые spec", () => {
    expect(parseCatalogFilters({ spec: ["broken", ":value", "slug:"] }).specs).toEqual([]);
  });

  it("отбрасывает некорректную страницу и сортировку", () => {
    expect(parseCatalogFilters({ page: "-5", sort: "hack" })).toMatchObject({
      page: 1,
      sort: "featured",
    });
  });

  it("принимает корректную страницу и сортировку", () => {
    expect(parseCatalogFilters({ page: "3", sort: "name" })).toMatchObject({
      page: 3,
      sort: "name",
    });
  });
});

describe("toSearchParams", () => {
  it("не добавляет параметры по умолчанию", () => {
    expect(toSearchParams(empty)).toBe("");
  });

  it("сериализует бренды, spec, страницу и сортировку", () => {
    const query = toSearchParams({
      brands: ["bdcom", "huawei"],
      specs: [{ slug: "port-count", value: "4" }],
      page: 2,
      sort: "name",
    });

    const params = new URLSearchParams(query);
    expect(params.get("brand")).toBe("bdcom,huawei");
    expect(params.getAll("spec")).toEqual(["port-count:4"]);
    expect(params.get("page")).toBe("2");
    expect(params.get("sort")).toBe("name");
  });
});

describe("catalogHref", () => {
  it("склеивает путь и запрос", () => {
    expect(catalogHref("/catalog/gpon", empty)).toBe("/catalog/gpon");
    expect(catalogHref("/catalog/gpon", { ...empty, brands: ["bdcom"] })).toBe(
      "/catalog/gpon?brand=bdcom",
    );
  });
});

describe("toggleBrand", () => {
  it("добавляет бренд и сбрасывает страницу", () => {
    const result = toggleBrand({ ...empty, page: 3 }, "bdcom");
    expect(result.brands).toEqual(["bdcom"]);
    expect(result.page).toBe(1);
  });

  it("убирает уже выбранный бренд", () => {
    const result = toggleBrand({ ...empty, brands: ["bdcom", "huawei"] }, "bdcom");
    expect(result.brands).toEqual(["huawei"]);
  });

  it("держит бренды отсортированными", () => {
    expect(toggleBrand({ ...empty, brands: ["huawei"] }, "bdcom").brands).toEqual([
      "bdcom",
      "huawei",
    ]);
  });
});

describe("toggleSpec", () => {
  it("добавляет и убирает характеристику", () => {
    const spec = { slug: "port-count", value: "4" };
    const added = toggleSpec(empty, spec);
    expect(isSpecActive(added, spec)).toBe(true);
    expect(toggleSpec(added, spec).specs).toEqual([]);
  });

  it("не создаёт дубликатов", () => {
    const spec = { slug: "port-count", value: "4" };
    expect(toggleSpec(empty, spec).specs).toHaveLength(1);
  });
});

describe("activeFilterCount", () => {
  it("считает бренды и характеристики", () => {
    expect(
      activeFilterCount({
        brands: ["bdcom"],
        specs: [{ slug: "port-count", value: "4" }],
        page: 1,
        sort: "featured",
      }),
    ).toBe(2);
  });
});

describe("isBrandActive", () => {
  it("проверяет выбран ли бренд", () => {
    expect(isBrandActive({ ...empty, brands: ["bdcom"] }, "bdcom")).toBe(true);
    expect(isBrandActive(empty, "bdcom")).toBe(false);
  });
});
