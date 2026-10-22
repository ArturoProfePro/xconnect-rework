import { readdir, readFile, unlink, writeFile } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

/**
 * Удаляет пустые изображения (прозрачные заглушки PrestaShop) и вычищает
 * ссылки на них из prisma/data/catalog.json. Такие товары получат
 * иллюстрацию категории при сиде.
 *
 * Запуск: bun scripts/prune-images.ts
 */

const DIR = "public/products";
const CATALOG = "prisma/data/catalog.json";

type Catalog = {
  products: { slug: string; images: string[] }[];
  [key: string]: unknown;
};

const isBlank = async (path: string): Promise<boolean> => {
  try {
    const stats = await sharp(path).stats();
    const alpha = stats.channels.length === 4 ? stats.channels[3] : null;

    if (alpha && alpha.mean === 0) return true;
    if (alpha && alpha.stdev >= 2) return false;

    return stats.channels.slice(0, 3).every((channel) => channel.stdev < 2);
  } catch {
    return true;
  }
};

const files = (await readdir(DIR)).filter((file) => file.endsWith(".webp"));
const removed = new Set<string>();

for (const file of files) {
  const path = join(DIR, file);
  if (await isBlank(path)) {
    await unlink(path);
    removed.add(`/products/${file}`);
  }
}

const catalog = JSON.parse(await readFile(CATALOG, "utf8")) as Catalog;

for (const product of catalog.products) {
  product.images = product.images.filter((image) => !removed.has(image));
}

await writeFile(CATALOG, JSON.stringify(catalog, null, 2), "utf8");

const withImage = catalog.products.filter((product) => product.images.length > 0).length;

console.log(
  `Удалено пустых: ${removed.size}. Товаров с фото: ${withImage} из ${catalog.products.length}.`,
);
