import "dotenv/config";

import { readFile } from "node:fs/promises";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

/**
 * Наполнение каталога из prisma/data/catalog.json.
 * Файл собирается скриптом scripts/scrape-catalog.ts с исходного сайта.
 *
 * Скрипт идемпотентен: чистит таблицы и создаёт данные заново.
 */

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

type CatalogCategory = {
  slug: string;
  name: string;
  parentSlug: string | null;
  sortOrder: number;
  productCount: number;
};

type CatalogBrand = { slug: string; name: string };

type CatalogProduct = {
  slug: string;
  name: string;
  sku: string;
  brand: string | null;
  category: string;
  description: string;
  shortDescription: string | null;
  specs: { name: string; value: string }[];
  images: string[];
};

type CatalogFile = {
  categories: CatalogCategory[];
  brands: CatalogBrand[];
  products: CatalogProduct[];
};

const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i",
  й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "",
  э: "e", ю: "yu", я: "ya",
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .split("")
    .map((char) => TRANSLIT[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

/** Уникальные значения в рамках таблицы: добавляет -2, -3 при коллизии. */
function uniqueSlug(base: string, seen: Set<string>): string {
  let candidate = base || "item";
  let index = 2;
  while (seen.has(candidate)) {
    candidate = `${base}-${index}`;
    index += 1;
  }
  seen.add(candidate);
  return candidate;
}

const NUMERIC = /^-?\d+(?:[.,]\d+)?$/;

/**
 * Если фото товара нет (сайт отдал пустую заглушку), показываем техническую
 * иллюстрацию категории — это лучше, чем пустой квадрат.
 */
const CATEGORY_FALLBACK_IMAGE: Record<string, string> = {
  gpon: "/products/olt.svg",
  "gpon-olt": "/products/olt.svg",
  "gpon-onu": "/products/onu.svg",
  epon: "/products/olt.svg",
  "epon-olt": "/products/olt.svg",
  "epon-onu": "/products/onu.svg",
  xpon: "/products/olt.svg",
  switch: "/products/switch.svg",
  routers: "/products/router.svg",
  "home-router": "/products/router.svg",
  wifi: "/products/router.svg",
  modules: "/products/module.svg",
  fttx: "/products/splitter.svg",
  cable: "/products/cable.svg",
  utp: "/products/cable.svg",
  hardware: "/products/splitter.svg",
};

async function main() {
  const raw = await readFile("prisma/data/catalog.json", "utf8");
  const catalog = JSON.parse(raw) as CatalogFile;

  // В Docker сид запускается при старте контейнера. Чтобы не стирать заявки
  // при каждом перезапуске, заполняем каталог только если он пуст.
  if (process.env.SEED_IF_EMPTY === "true") {
    const existing = await prisma.product.count();
    if (existing > 0) {
      console.log(`Каталог уже заполнен (${existing} товаров) — сид пропущен.`);
      return;
    }
  }

  console.log("Чищу таблицы...");
  await prisma.inquiry.deleteMany();
  await prisma.productAttribute.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.attribute.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();

  // Категории без товаров не показываем: пустые разделы выглядят как ошибка.
  const withProducts = new Set(
    catalog.categories.filter((category) => category.productCount > 0).map((category) => category.slug),
  );
  const visibleCategories = catalog.categories.filter((category) => {
    if (withProducts.has(category.slug)) return true;
    return catalog.categories.some(
      (child) => child.parentSlug === category.slug && withProducts.has(child.slug),
    );
  });

  console.log(`Создаю категории: ${visibleCategories.length}`);
  const categoryIds = new Map<string, string>();

  for (const category of [...visibleCategories].sort((a, b) => a.sortOrder - b.sortOrder)) {
    const parentId = category.parentSlug ? categoryIds.get(category.parentSlug) : undefined;

    const created = await prisma.category.create({
      data: {
        slug: category.slug,
        name: category.name,
        description: null,
        image: null,
        sortOrder: category.sortOrder,
        parentId: parentId ?? null,
      },
    });

    categoryIds.set(category.slug, created.id);
  }

  console.log(`Создаю бренды: ${catalog.brands.length}`);
  const brandIds = new Map<string, string>();

  for (const brand of catalog.brands) {
    const created = await prisma.brand.create({ data: { slug: brand.slug, name: brand.name } });
    brandIds.set(brand.name, created.id);
  }

  console.log("Создаю справочник характеристик...");
  const attributeIds = new Map<string, string>();
  const attributeNames = new Map<string, string>();

  for (const product of catalog.products) {
    for (const spec of product.specs) {
      if (attributeIds.has(spec.name)) continue;

      const slug = uniqueSlug(slugify(spec.name), new Set(attributeNames.values()));
      attributeNames.set(spec.name, slug);

      const created = await prisma.attribute.create({
        data: { slug, name: spec.name, unit: null, sortOrder: attributeIds.size },
      });

      attributeIds.set(spec.name, created.id);
    }
  }

  console.log(`Создаю товары: ${catalog.products.length}`);
  const usedProductSlugs = new Set<string>();
  const usedSkus = new Set<string>();

  // Первый товар каждой категории даёт картинку для её карточки.
  const categoryImages = new Map<string, string>();

  for (const product of catalog.products) {
    if (!categoryIds.has(product.category)) continue;

    const slug = uniqueSlug(product.slug, usedProductSlugs);
    const sku = uniqueSlug(product.sku || product.slug, usedSkus);

    // SVG-иллюстрации оставляем только категориям: товар без фото показывает
    // аккуратный плейсхолдер, а не смесь фото и рисунков.
    const image = product.images[0] ?? null;
    const isPhoto = Boolean(product.images[0]);
    if (isPhoto && image && !categoryImages.has(product.category)) {
      categoryImages.set(product.category, image);
    }

    await prisma.product.create({
      data: {
        slug,
        name: product.name,
        sku,
        shortDescription: product.shortDescription,
        description: product.description || null,
        availability: "ON_ORDER",
        leadTime: null,
        isFeatured: false,
        categoryId: categoryIds.get(product.category)!,
        brandId: product.brand ? (brandIds.get(product.brand) ?? null) : null,
        images: image
          ? {
              create: [
                {
                  url: image,
                  alt: product.name,
                  width: isPhoto ? 900 : 800,
                  height: isPhoto ? 900 : 600,
                  sortOrder: 0,
                },
              ],
            }
          : undefined,
        attributes: {
          create: product.specs
            .filter((spec) => attributeIds.has(spec.name))
            .map((spec) => ({
              attributeId: attributeIds.get(spec.name)!,
              value: spec.value,
              numericValue: NUMERIC.test(spec.value)
                ? Number(spec.value.replace(",", "."))
                : null,
            })),
        },
      },
    });
  }

  // Картинки категорий: своя или из вложенной категории.
  for (const category of visibleCategories) {
    const own = categoryImages.get(category.slug);
    const fromChild = visibleCategories
      .filter((child) => child.parentSlug === category.slug)
      .map((child) => categoryImages.get(child.slug))
      .find(Boolean);

    const image =
      own ??
      fromChild ??
      CATEGORY_FALLBACK_IMAGE[category.slug] ??
      CATEGORY_FALLBACK_IMAGE[
        visibleCategories.find((child) => child.parentSlug === category.slug)?.slug ?? ""
      ];
    if (!image) continue;

    await prisma.category.update({
      where: { slug: category.slug },
      data: { image },
    });
  }

  // Витрина главной: по несколько товаров из разных категорий.
  const featured = await prisma.product.findMany({
    select: { id: true, category: { select: { slug: true } } },
    orderBy: { name: "asc" },
  });

  const perCategory = new Map<string, number>();
  const featuredIds: string[] = [];

  for (const product of featured) {
    const count = perCategory.get(product.category.slug) ?? 0;
    if (count >= 2) continue;
    perCategory.set(product.category.slug, count + 1);
    featuredIds.push(product.id);
    if (featuredIds.length >= 12) break;
  }

  await prisma.product.updateMany({
    where: { id: { in: featuredIds } },
    data: { isFeatured: true },
  });

  const [products, categories, brands, attributes] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.brand.count(),
    prisma.attribute.count(),
  ]);

  console.log(
    `Готово: ${products} товаров, ${categories} категорий, ${brands} брендов, ${attributes} характеристик.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
