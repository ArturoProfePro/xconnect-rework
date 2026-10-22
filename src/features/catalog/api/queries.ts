import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { prisma } from "@/db/client";
import { productListSelect, toProductListItem } from "@/db/mappers";
import type { CategoryCard, CategorySummary } from "@/entities/category";
import type { ProductListItem } from "@/entities/product";

/**
 * Чтение каталога. Каждая функция кэшируется через Cache Components:
 * данные каталога меняются редко, поэтому пересборка не нужна на каждый запрос.
 */

const categorySelect = {
  id: true,
  slug: true,
  name: true,
  description: true,
  image: true,
  parentId: true,
} as const;

const buildTree = (
  rows: CategorySummary[],
  counts: Map<string, number>,
): CategoryCard[] => {
  const withCounts = rows.map((row) => ({
    ...row,
    productCount: counts.get(row.id) ?? 0,
    children: [] as CategoryCard[],
  }));

  const byId = new Map(withCounts.map((row) => [row.id, row]));

  for (const row of withCounts) {
    if (!row.parentId) continue;
    byId.get(row.parentId)?.children.push(row);
  }

  return withCounts
    .filter((row) => row.parentId === null)
    .map((row) => ({
      ...row,
      productCount: row.productCount + row.children.reduce((sum, child) => sum + child.productCount, 0),
    }));
};

export async function getCategoryTree(): Promise<CategoryCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [rows, grouped] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: categorySelect }),
    prisma.product.groupBy({ by: ["categoryId"], _count: { _all: true } }),
  ]);

  const counts = new Map(grouped.map((entry) => [entry.categoryId, entry._count._all]));

  return buildTree(rows, counts);
}

export async function getAllCategories(): Promise<CategoryCard[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [rows, grouped] = await Promise.all([
    prisma.category.findMany({ orderBy: { sortOrder: "asc" }, select: categorySelect }),
    prisma.product.groupBy({ by: ["categoryId"], _count: { _all: true } }),
  ]);

  const counts = new Map(grouped.map((entry) => [entry.categoryId, entry._count._all]));

  return rows.map((row) => ({
    ...row,
    productCount: counts.get(row.id) ?? 0,
    children: [],
  }));
}

export async function getCategoryBySlug(slug: string): Promise<CategoryCard | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const category = await prisma.category.findUnique({
    where: { slug },
    select: { ...categorySelect, children: { select: categorySelect, orderBy: { sortOrder: "asc" } } },
  });

  if (!category) return null;

  const descendantSlugs = [category.slug, ...category.children.map((child) => child.slug)];

  const grouped = await prisma.product.groupBy({
    by: ["categoryId"],
    where: { category: { slug: { in: descendantSlugs } } },
    _count: { _all: true },
  });

  const countsByCategoryId = new Map(grouped.map((entry) => [entry.categoryId, entry._count._all]));
  const bySlug = new Map(
    [category, ...category.children].map((row) => [row.slug, countsByCategoryId.get(row.id) ?? 0]),
  );

  const children = category.children.map((child) => ({
    ...child,
    productCount: bySlug.get(child.slug) ?? 0,
    children: [],
  }));

  return {
    id: category.id,
    slug: category.slug,
    name: category.name,
    description: category.description,
    image: category.image,
    parentId: category.parentId,
    productCount: children.reduce((sum, child) => sum + child.productCount, bySlug.get(category.slug) ?? 0),
    children,
  };
}

/**
 * Товары категории вместе с подкатегориями.
 * Для 30–1000 товаров дешевле забрать их одним запросом и отфильтровать в памяти,
 * чем строить сложный SQL на каждый фильтр. Когда каталог вырастет — заменить на запрос с where.
 */
export async function getProductsByCategorySlugs(slugs: string[]): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const products = await prisma.product.findMany({
    where: { category: { slug: { in: slugs } } },
    select: productListSelect,
    orderBy: { createdAt: "desc" },
  });

  return products.map(toProductListItem);
}

export async function getFeaturedProducts(limit = 8): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  // На витрину берём только товары с реальными фото: смесь фото и плейсхолдеров
  // выглядит неаккуратно. Приоритет — отмеченные как популярные.
  const products = await prisma.product.findMany({
    where: { images: { some: {} } },
    select: productListSelect,
    orderBy: [{ isFeatured: "desc" }, { name: "asc" }],
    take: limit,
  });

  return products.map(toProductListItem);
}

export async function getAllProducts(): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const products = await prisma.product.findMany({
    select: productListSelect,
    orderBy: { name: "asc" },
  });

  return products.map(toProductListItem);
}

export async function getCategorySlugs(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const rows = await prisma.category.findMany({ select: { slug: true } });
  return rows.map((row) => row.slug);
}

export async function getCatalogStats(): Promise<{
  products: number;
  brands: number;
  categories: number;
}> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const [products, brands, categories] = await Promise.all([
    prisma.product.count(),
    prisma.brand.count(),
    prisma.category.count({ where: { parentId: null } }),
  ]);

  return { products, brands, categories };
}
