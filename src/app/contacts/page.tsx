import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { InquiryForm } from "@/features/inquiry";
import { site } from "@/shared/config/site";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata: Metadata = {
  title: "Контакты",
  description:
    "Телефон, e-mail и адрес офиса Xconnect в Алматы. Отправьте заявку — подготовим расчёт оборудования.",
  alternates: { canonical: "/contacts" },
};

const contactItems = [
  {
    icon: Phone,
    label: "Телефон",
    value: site.contacts.phone,
    href: site.contacts.phoneHref,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: site.contacts.phone,
    href: site.contacts.whatsapp,
    external: true,
  },
  {
    icon: Mail,
    label: "E-mail",
    value: site.contacts.email,
    href: `mailto:${site.contacts.email}`,
  },
  {
    icon: MapPin,
    label: "Офис",
    value: `${site.contacts.address}, ${site.contacts.postalCode}`,
  },
  {
    icon: Clock,
    label: "Режим работы",
    value: site.contacts.hours,
  },
];

export default function ContactsPage() {
  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="Контакты"
        description="Позвоните, напишите в WhatsApp или оставьте заявку — ответим в рабочее время."
        crumbs={[{ label: "Контакты" }]}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <ul className="grid gap-3 sm:grid-cols-2">
            {contactItems.map((item) => (
              <li key={item.label} className="rounded-lg border bg-card p-4">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <item.icon className="size-4" aria-hidden="true" />
                  {item.label}
                </div>
                {item.href ? (
                  <a
                    href={item.href}
                    {...(item.external
                      ? { target: "_blank", rel: "noopener noreferrer" }
                      : {})}
                    className="mt-1 block font-medium hover:text-primary"
                  >
                    {item.value}
                  </a>
                ) : (
                  <p className="mt-1 font-medium">{item.value}</p>
                )}
              </li>
            ))}
          </ul>

          <section className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Реквизиты</h2>
            <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Организация</dt>
                <dd>{site.legalName}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Город</dt>
                <dd>Алматы, Казахстан</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Юридический адрес</dt>
                <dd>{site.contacts.address}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Почтовый индекс</dt>
                <dd>{site.contacts.postalCode}</dd>
              </div>
            </dl>
          </section>

          <section className="rounded-lg border bg-card p-5">
            <h2 className="font-semibold">Как нас найти</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Офис расположен в центре Алматы, в районе улицы Курмангазы. Приём по предварительной
              договорённости — позвоните, чтобы мы встретили вас и подготовили образцы.
            </p>
          </section>
        </div>

        <div className="rounded-xl border bg-card p-5">
          <h2 className="text-lg font-bold tracking-tight">Отправить заявку</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Опишите задачу или приложите список позиций в комментарии.
          </p>
          <div className="mt-4">
            <InquiryForm source="contacts" />
          </div>
        </div>
      </div>
    </Container>
  );
}
