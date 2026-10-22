import type { Metadata } from "next";

import { site } from "@/shared/config/site";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata: Metadata = {
  title: "Доставка и оплата",
  description:
    "Условия доставки оборудования по Алматы и Казахстану, способы оплаты и документы для юридических лиц.",
  alternates: { canonical: "/delivery" },
};

export default function DeliveryPage() {
  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="Доставка и оплата"
        description="Работаем с юридическими и физическими лицами. Отгружаем со склада в Алматы."
        crumbs={[{ label: "Доставка и оплата" }]}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-bold tracking-tight">Доставка</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="rounded-lg border bg-card p-4">
              <dt className="font-medium">Алматы</dt>
              <dd className="mt-1 text-muted-foreground">
                Доставка в день заказа при оформлении до 15:00. Самовывоз со склада —
                бесплатно.
              </dd>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <dt className="font-medium">Регионы Казахстана</dt>
              <dd className="mt-1 text-muted-foreground">
                Отправляем транспортными компаниями или через курьерскую службу. Стоимость
                рассчитывается по весу и направлению.
              </dd>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <dt className="font-medium">Крупногабаритные позиции</dt>
              <dd className="mt-1 text-muted-foreground">
                Барабаны кабеля и стойки — отдельный расчёт, срок согласовываем при заказе.
              </dd>
            </div>
          </dl>
        </section>

        <section>
          <h2 className="text-lg font-bold tracking-tight">Оплата</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div className="rounded-lg border bg-card p-4">
              <dt className="font-medium">Безналичный расчёт</dt>
              <dd className="mt-1 text-muted-foreground">
                Счёт на оплату для ТОО и ИП. Полный пакет документов: счёт, накладная,
                счёт-фактура.
              </dd>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <dt className="font-medium">Оплата картой</dt>
              <dd className="mt-1 text-muted-foreground">
                Для физических лиц — перевод или оплата картой при получении.
              </dd>
            </div>
            <div className="rounded-lg border bg-card p-4">
              <dt className="font-medium">Отсрочка</dt>
              <dd className="mt-1 text-muted-foreground">
                Обсуждается индивидуально для постоянных клиентов.
              </dd>
            </div>
          </dl>
        </section>
      </div>

      <p className="mt-8 text-sm text-muted-foreground">
        Вопросы по доставке —{" "}
        <a href={site.contacts.phoneHref} className="text-primary hover:underline">
          {site.contacts.phone}
        </a>
        , {site.contacts.hours}.
      </p>
    </Container>
  );
}
