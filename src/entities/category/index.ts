/**
 * Категория каталога. Один уровень вложенности: раздел → подраздел.
 */

export type CategorySummary = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
};

export type CategoryCard = CategorySummary & {
  productCount: number;
  children: CategoryCard[];
};

export type CategoryNode = CategoryCard;

export const categoryPath = (slug: string) => `/catalog/${slug}`;

export const productPath = (categorySlug: string, productSlug: string) =>
  `/catalog/${categorySlug}/${productSlug}`;
