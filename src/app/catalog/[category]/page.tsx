import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { categoryPath } from "@/entities/category";
import {
  CategoryListing,
  CategoryListingSkeleton,
  getAllCategories,
  getCategoryBySlug,
  getCategorySlugs,
} from "@/features/catalog";
import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { Container } from "@/shared/ui/container";

type CategoryPageProps = {
  params: Promise<{ category: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateStaticParams() {
  const slugs = await getCategorySlugs();
  return slugs.map((category) => ({ category }));
}

// Страница не может отрендериться без данных категории, поэтому блокирующая:
// это позволяет отдавать честный 404 на неизвестный slug вместо стриминга со статусом 200.
export const instant = false;

// Все категории известны на этапе сборки: неизвестный slug должен отдавать 404,

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) return {};

  return {
    title: category.name,
    description:
      category.description ??
      `${category.name} — купить в Алматы с доставкой по Казахстану.`,
    alternates: { canonical: categoryPath(category.slug) },
    openGraph: {
      title: category.name,
      description: category.description ?? undefined,
      url: categoryPath(category.slug),
    },
  };
}

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { category: slug } = await params;
  const category = await getCategoryBySlug(slug);

  if (!category) notFound();

  const parentCategory = category.parentId
    ? (await getAllCategories()).find((item) => item.id === category.parentId)
    : undefined;

  return (
    <Container className="py-6 lg:py-8">
      <Breadcrumbs
        items={[
          { label: "Каталог", href: "/catalog" },
          ...(parentCategory
            ? [{ label: parentCategory.name, href: categoryPath(parentCategory.slug) }]
            : []),
          { label: category.name },
        ]}
      />

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{category.name}</h1>
          {category.description ? (
            <p className="mt-2 max-w-3xl text-muted-foreground">{category.description}</p>
          ) : null}
        </div>
      </div>

      {category.children.length > 0 ? (
        <nav aria-label="Подразделы" className="mt-4 flex flex-wrap gap-2">
          {category.children.map((child) => (
            <Link
              key={child.slug}
              href={categoryPath(child.slug)}
              className="rounded-full border px-3 py-1 text-sm transition-colors hover:border-primary/40 hover:text-primary"
            >
              {child.name}
            </Link>
          ))}
        </nav>
      ) : null}

      <Suspense fallback={<CategoryListingSkeleton />}>
        <CategoryListing category={category} searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
