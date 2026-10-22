import type { Metadata } from "next";
import Link from "next/link";

import { categoryPath, productPath } from "@/entities/category";
import { getAllCategories, getAllProducts } from "@/features/catalog";
import { companyLinks, infoLinks } from "@/shared/config/site";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata: Metadata = {
  title: "Карта сайта",
  description: "Все разделы каталога и страницы сайта в одном месте.",
  alternates: { canonical: "/sitemap-page" },
};

export default async function SitemapPage() {
  const [categories, products] = await Promise.all([getAllCategories(), getAllProducts()]);

  const byCategory = new Map<string, typeof products>();
  for (const product of products) {
    const list = byCategory.get(product.category.slug) ?? [];
    list.push(product);
    byCategory.set(product.category.slug, list);
  }

  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="Карта сайта"
        description="Полный список разделов каталога и страниц сайта."
        crumbs={[{ label: "Карта сайта" }]}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav aria-label="Разделы сайта" className="space-y-6 text-sm">
          <div>
            <h2 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Страницы
            </h2>
            <ul className="mt-2 space-y-1.5">
              <li>
                <Link href="/" className="hover:text-primary">
                  Главная
                </Link>
              </li>
              <li>
                <Link href="/catalog" className="hover:text-primary">
                  Каталог
                </Link>
              </li>
              {companyLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:text-primary">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="space-y-8">
          {categories
            .filter((category) => category.parentId === null)
            .map((category) => {
              const children = categories.filter((child) => child.parentId === category.id);
              const direct = byCategory.get(category.slug) ?? [];

              return (
                <section key={category.slug}>
                  <h2 className="border-b pb-2 text-lg font-bold tracking-tight">
                    <Link href={categoryPath(category.slug)} className="hover:text-primary">
                      {category.name}
                    </Link>
                  </h2>

                  {children.length > 0 ? (
                    <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                      {children.map((child) => (
                        <li key={child.slug}>
                          <Link href={categoryPath(child.slug)} className="hover:text-primary">
                            {child.name}
                          </Link>
                          <ul className="mt-1 ml-3 space-y-1 border-l pl-3 text-muted-foreground">
                            {(byCategory.get(child.slug) ?? []).map((product) => (
                              <li key={product.id}>
                                <Link
                                  href={productPath(child.slug, product.slug)}
                                  className="hover:text-primary"
                                >
                                  {product.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
                      {direct.map((product) => (
                        <li key={product.id}>
                          <Link
                            href={productPath(category.slug, product.slug)}
                            className="hover:text-primary"
                          >
                            {product.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}
        </div>
      </div>
    </Container>
  );
}
