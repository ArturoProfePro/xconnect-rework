import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";

import { productPath } from "@/entities/category";
import { availabilityLabel, availabilityVariant, type ProductListItem } from "@/entities/product";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { cn } from "@/shared/lib/utils";

type ProductCardProps = {
  product: ProductListItem;
  className?: string;
  /** Первые карточки в сетке грузим сразу: они попадают в LCP. */
  eager?: boolean;
};

export function ProductCard({ product, className, eager = false }: ProductCardProps) {
  const href = productPath(product.category.slug, product.slug);

  return (
    <article
      className={cn(
        "group flex h-full flex-col rounded-xl border bg-card p-4 shadow-card transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-card-hover",
        className,
      )}
    >
      <Link href={href} className="relative block aspect-4/3 overflow-hidden rounded-lg bg-muted/30">
        {product.image ? (
          <Image
            src={product.image.url}
            alt={product.image.alt}
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 280px"
            className="object-contain p-2 transition-transform duration-300 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <ImageOff className="size-8 opacity-40" aria-hidden="true" />
            <span className="text-[11px] tracking-wide uppercase">Фото по запросу</span>
          </span>
        )}
      </Link>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
        {product.brand ? <span className="font-medium text-foreground/70">{product.brand.name}</span> : null}
        <span aria-hidden="true">·</span>
        <span className="font-mono">{product.sku}</span>
      </div>

      <h3 className="mt-1 text-sm leading-snug font-semibold">
        <Link href={href} className="hover:text-primary">
          {product.name}
        </Link>
      </h3>

      {product.shortDescription ? (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{product.shortDescription}</p>
      ) : null}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        <Badge variant={availabilityVariant[product.availability]}>
          {availabilityLabel[product.availability]}
        </Badge>
        <Button asChild size="sm" variant="outline" className="w-full sm:w-auto">
          <Link href={href}>Запросить цену</Link>
        </Button>
      </div>
    </article>
  );
}
