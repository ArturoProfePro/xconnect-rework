import { expect, test } from "@playwright/test";

test.describe("Заявка «Запросить цену»", () => {
  test("валидирует обязательные поля", async ({ page }) => {
    await page.goto("/contacts");

    await page.getByRole("button", { name: /Отправить заявку/ }).click();

    await expect(page.getByText("Укажите имя")).toBeVisible();
    await expect(page.getByText("Укажите телефон")).toBeVisible();
    await expect(page.getByLabel(/Имя/)).toHaveAttribute("aria-invalid", "true");
  });

  test("отклоняет слишком короткий телефон", async ({ page }) => {
    await page.goto("/contacts");

    await page.getByLabel(/Имя/).fill("Тест");
    await page.getByLabel(/Телефон/).fill("123");
    await page.getByRole("button", { name: /Отправить заявку/ }).click();

    await expect(page.getByText(/Телефон должен содержать/)).toBeVisible();
  });

  test("успешно отправляет заявку со страницы товара", async ({ page }) => {
    await page.goto("/catalog/gpon-olt");
    await page.locator("article h3 a").first().click();
    await expect(page).toHaveURL(/\/catalog\/[^/]+\/[^/]+$/);

    await page.getByLabel(/Имя/).fill("E2E Тест");
    await page.getByLabel(/Телефон/).fill("+7 700 123 45 67");
    await page.getByLabel("Комментарий").fill("Нужно 5 штук");

    await page.getByRole("button", { name: /Отправить заявку/ }).click();

    const status = page.getByRole("status");
    await expect(status).toBeVisible();
    await expect(status).toContainText("Заявка отправлена");
  });
});
