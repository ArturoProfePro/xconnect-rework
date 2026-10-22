/**
 * Доменные типы товара.
 * Намеренно не зависят от Prisma: сгенерированные типы живут только в слое db.
 */

import type { CategorySummary } from "@/entities/category";

export type Availability = "IN_STOCK" | "ON_ORDER" | "PREORDER";

export const availabilityLabel: Record<Availability, string> = {
  IN_STOCK: "В наличии",
  ON_ORDER: "Под заказ",
  PREORDER: "Предзаказ",
};

export const availabilityVariant: Record<
  Availability,
  "success" | "warning" | "muted"
> = {
  IN_STOCK: "success",
  ON_ORDER: "warning",
  PREORDER: "muted",
};

export type ProductImage = {
  url: string;
  alt: string;
  width: number;
  height: number;
};

export type ProductAttributeValue = {
  slug: string;
  name: string;
  unit: string | null;
  value: string;
  numericValue: number | null;
};

export type BrandSummary = {
  slug: string;
  name: string;
};

export type ProductListItem = {
  id: string;
  slug: string;
  name: string;
  sku: string;
  shortDescription: string | null;
  availability: Availability;
  leadTime: string | null;
  isFeatured: boolean;
  createdAt: string;
  brand: BrandSummary | null;
  category: BrandSummary;
  image: ProductImage | null;
  attributes: ProductAttributeValue[];
};

export type ProductDetail = Omit<ProductListItem, "category"> & {
  description: string | null;
  images: ProductImage[];
  category: CategorySummary;
};
