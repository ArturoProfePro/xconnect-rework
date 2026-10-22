import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function analyze(page: Page) {
  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();

  return results.violations.map((violation) => ({
    id: violation.id,
    nodes: violation.nodes.map((node) => node.target.join(" ")),
  }));
}

const pages = [
  { path: "/", name: "главная" },
  { path: "/catalog", name: "каталог" },
  { path: "/catalog/gpon", name: "категория" },
  { path: "/contacts", name: "контакты" },
  { path: "/search?q=OLT", name: "поиск" },
];

for (const { path, name } of pages) {
  test(`нет нарушений WCAG A/AA: ${name}`, async ({ page }) => {
    await page.goto(path);
    expect(await analyze(page)).toEqual([]);
  });
}

test("нет нарушений WCAG A/AA: товар", async ({ page }) => {
  await page.goto("/catalog/gpon");
  await page.locator("article h3 a").first().click();
  await expect(page).toHaveURL(/\/catalog\/[^/]+\/[^/]+$/);

  expect(await analyze(page)).toEqual([]);
});
