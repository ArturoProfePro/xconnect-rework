import { expect, test } from "@playwright/test";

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

/** «Показано 1–12 из 44» → 44 */
async function totalFromCounter(page: import("@playwright/test").Page): Promise<number> {
  const text = await page.locator('[aria-live="polite"]').innerText();
  const match = text.match(/из\s+(\d+)/);
  return match ? Number(match[1]) : 0;
}

test.describe("Каталог", () => {
  test("фильтр по бренду сужает выдачу и отражается в URL", async ({ page }) => {
    await page.goto("/catalog/gpon");

    await expect(page.locator("article").first()).toBeVisible();
    const before = await totalFromCounter(page);
    expect(before).toBeGreaterThan(0);

    const filters = await openFilterGroup(page);
    await filters.getByRole("link", { name: /BDCOM/ }).click();

    await expect(page).toHaveURL(/brand=bdcom/);
    const after = await totalFromCounter(page);
    expect(after).toBeGreaterThan(0);
    expect(after).toBeLessThan(before);
  });

  test("кнопка «назад» возвращает полный список", async ({ page }) => {
    await page.goto("/catalog/gpon");
    const before = await totalFromCounter(page);

    const filters = await openFilterGroup(page);
    await filters.getByRole("link", { name: /BDCOM/ }).click();
    await expect.poll(() => totalFromCounter(page)).toBeLessThan(before);

    await page.goBack();
    await expect.poll(() => totalFromCounter(page)).toBe(before);
  });

  test("сброс фильтров возвращает все товары", async ({ page }) => {
    await page.goto("/catalog/gpon");
    const before = await totalFromCounter(page);

    await page.goto("/catalog/gpon?brand=bdcom");
    await expect.poll(() => totalFromCounter(page)).toBeLessThan(before);

    const filters = page.locator('aside[aria-label="Фильтры"]:visible');
    await filters.getByRole("link", { name: "Сбросить" }).click();

    await expect(page).toHaveURL(/\/catalog\/gpon$/);
    await expect.poll(() => totalFromCounter(page)).toBe(before);
  });

  test("сортировка меняет порядок и попадает в URL", async ({ page }) => {
    await page.goto("/catalog/switch");

    const sortMenu = page.locator("details").filter({ hasText: "Сортировка" }).first();
    await sortMenu.locator("summary").click();
    await sortMenu.getByRole("link", { name: "По названию" }).click();

    // Маршрут блокирующий: с большим каталогом навигация занимает больше 5 секунд.
    await page.waitForURL(/sort=name/, { timeout: 30_000 });

    const names = await page.locator("article h3").allInnerTexts();
    const sorted = [...names].sort((a, b) => a.localeCompare(b, "ru"));
    expect(names).toEqual(sorted);
  });

  test("пустой результат подсказывает сбросить фильтры", async ({ page }) => {
    await page.goto("/catalog/gpon?brand=brand-that-does-not-exist");

    await expect(page.getByText("По выбранным фильтрам ничего не найдено")).toBeVisible();
    await expect(page.getByRole("link", { name: "Сбросить фильтры" })).toBeVisible();
  });

  test("пагинация переключает страницу", async ({ page }) => {
    await page.goto("/catalog/switch");

    const pagination = page.getByRole("navigation", { name: "Пагинация" });
    await expect(pagination).toBeVisible();

    const firstPageNames = await page.locator("article h3").allInnerTexts();
    await pagination.getByRole("link", { name: "2", exact: true }).click();

    await expect(page).toHaveURL(/page=2/);
    const secondPageNames = await page.locator("article h3").allInnerTexts();
    expect(secondPageNames).not.toEqual(firstPageNames);
  });
});
