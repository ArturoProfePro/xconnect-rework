import type { MetadataRoute } from "next";

import { categoryPath, productPath } from "@/entities/category";
import { getAllCategories, getAllProducts } from "@/features/catalog";
import { site } from "@/shared/config/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, products] = await Promise.all([getAllCategories(), getAllProducts()]);
  const now = new Date();

  const staticPages: MetadataRoute.Sitemap = [
    { url: site.url, lastModified: now, priority: 1, changeFrequency: "weekly" },
    { url: `${site.url}/catalog`, lastModified: now, priority: 0.9, changeFrequency: "weekly" },
    { url: `${site.url}/about`, lastModified: now, priority: 0.6, changeFrequency: "monthly" },
    { url: `${site.url}/services`, lastModified: now, priority: 0.7, changeFrequency: "monthly" },
    { url: `${site.url}/delivery`, lastModified: now, priority: 0.5, changeFrequency: "yearly" },
    { url: `${site.url}/warranty`, lastModified: now, priority: 0.5, changeFrequency: "yearly" },
    { url: `${site.url}/contacts`, lastModified: now, priority: 0.8, changeFrequency: "monthly" },
    { url: `${site.url}/privacy`, lastModified: now, priority: 0.2, changeFrequency: "yearly" },
    { url: `${site.url}/sitemap-page`, lastModified: now, priority: 0.3, changeFrequency: "monthly" },
  ];

  const categoryPages: MetadataRoute.Sitemap = categories.map((category) => ({
    url: `${site.url}${categoryPath(category.slug)}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const productPages: MetadataRoute.Sitemap = products.map((product) => ({
    url: `${site.url}${productPath(product.category.slug, product.slug)}`,
    lastModified: new Date(product.createdAt),
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  return [...staticPages, ...categoryPages, ...productPages];
}
