import type { Metadata } from "next";

import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata: Metadata = {
  title: "Гарантия",
  description:
    "Гарантийные обязательства на оборудование и кабель, порядок возврата и сервисного обращения.",
  alternates: { canonical: "/warranty" },
};

export default function WarrantyPage() {
  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="Гарантия"
        description="Гарантия производителя на всё оборудование, плюс наша поддержка на этапе внедрения."
        crumbs={[{ label: "Гарантия" }]}
      />

      <div className="mt-8 max-w-3xl space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-bold text-foreground">Срок гарантии</h2>
          <p className="mt-2">
            Гарантийный срок устанавливается производителем и указывается в документации на
            товар. Для большинства позиций каталога он составляет от 12 до 36 месяцев с даты
            отгрузки.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Что покрывается</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Производственные дефекты оборудования и кабеля.</li>
            <li>Несоответствие заявленным характеристикам.</li>
            <li>Отказ оборудования при соблюдении условий эксплуатации.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Что не покрывается</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5">
            <li>Механические повреждения при монтаже и эксплуатации.</li>
            <li>Повреждения из-за нарушения условий прокладки или питания.</li>
            <li>Следы самостоятельного ремонта или изменения прошивки.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Как обратиться</h2>
          <p className="mt-2">
            Напишите на почту или в WhatsApp, приложите артикул, серийный номер и описание
            проблемы. Мы подтвердим гарантийный случай и согласуем замену или ремонт.
          </p>
        </section>
      </div>
    </Container>
  );
}
