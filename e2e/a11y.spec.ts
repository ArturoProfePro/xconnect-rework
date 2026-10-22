import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = [
  { path: "/", name: "главная" },
  { path: "/catalog/gpon", name: "категория" },
  { path: "/catalog/gpon-olt/bdcom-olt-p3310c", name: "товар" },
  { path: "/contacts", name: "контакты" },
  { path: "/search?q=OLT", name: "поиск" },
];

for (const { path, name } of pages) {
  test(`нет нарушений WCAG A/AA: ${name}`, async ({ page }) => {
    await page.goto(path);

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();

    expect(
      results.violations.map((violation) => ({
        id: violation.id,
        nodes: violation.nodes.map((node) => node.target.join(" ")),
      })),
    ).toEqual([]);
  });
}
