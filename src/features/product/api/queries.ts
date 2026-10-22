import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { prisma } from "@/db/client";
import {
  productDetailSelect,
  productListSelect,
  toProductDetail,
  toProductListItem,
} from "@/db/mappers";
import type { ProductDetail, ProductListItem } from "@/entities/product";

export async function getProductBySlug(slug: string): Promise<ProductDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const product = await prisma.product.findUnique({
    where: { slug },
    select: productDetailSelect,
  });

  return product ? toProductDetail(product) : null;
}

export async function getRelatedProducts(
  categorySlug: string,
  excludeProductId: string,
  limit = 4,
): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const products = await prisma.product.findMany({
    where: { category: { slug: categorySlug }, id: { not: excludeProductId } },
    select: productListSelect,
    orderBy: { name: "asc" },
    take: limit,
  });

  return products.map(toProductListItem);
}

export async function getProductPaths(): Promise<{ category: string; slug: string }[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const rows = await prisma.product.findMany({
    select: { slug: true, category: { select: { slug: true } } },
  });

  return rows.map((row) => ({ category: row.category.slug, slug: row.slug }));
}
