import type { Metadata } from "next";
import Link from "next/link";
import { Cable, Network, Settings2, Wrench } from "lucide-react";

import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";
import { Button } from "@/shared/ui/button";

export const metadata: Metadata = {
  title: "Услуги",
  description:
    "Инжиниринг оптических сетей, подбор оборудования, проектирование и техническая поддержка в Казахстане.",
  alternates: { canonical: "/services" },
};

const services = [
  {
    icon: Network,
    title: "Проектирование сети доступа",
    text: "Считаем бюджет оптической линии, подбираем сплиттеры и оборудование под плотность абонентов.",
  },
  {
    icon: Cable,
    title: "Подбор кабеля и трасс",
    text: "Помогаем выбрать кабель для подвеса, канализации или FTTH с учётом нагрузок и условий прокладки.",
  },
  {
    icon: Settings2,
    title: "Настройка и внедрение",
    text: "Конфигурируем OLT и ONU, настраиваем профили, VLAN и мониторинг.",
  },
  {
    icon: Wrench,
    title: "Техническая поддержка",
    text: "Разбираем проблемы совместимости и качества линии на этапе эксплуатации.",
  },
];

export default function ServicesPage() {
  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="Услуги"
        description="Инженерная часть важнее прайса: помогаем спроектировать сеть и не купить лишнего."
        crumbs={[{ label: "Услуги" }]}
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {services.map((service) => (
          <section key={service.title} className="rounded-lg border bg-card p-5">
            <service.icon className="size-6 text-primary" aria-hidden="true" />
            <h2 className="mt-3 font-semibold">{service.title}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{service.text}</p>
          </section>
        ))}
      </div>

      <div className="mt-10 rounded-xl border bg-muted/20 p-6">
        <h2 className="text-lg font-bold tracking-tight">Есть проект или спецификация?</h2>
        <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
          Пришлите список позиций — проверим совместимость, наличие и предложим замену, если
          чего-то нет на складе.
        </p>
        <Button asChild className="mt-4">
          <Link href="/contacts">Отправить спецификацию</Link>
        </Button>
      </div>
    </Container>
  );
}
