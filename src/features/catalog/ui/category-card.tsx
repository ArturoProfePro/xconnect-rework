import Image from "next/image";
import Link from "next/link";

import { categoryPath, type CategoryCard as CategoryCardData } from "@/entities/category";
import { productCountLabel } from "@/shared/lib/plural";
import { cn } from "@/shared/lib/utils";

type CategoryCardProps = {
  category: CategoryCardData;
  className?: string;
};

export function CategoryCard({ category, className }: CategoryCardProps) {
  return (
    <Link
      href={categoryPath(category.slug)}
      className={cn(
        "group flex flex-col rounded-xl border bg-card p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover",
        className,
      )}
    >
      <div className="relative aspect-square overflow-hidden rounded-lg bg-muted">
        {category.image ? (
          <Image
            src={category.image}
            alt={category.name}
            fill
            sizes="(max-width: 640px) 45vw, (max-width: 1024px) 30vw, 200px"
            className="object-contain p-3 transition-transform duration-300 group-hover:scale-105"
          />
        ) : null}
      </div>
      <div className="mt-3 text-sm font-semibold group-hover:text-primary">{category.name}</div>
      <div className="mt-0.5 text-xs text-muted-foreground">
        {productCountLabel(category.productCount)}
      </div>
    </Link>
  );
}
