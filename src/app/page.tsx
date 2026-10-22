import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";

import {
  CategoryCard,
  getCatalogStats,
  getCategoryTree,
  getFeaturedProducts,
  ProductCard,
} from "@/features/catalog";
import { InquiryForm } from "@/features/inquiry";
import { site } from "@/shared/config/site";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

const advantages = [
  {
    icon: PackageCheck,
    title: "Наличие на складе",
    text: "Ходовые позиции кабеля и оборудования отгружаем в день заказа.",
  },
  {
    icon: Truck,
    title: "Доставка по Казахстану",
    text: "Алматы — в день заказа. В регионы — транспортными компаниями.",
  },
  {
    icon: ShieldCheck,
    title: "Гарантия и документы",
    text: "Сертификаты соответствия, гарантия производителя, полный пакет документов.",
  },
  {
    icon: Headphones,
    title: "Техническая поддержка",
    text: "Помогаем подобрать оборудование и разобраться с настройкой.",
  },
];

export default async function HomePage() {
  const [categories, featured, stats] = await Promise.all([
    getCategoryTree(),
    getFeaturedProducts(8),
    getCatalogStats(),
  ]);

  const heroImage =
    categories.find((category) => category.slug === "gpon-olt")?.image ??
    categories.find((category) => category.slug === "switch")?.image ??
    categories.find((category) => category.slug === "gpon")?.image ??
    categories.find((category) => category.image)?.image ??
    "/products/olt.svg";

  const statsItems = [
    { label: "позиций в каталоге", value: stats.products },
    { label: "производителей", value: stats.brands },
    { label: "категорий", value: stats.categories },
  ];

  return (
    <>
      <section className="border-b bg-linear-to-b from-primary/5 via-background to-background">
        <Container className="grid gap-10 py-12 lg:grid-cols-2 lg:items-center lg:py-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border bg-background px-3 py-1 text-xs font-medium">
              <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
              Склад в Алматы, отгрузка по Казахстану
            </p>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl lg:text-5xl">
              Оборудование для оптических сетей: от кабеля до OLT
            </h1>

            <p className="mt-4 max-w-xl text-base text-muted-foreground lg:text-lg">
              GPON, коммутаторы, оптический кабель и компоненты FTTX. Подбираем комплект под
              проект, считаем стоимость и держим ходовые позиции на складе.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/catalog">
                  Смотреть каталог
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="#request">Запросить цену</Link>
              </Button>
            </div>

            <dl className="mt-8 grid max-w-md grid-cols-3 gap-4 border-t pt-6">
              {statsItems.map((item) => (
                <div key={item.label}>
                  <dt className="text-xs text-muted-foreground">{item.label}</dt>
                  <dd className="mt-1 text-2xl font-bold tabular-nums">{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative aspect-4/3 overflow-hidden rounded-2xl border bg-muted/30">
            <Image
              src={heroImage}
              alt="Оборудование Xconnect для оптических сетей"
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 560px"
              className="object-contain p-8"
            />
          </div>
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Категории</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Всё для построения сети доступа и магистрали
              </p>
            </div>
            <Link href="/catalog" className="text-sm font-medium text-primary hover:underline">
              Весь каталог
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {categories.map((category) => (
              <CategoryCard key={category.slug} category={category} />
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y bg-muted/20 py-12 lg:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Популярные товары</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Чаще всего заказывают для новых подключений
              </p>
            </div>
            <Link href="/catalog" className="text-sm font-medium text-primary hover:underline">
              Все товары
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {featured.map((product, index) => (
              <ProductCard key={product.id} product={product} eager={index < 4} />
            ))}
          </div>
        </Container>
      </section>

      <section className="py-12 lg:py-16">
        <Container>
          <h2 className="text-2xl font-bold tracking-tight">Почему с нами работают</h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {advantages.map((advantage) => (
              <div key={advantage.title} className="rounded-lg border bg-card p-5">
                <advantage.icon className="size-6 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-semibold">{advantage.title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{advantage.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section id="request" className="scroll-mt-24 bg-footer py-12 text-footer-foreground lg:py-16">
        <Container className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-balance sm:text-3xl">
              Подберём оборудование и рассчитаем стоимость
            </h2>
            <p className="mt-3 max-w-lg text-footer-muted">
              Пришлите список позиций или опишите задачу — вернёмся с наличием и ценой в рабочее
              время. Если проще позвонить, телефон ниже.
            </p>

            <ul className="mt-6 space-y-2 text-sm">
              <li>
                <a href={site.contacts.phoneHref} className="font-semibold hover:text-primary">
                  {site.contacts.phone}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${site.contacts.email}`}
                  className="text-footer-muted hover:text-primary"
                >
                  {site.contacts.email}
                </a>
              </li>
              <li className="text-footer-muted">{site.contacts.hours}</li>
            </ul>
          </div>

          <div className="rounded-xl bg-background p-6 text-foreground shadow-lg">
            <InquiryForm source="home" />
          </div>
        </Container>
      </section>
    </>
  );
}
