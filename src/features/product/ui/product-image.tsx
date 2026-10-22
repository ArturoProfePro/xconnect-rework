import Image from "next/image";
import { ImageOff } from "lucide-react";

import type { ProductImage as ProductImageData } from "@/entities/product";

type ProductImageProps = {
  image: ProductImageData | null;
  name: string;
};

export function ProductImage({ image, name }: ProductImageProps) {
  return (
    <div className="relative aspect-4/3 overflow-hidden rounded-xl border bg-muted/20">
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
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-muted-foreground">
          <ImageOff className="size-10 opacity-40" aria-hidden="true" />
          <span className="text-sm">Фото по запросу</span>
          <span className="max-w-[16rem] text-center text-xs opacity-80">
            Пришлём фотографии и даташит по запросу
          </span>
        </span>
      )}
    </div>
  );
}
