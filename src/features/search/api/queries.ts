import "server-only";

import { cacheLife, cacheTag } from "next/cache";

import { prisma } from "@/db/client";
import { productListSelect, toProductListItem } from "@/db/mappers";
import type { ProductListItem } from "@/entities/product";

/**
 * Поиск по названию, артикулу, бренду и краткому описанию.
 * Для каталога такого размера ILIKE по индексам достаточно;
 * полнотекстовый tsvector добавим, когда товаров станет заметно больше.
 */
export async function searchProducts(query: string): Promise<ProductListItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catalog");

  const term = query.trim();
  if (term.length < 2) return [];

  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: term, mode: "insensitive" } },
        { sku: { contains: term, mode: "insensitive" } },
        { shortDescription: { contains: term, mode: "insensitive" } },
        { brand: { name: { contains: term, mode: "insensitive" } } },
      ],
    },
    select: productListSelect,
    orderBy: { name: "asc" },
    take: 48,
  });

  return products.map(toProductListItem);
}
