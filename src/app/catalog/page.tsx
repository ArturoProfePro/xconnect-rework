import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { categoryPath } from "@/entities/category";
import { CategoryCard, getCategoryTree } from "@/features/catalog";
import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { Container } from "@/shared/ui/container";

export const metadata: Metadata = {
  title: "Каталог оборудования",
  description:
    "Каталог оборудования для оптических сетей: GPON OLT и ONU, коммутаторы, оптический кабель, модули SFP и компоненты FTTX.",
  alternates: { canonical: "/catalog" },
};

export default async function CatalogPage() {
  const categories = await getCategoryTree();

  return (
    <Container className="py-6 lg:py-10">
      <Breadcrumbs items={[{ label: "Каталог" }]} />

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Каталог оборудования</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Всё для построения оптической сети: станционное и абонентское оборудование GPON,
        коммутаторы, кабель и монтажные компоненты.
      </p>

      <div className="mt-8 space-y-10">
        {categories.map((category) => (
          <section key={category.slug}>
            <div className="flex flex-wrap items-end justify-between gap-3 border-b pb-3">
              <div>
                <h2 className="text-xl font-bold tracking-tight">
                  <Link href={categoryPath(category.slug)} className="hover:text-primary">
                    {category.name}
                  </Link>
                </h2>
                {category.description ? (
                  <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
                    {category.description}
                  </p>
                ) : null}
              </div>

              <Link
                href={categoryPath(category.slug)}
                className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline"
              >
                Перейти в раздел
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>

            {category.children.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {category.children.map((child) => (
                  <CategoryCard key={child.slug} category={child} />
                ))}
              </div>
            ) : null}
          </section>
        ))}
      </div>
    </Container>
  );
}
