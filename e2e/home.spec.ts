import { expect, test } from "@playwright/test";

test.describe("Главная", () => {
  test("открывается с осмысленным H1 и отрисованным контентом", async ({ page }) => {
    await page.goto("/");

    await expect(page).toHaveTitle(/Xconnect/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Оборудование для оптических сетей",
    );
    await expect(page.getByRole("heading", { name: "Категории" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Популярные товары" })).toBeVisible();

    // Контент из БД, а не скелетон.
    const cards = page.locator("article");
    await expect(cards.first()).toBeVisible();
    expect(await cards.count()).toBeGreaterThanOrEqual(4);

    // На витрине только товары с реальными фото.
    const placeholders = await page.getByText("Фото по запросу").count();
    expect(placeholders).toBe(0);
  });

  test("не пишет ошибок в консоль", async ({ page }) => {
    const errors: string[] = [];

    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));

    await page.goto("/");
    await page.waitForLoadState("networkidle");

    expect(errors).toEqual([]);
  });

  test("ведёт в каталог по основной кнопке", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Смотреть каталог" }).click();
    await expect(page).toHaveURL(/\/catalog$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Каталог");
  });

  test("карточка категории ведёт в раздел", async ({ page }) => {
    await page.goto("/");
    const categoryCard = page.locator('a[href^="/catalog/"]').filter({ has: page.locator("img") }).first();
    await categoryCard.click();
    await expect(page).toHaveURL(/\/catalog\/[^/]+$/);
    await expect(page.getByRole("heading", { level: 1 })).not.toBeEmpty();
  });
});
