import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Package, Phone, ShieldCheck, Truck } from "lucide-react";

import { categoryPath, productPath } from "@/entities/category";
import { availabilityLabel, availabilityVariant } from "@/entities/product";
import { ProductCard } from "@/features/catalog";
import { InquiryForm } from "@/features/inquiry";
import {
  getProductBySlug,
  getProductPaths,
  getRelatedProducts,
  ProductImage,
  SpecTable,
} from "@/features/product";
import { site } from "@/shared/config/site";
import { Badge } from "@/shared/ui/badge";
import { Breadcrumbs } from "@/shared/ui/breadcrumbs";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

type ProductPageProps = {
  params: Promise<{ category: string; slug: string }>;
};

export async function generateStaticParams() {
  return getProductPaths();
}

// Блокирующая страница: нужен корректный 404 для несуществующего товара.
export const instant = false;


export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) return {};

  const description =
    product.shortDescription ??
    product.description?.slice(0, 160) ??
    `${product.name} — цена по запросу, доставка по Казахстану.`;

  return {
    title: `${product.name} — цена по запросу`,
    description,
    alternates: { canonical: productPath(product.category.slug, product.slug) },
    openGraph: {
      title: product.name,
      description,
      type: "website",
      images: product.image ? [{ url: product.image.url, alt: product.image.alt }] : undefined,
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { category: categorySlug, slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product || product.category.slug !== categorySlug) notFound();

  const related = await getRelatedProducts(categorySlug, product.id, 4);
  const canonical = `${site.url}${productPath(product.category.slug, product.slug)}`;

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.description ?? product.shortDescription ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand.name } : undefined,
    category: product.category.name,
    image: product.image ? `${site.url}${product.image.url}` : undefined,
    offers: {
      "@type": "Offer",
      url: canonical,
      availability:
        product.availability === "IN_STOCK"
          ? "https://schema.org/InStock"
          : "https://schema.org/PreOrder",
      seller: { "@type": "Organization", name: site.name },
      // Цена не публикуется: каталог работает по запросу.
    },
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Главная", item: site.url },
      { "@type": "ListItem", position: 2, name: "Каталог", item: `${site.url}/catalog` },
      {
        "@type": "ListItem",
        position: 3,
        name: product.category.name,
        item: `${site.url}${categoryPath(product.category.slug)}`,
      },
      { "@type": "ListItem", position: 4, name: product.name, item: canonical },
    ],
  };

  return (
    <Container className="py-6 lg:py-8">
      <Breadcrumbs
        items={[
          { label: "Каталог", href: "/catalog" },
          { label: product.category.name, href: categoryPath(product.category.slug) },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        <ProductImage image={product.image} name={product.name} />

        <div>
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {product.brand ? (
              <span className="font-medium text-foreground">{product.brand.name}</span>
            ) : null}
            <span aria-hidden="true">·</span>
            <span className="font-mono">{product.sku}</span>
          </div>

          <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-balance sm:text-3xl">
            {product.name}
          </h1>

          {product.shortDescription ? (
            <p className="mt-2 text-muted-foreground">{product.shortDescription}</p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Badge variant={availabilityVariant[product.availability]}>
              {availabilityLabel[product.availability]}
            </Badge>
            {product.leadTime ? (
              <span className="text-sm text-muted-foreground">{product.leadTime}</span>
            ) : null}
          </div>

          <div className="mt-6 rounded-lg border bg-muted/20 p-4">
            <p className="font-semibold">Цена по запросу</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Укажите количество — вернёмся с ценой, наличием и сроком поставки.
            </p>

            <div className="mt-4 flex flex-wrap gap-2">
              <Button asChild size="lg">
                <Link href="#request">
                  Запросить цену
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href={site.contacts.phoneHref}>
                  <Phone className="size-4" aria-hidden="true" />
                  {site.contacts.phone}
                </a>
              </Button>
            </div>
          </div>

          <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            <li className="flex items-start gap-2">
              <Package className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-muted-foreground">Артикул</p>
                <p className="font-mono">{product.sku}</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Truck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-muted-foreground">Доставка</p>
                <p>Алматы — в день заказа</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-muted-foreground">Гарантия</p>
                <p>Гарантия производителя</p>
              </div>
            </li>
            <li className="flex items-start gap-2">
              <Package className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="text-muted-foreground">Наличие</p>
                <p>{availabilityLabel[product.availability]}</p>
              </div>
            </li>
          </ul>
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-10">
          {product.description ? (
            <section>
              <h2 className="text-xl font-bold tracking-tight">Описание</h2>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
                {product.description}
              </p>
            </section>
          ) : null}

          <section>
            <h2 className="text-xl font-bold tracking-tight">Характеристики</h2>
            <div className="mt-3">
              <SpecTable specs={product.attributes} />
            </div>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div id="request" className="scroll-mt-24 rounded-xl border bg-card p-5">
            <h2 className="text-lg font-bold tracking-tight">Запросить цену</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Ответим в рабочее время, обычно в течение часа.
            </p>
            <div className="mt-4">
              <InquiryForm productId={product.id} source={`product:${product.sku}`} />
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mt-14">
          <h2 className="text-xl font-bold tracking-tight">Похожие товары</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
    </Container>
  );
}
