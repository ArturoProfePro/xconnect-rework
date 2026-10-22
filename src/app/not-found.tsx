import Link from "next/link";

import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

export default function NotFound() {
  return (
    <Container className="py-20 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight">Страница не найдена</h1>
      <p className="mx-auto mt-2 max-w-md text-muted-foreground">
        Возможно, ссылка устарела или товар больше не поставляется. Посмотрите каталог — там
        актуальный список.
      </p>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/catalog">Перейти в каталог</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">На главную</Link>
        </Button>
      </div>
    </Container>
  );
}
