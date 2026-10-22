import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";

import sharp from "sharp";

/**
 * Нормализация изображений каталога: убирает однотонные поля вокруг товара,
 * чтобы он занимал заметную часть кадра, и пересобирает WebP.
 *
 * Запуск: bun scripts/normalize-images.ts
 */

const DIR = "public/products";

const files = (await readdir(DIR)).filter((file) => file.endsWith(".webp"));

let trimmed = 0;
let totalBefore = 0;
let totalAfter = 0;

for (const file of files) {
  const path = join(DIR, file);
  const before = (await stat(path)).size;
  totalBefore += before;

  const buffer = await sharp(path).toBuffer();

  try {
    const processed = await sharp(buffer)
      .trim({ threshold: 12 })
      .resize(900, 900, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 85 })
      .toBuffer();

    // Если обрезка «съела» почти всё изображение — оставляем оригинал.
    const meta = await sharp(processed).metadata();
    if ((meta.width ?? 0) < 40 || (meta.height ?? 0) < 40) {
      await sharp(buffer).webp({ quality: 85 }).toFile(path);
    } else {
      await sharp(processed).toFile(path);
      trimmed += 1;
    }
  } catch {
    await sharp(buffer).webp({ quality: 85 }).toFile(path);
  }

  totalAfter += (await stat(path)).size;
}

console.log(
  `Обработано ${files.length} изображений, обрезано ${trimmed}. ` +
    `Размер: ${Math.round(totalBefore / 1024)} КБ → ${Math.round(totalAfter / 1024)} КБ.`,
);
