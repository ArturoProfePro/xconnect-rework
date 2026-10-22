import { Search } from "lucide-react";

import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";

type SearchFormProps = {
  defaultValue?: string;
  className?: string;
  placeholder?: string;
};

/**
 * Поиск работает без JavaScript: обычная GET-форма на /search.
 */
export function SearchForm({
  defaultValue,
  className,
  placeholder = "Кабель, OLT, SFP, бренд…",
}: SearchFormProps) {
  return (
    <form action="/search" method="get" role="search" className={cn("relative", className)}>
      <label htmlFor="global-search" className="sr-only">
        Поиск по каталогу
      </label>
      <Input
        id="global-search"
        name="q"
        type="search"
        defaultValue={defaultValue}
        placeholder={placeholder}
        className="h-11 pr-12"
      />
      <Button
        type="submit"
        variant="ghost"
        size="icon"
        aria-label="Найти"
        className="absolute top-1 right-1 size-9"
      >
        <Search className="size-5" />
      </Button>
    </form>
  );
}
