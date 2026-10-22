import { expect, test } from "@playwright/test";

test.describe("Поиск", () => {
  test("находит товары по названию", async ({ page }) => {
    await page.goto("/search?q=OLT");

    await expect(page.getByText(/Найдено:/)).toBeVisible();
    await expect(page.locator("article").first()).toBeVisible();
    await expect(page.locator("article").first()).toContainText("OLT");
  });

  test("находит по артикулу", async ({ page }) => {
    await page.goto("/search?q=GP1704");

    await expect(page.getByRole("link", { name: /GP1704/ }).first()).toBeVisible();
  });

  test("подсказывает, если ничего не найдено", async ({ page }) => {
    await page.goto("/search?q=zzzz-not-exists");

    await expect(page.getByText(/ничего не найдено/)).toBeVisible();
    await expect(page.getByRole("link", { name: "весь каталог" })).toBeVisible();
  });

  test("короткий запрос не запускает поиск", async ({ page }) => {
    await page.goto("/search?q=z");

    await expect(page.getByText(/Введите минимум два символа/)).toBeVisible();
  });

  test("форма поиска в шапке ведёт на страницу результатов", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("searchbox", { name: "Поиск по каталогу" }).fill("OLT");
    await page.getByRole("searchbox", { name: "Поиск по каталогу" }).press("Enter");

    await expect(page).toHaveURL(/\/search\?q=/);
    await expect(page.getByText(/Найдено:/)).toBeVisible();
  });
});
