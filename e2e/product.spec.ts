import { expect, test } from "@playwright/test";

/** Открывает первый товар из категории и возвращает его URL. */
async function openFirstProduct(page: import("@playwright/test").Page, category = "/catalog/gpon-olt") {
  await page.goto(category);
  await page.locator("article h3 a").first().click();
  await expect(page).toHaveURL(/\/catalog\/[^/]+\/[^/]+$/);
  return new URL(page.url());
}

test.describe("Страница товара", () => {
  test("переход из категории открывает карточку с характеристиками", async ({ page }) => {
    await openFirstProduct(page);

    await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
    await expect(page.getByText("Цена по запросу", { exact: true })).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Характеристики" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Отправить заявку/ })).toBeVisible();
  });

  test("есть хлебные крошки, canonical и структурированные данные", async ({ page }) => {
    const url = await openFirstProduct(page);

    const breadcrumbs = page.getByRole("navigation", { name: "Хлебные крошки" });
    await expect(breadcrumbs).toBeVisible();
    await expect(breadcrumbs.getByRole("link", { name: "Каталог" })).toBeVisible();

    // При клиентской навигации Next обновляет метаданные не мгновенно:
    // сначала в head может быть два canonical. Ждём, пока останется один.
    const canonical = page.locator('link[rel="canonical"]');
    await expect(canonical).toHaveCount(1);
    await expect(canonical).toHaveAttribute("href", new RegExp(`${url.pathname}$`));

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
    const url = await openFirstProduct(page);
    const slug = url.pathname.split("/").pop();

    const response = await page.goto(`/catalog/switch/${slug}`);
    expect(response?.status()).toBe(404);
  });
});
