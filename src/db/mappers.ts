import type { ProductDetail, ProductListItem } from "@/entities/product";
import type { Prisma } from "@/generated/prisma/client";

/**
 * Слой преобразования Prisma → домен.
 * Фичи не должны видеть сгенерированные типы, поэтому select и маппинг живут здесь.
 */

export const productListSelect = {
  id: true,
  slug: true,
  name: true,
  sku: true,
  shortDescription: true,
  availability: true,
  leadTime: true,
  isFeatured: true,
  createdAt: true,
  brand: { select: { slug: true, name: true } },
  category: { select: { slug: true, name: true } },
  images: {
    select: { url: true, alt: true, width: true, height: true },
    orderBy: { sortOrder: "asc" },
    take: 1,
  },
  attributes: {
    select: {
      value: true,
      numericValue: true,
      attribute: { select: { slug: true, name: true, unit: true } },
    },
  },
} satisfies Prisma.ProductSelect;

export type ProductListPayload = Prisma.ProductGetPayload<{
  select: typeof productListSelect;
}>;

export function toProductListItem(product: ProductListPayload): ProductListItem {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    sku: product.sku,
    shortDescription: product.shortDescription,
    availability: product.availability,
    leadTime: product.leadTime,
    isFeatured: product.isFeatured,
    createdAt: product.createdAt.toISOString(),
    brand: product.brand,
    category: product.category,
    image: product.images[0] ?? null,
    attributes: product.attributes.map((entry) => ({
      slug: entry.attribute.slug,
      name: entry.attribute.name,
      unit: entry.attribute.unit,
      value: entry.value,
      numericValue: entry.numericValue,
    })),
  };
}

export const productDetailSelect = {
  ...productListSelect,
  description: true,
  images: {
    select: { url: true, alt: true, width: true, height: true },
    orderBy: { sortOrder: "asc" },
  },
  category: { select: { id: true, slug: true, name: true, description: true, image: true, parentId: true } },
} satisfies Prisma.ProductSelect;

export type ProductDetailPayload = Prisma.ProductGetPayload<{
  select: typeof productDetailSelect;
}>;

export function toProductDetail(product: ProductDetailPayload): ProductDetail {
  const list = toProductListItem({
    ...product,
    images: product.images.slice(0, 1),
    category: { slug: product.category.slug, name: product.category.name },
  });

  return {
    ...list,
    description: product.description,
    images: product.images,
    category: product.category,
  };
}
