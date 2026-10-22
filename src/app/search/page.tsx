import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";

import { ProductCard } from "@/features/catalog";
import { SearchForm, searchProducts } from "@/features/search";
import { Container } from "@/shared/ui/container";

export const metadata: Metadata = {
  title: "Поиск по каталогу",
  robots: { index: false, follow: true },
};

type SearchPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

async function SearchResults({ searchParams }: SearchPageProps) {
  const raw = await searchParams;
  const value = raw.q;
  const query = (Array.isArray(value) ? value[0] : value)?.trim() ?? "";

  return (
    <>
      <div className="mt-6 max-w-xl">
        <SearchForm defaultValue={query} />
      </div>

      {query.length < 2 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Введите минимум два символа — например, «кабель», «OLT» или артикул.
        </p>
      ) : (
        <SearchResultList query={query} />
      )}
    </>
  );
}

async function SearchResultList({ query }: { query: string }) {
  const products = await searchProducts(query);

  if (products.length === 0) {
    return (
      <div className="mt-6 rounded-lg border border-dashed p-10 text-center">
        <p className="font-medium">По запросу «{query}» ничего не найдено</p>
        <p className="mt-1 text-sm text-muted-foreground">
          Попробуйте другое название или посмотрите{" "}
          <Link href="/catalog" className="text-primary hover:underline">
            весь каталог
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <>
      <p className="mt-6 text-sm text-muted-foreground">
        Найдено: {products.length}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard key={product.id} product={product} eager={index < 4} />
        ))}
      </div>
    </>
  );
}

export default function SearchPage({ searchParams }: SearchPageProps) {
  return (
    <Container className="py-8">
      <h1 className="text-3xl font-extrabold tracking-tight">Поиск по каталогу</h1>

      <Suspense
        fallback={
          <p className="mt-6 text-sm text-muted-foreground" role="status">
            Ищем…
          </p>
        }
      >
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </Container>
  );
}
