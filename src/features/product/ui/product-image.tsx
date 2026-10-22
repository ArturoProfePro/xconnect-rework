import Image from "next/image";

import type { ProductImage as ProductImageData } from "@/entities/product";

type ProductImageProps = {
  image: ProductImageData | null;
  name: string;
};

export function ProductImage({ image, name }: ProductImageProps) {
  return (
    <div className="relative aspect-4/3 overflow-hidden rounded-xl border bg-muted/30">
      {image ? (
        <Image
          src={image.url}
          alt={image.alt || name}
          fill
          loading="eager"
          sizes="(max-width: 1024px) 100vw, 560px"
          className="object-contain p-6"
        />
      ) : (
        <span className="absolute inset-0 grid place-items-center text-sm text-muted-foreground">
          Изображение недоступно
        </span>
      )}
    </div>
  );
}
