import { expect, test } from "@playwright/test";

test.describe("Страница товара", () => {
  test("переход из категории открывает карточку с характеристиками", async ({ page }) => {
    await page.goto("/catalog/gpon-olt");

    await page.getByRole("link", { name: /GPON OLT BDCOM P3310C/ }).first().click();

    await expect(page).toHaveURL(/\/catalog\/gpon-olt\/bdcom-olt-p3310c$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("BDCOM P3310C");
    await expect(page.getByText("Цена по запросу", { exact: true })).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("rowheader", { name: "Количество портов" })).toBeVisible();
    await expect(page.getByRole("rowheader", { name: "Форм-фактор" })).toBeVisible();
  });

  test("есть хлебные крошки, canonical и структурированные данные", async ({ page }) => {
    await page.goto("/catalog/gpon-olt/bdcom-olt-p3310c");

    const breadcrumbs = page.getByRole("navigation", { name: "Хлебные крошки" });
    await expect(breadcrumbs).toBeVisible();
    await expect(breadcrumbs.getByRole("link", { name: "Каталог" })).toBeVisible();

    const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
    expect(canonical).toContain("/catalog/gpon-olt/bdcom-olt-p3310c");

    const jsonLd = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((nodes) => nodes.map((node) => JSON.parse(node.textContent ?? "{}")));

    const types = jsonLd.map((entry) => entry["@type"]);
    expect(types).toContain("Product");
    expect(types).toContain("BreadcrumbList");
  });

  test("несуществующий товар отдаёт 404", async ({ page }) => {
    const response = await page.goto("/catalog/gpon-olt/does-not-exist");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Страница не найдена");
  });

  test("товар из другой категории отдаёт 404", async ({ page }) => {
    const response = await page.goto("/catalog/kommutatory/bdcom-olt-p3310c");
    expect(response?.status()).toBe(404);
  });
});
