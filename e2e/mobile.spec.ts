import { expect, test } from "@playwright/test";

test.describe("Мобильный вьюпорт", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  const pages = ["/", "/catalog/gpon", "/contacts", "/search?q=OLT"];

  for (const path of pages) {
    test(`нет горизонтального скролла: ${path}`, async ({ page }) => {
      await page.goto(path);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow).toBe(0);
    });
  }

  test("страница товара не даёт горизонтального скролла", async ({ page }) => {
    await page.goto("/catalog/gpon");
    await page.locator("article h3 a").first().click();
    await expect(page).toHaveURL(/\/catalog\/[^/]+\/[^/]+$/);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });

  test("мобильное меню открывается и закрывается по Escape", async ({ page }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Открыть меню" }).click();
    const dialog = page.getByRole("dialog", { name: "Меню сайта" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "Каталог" })).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
  });

  test("кнопка «Запросить цену» в карточке доступна и не обрезана", async ({ page }) => {
    await page.goto("/catalog/gpon");

    const firstCard = page.locator("article").first();
    const cta = firstCard.getByRole("link", { name: "Запросить цену" });
    await expect(cta).toBeVisible();

    const box = await cta.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);
  });
});
