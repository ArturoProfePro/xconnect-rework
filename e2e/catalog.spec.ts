import { expect, test } from "@playwright/test";

/**
 * Ожидаемые количества взяты из seed: в категории GPON 8 товаров,
 * из них 4 марки BDCOM.
 */
const GPON_TOTAL = 8;
const GPON_BDCOM = 4;

/** Группы фильтров свёрнуты по умолчанию — раскрываем нужную программно. */
async function openFilterGroup(page: import("@playwright/test").Page, index = 0) {
  const filters = page.locator('aside[aria-label="Фильтры"]:visible');
  await filters
    .locator("details")
    .nth(index)
    .evaluate((element) => {
      (element as HTMLDetailsElement).open = true;
    });
  return filters;
}

test.describe("Каталог", () => {
  test("фильтр по бренду сужает список и отражается в URL", async ({ page }) => {
    await page.goto("/catalog/gpon");

    const cards = page.locator("article");
    await expect(cards).toHaveCount(GPON_TOTAL);

    const filters = await openFilterGroup(page);
    await filters.getByRole("link", { name: /BDCOM/ }).click();

    await expect(page).toHaveURL(/brand=bdcom/);
    await expect(cards).toHaveCount(GPON_BDCOM);
    await expect(page.getByText(`Показано 1–${GPON_BDCOM} из ${GPON_BDCOM}`)).toBeVisible();
  });

  test("кнопка «назад» возвращает полный список", async ({ page }) => {
    await page.goto("/catalog/gpon");
    const cards = page.locator("article");

    const filters = await openFilterGroup(page);
    await filters.getByRole("link", { name: /BDCOM/ }).click();
    await expect(cards).toHaveCount(GPON_BDCOM);

    await page.goBack();
    await expect(cards).toHaveCount(GPON_TOTAL);
  });

  test("сброс фильтров возвращает все товары", async ({ page }) => {
    await page.goto("/catalog/gpon?brand=bdcom");
    await expect(page.locator("article")).toHaveCount(GPON_BDCOM);

    const filters = page.locator('aside[aria-label="Фильтры"]:visible');
    await filters.getByRole("link", { name: "Сбросить" }).click();

    await expect(page).toHaveURL(/\/catalog\/gpon$/);
    await expect(page.locator("article")).toHaveCount(GPON_TOTAL);
  });

  test("сортировка меняет порядок и попадает в URL", async ({ page }) => {
    await page.goto("/catalog/kommutatory");

    await page.getByText("Сортировка:").click();
    await page.getByRole("link", { name: "По названию" }).click();

    await expect(page).toHaveURL(/sort=name/);

    const names = await page.locator("article h3").allInnerTexts();
    const sorted = [...names].sort((a, b) => a.localeCompare(b, "ru"));
    expect(names).toEqual(sorted);
  });

  test("пустой результат подсказывает сбросить фильтры", async ({ page }) => {
    await page.goto("/catalog/gpon?brand=huawei&spec=port-count:8");

    await expect(page.getByText("По выбранным фильтрам ничего не найдено")).toBeVisible();
    await expect(page.getByRole("link", { name: "Сбросить фильтры" })).toBeVisible();
  });
});
