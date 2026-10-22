import type { Metadata } from "next";

import { getCatalogStats } from "@/features/catalog";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata: Metadata = {
  title: "О компании",
  description:
    "Xconnect — поставщик оборудования для оптических сетей в Казахстане. Инжиниринг, подбор оборудования, техническая поддержка.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const stats = await getCatalogStats();

  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="О компании"
        description="Поставляем оборудование для оптических сетей и помогаем инженерам строить сети, которые работают."
        crumbs={[{ label: "О компании" }]}
      />

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">
          <p>
            Xconnect работает с операторами связи, интернет-провайдерами и системными
            интеграторами Казахстана. Наш профиль — пассивные оптические сети: GPON, магистральные
            линки, кабельные трассы и монтажные компоненты.
          </p>
          <p>
            Мы не просто продаём оборудование. Инженерный опыт позволяет подобрать совместимые
            компоненты, проверить бюджет оптической линии и предложить решение под конкретный
            проект, а не «то, что есть на складе».
          </p>
          <p>
            Команда имеет международные сертификации: 2×CCIE, JNCIE, 3×CCNP. Это значит, что
            вопросы по настройке и совместимости решает инженер, а не менеджер по продажам.
          </p>

          <section>
            <h2 className="text-lg font-bold text-foreground">Чем занимаемся</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5">
              <li>Поставка оборудования GPON: OLT, ONU, сплиттеры, компоненты FTTX.</li>
              <li>Оптический кабель для подвеса, канализации и абонентских линий.</li>
              <li>Коммутаторы и маршрутизаторы для операторских и корпоративных сетей.</li>
              <li>Инжиниринг: проектирование и моделирование сетевой инфраструктуры.</li>
              <li>Техническая поддержка на этапе внедрения и эксплуатации.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-foreground">Как мы работаем</h2>
            <ol className="mt-3 list-decimal space-y-2 pl-5">
              <li>Получаем задачу или спецификацию.</li>
              <li>Проверяем совместимость и наличие, предлагаем аналоги при необходимости.</li>
              <li>Считаем стоимость и срок поставки.</li>
              <li>Отгружаем и остаёмся на связи на этапе монтажа и настройки.</li>
            </ol>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border bg-card p-5">
            <h2 className="text-sm font-semibold tracking-wide uppercase">В цифрах</h2>
            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-xs text-muted-foreground">Позиций в каталоге</dt>
                <dd className="text-2xl font-bold tabular-nums">{stats.products}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Производителей</dt>
                <dd className="text-2xl font-bold tabular-nums">{stats.brands}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Разделов каталога</dt>
                <dd className="text-2xl font-bold tabular-nums">{stats.categories}</dd>
              </div>
            </dl>
          </div>

          <div className="rounded-xl border bg-muted/30 p-5">
            <h2 className="text-sm font-semibold tracking-wide uppercase">Сертификации</h2>
            <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
              <li>2×CCIE</li>
              <li>JNCIE</li>
              <li>3×CCNP</li>
            </ul>
          </div>
        </aside>
      </div>
    </Container>
  );
}
