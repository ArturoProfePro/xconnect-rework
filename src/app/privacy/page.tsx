import type { Metadata } from "next";

import { site } from "@/shared/config/site";
import { Container } from "@/shared/ui/container";
import { PageHeader } from "@/shared/ui/page-header";

export const metadata: Metadata = {
  title: "Политика конфиденциальности",
  description: "Как мы обрабатываем персональные данные, оставленные в формах на сайте.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <Container className="py-6 lg:py-10">
      <PageHeader
        title="Политика конфиденциальности"
        crumbs={[{ label: "Политика конфиденциальности" }]}
      />

      <div className="mt-8 max-w-3xl space-y-6 text-sm leading-relaxed text-muted-foreground">
        <section>
          <h2 className="text-lg font-bold text-foreground">Какие данные мы собираем</h2>
          <p className="mt-2">
            Только то, что вы указываете сами в форме заявки: имя, телефон, адрес электронной
            почты и комментарий. Дополнительно могут собираться обезличенные данные о посещении
            сайта.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Зачем</h2>
          <p className="mt-2">
            Чтобы связаться с вами по вашей заявке, подготовить расчёт и согласовать условия
            поставки. Мы не используем данные для рассылок без отдельного согласия.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Кому передаём</h2>
          <p className="mt-2">
            Не передаём третьим лицам, кроме случаев, предусмотренных законодательством
            Республики Казахстан.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Сколько храним</h2>
          <p className="mt-2">
            Пока это необходимо для работы с обращением и исполнения договора. Вы можете
            попросить удалить данные, написав на {site.contacts.email}.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-bold text-foreground">Cookies</h2>
          <p className="mt-2">
            Сайт использует технические cookies для корректной работы интерфейса. Отключить их
            можно в настройках браузера, но часть функций может стать недоступной.
          </p>
        </section>
      </div>
    </Container>
  );
}
