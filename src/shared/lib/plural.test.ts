import { describe, expect, it } from "vitest";

import { pluralizeRu, productCountLabel } from "./plural";

describe("pluralizeRu", () => {
  const forms: [string, string, string] = ["товар", "товара", "товаров"];

  it.each([
    [1, "товар"],
    [2, "товара"],
    [4, "товара"],
    [5, "товаров"],
    [11, "товаров"],
    [14, "товаров"],
    [21, "товар"],
    [22, "товара"],
    [25, "товаров"],
    [101, "товар"],
    [111, "товаров"],
    [0, "товаров"],
  ])("%i → %s", (count, expected) => {
    expect(pluralizeRu(count, forms)).toBe(expected);
  });

  it("работает с отрицательными числами", () => {
    expect(pluralizeRu(-1, forms)).toBe("товар");
  });
});

describe("productCountLabel", () => {
  it("склеивает число и форму", () => {
    expect(productCountLabel(1)).toBe("1 товар");
    expect(productCountLabel(3)).toBe("3 товара");
    expect(productCountLabel(8)).toBe("8 товаров");
  });
});
