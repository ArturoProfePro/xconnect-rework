import Link from "next/link";
import { cacheLife } from "next/cache";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";

import { categoryPath } from "@/entities/category";
import { getCategoryTree } from "@/features/catalog";
import { companyLinks, infoLinks, site } from "@/shared/config/site";
import { Logo } from "@/shared/layout/logo";
import { Container } from "@/shared/ui/container";

async function getCurrentYear(): Promise<number> {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export async function SiteFooter() {
  const [categories, year] = await Promise.all([getCategoryTree(), getCurrentYear()]);

  return (
    <footer className="mt-16 bg-footer text-footer-foreground">
      <Container className="grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo invert />
          <p className="mt-4 max-w-xs text-sm text-footer-muted">
            Поставка оборудования для оптических сетей связи. Работаем с операторами и
            интеграторами по всему Казахстану.
          </p>

          <ul className="mt-5 space-y-2 text-sm">
            <li>
              <a
                href={site.contacts.phoneHref}
                className="inline-flex items-center gap-2 hover:text-primary"
              >
                <Phone className="size-4 shrink-0" aria-hidden="true" />
                {site.contacts.phone}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${site.contacts.email}`}
                className="inline-flex items-center gap-2 hover:text-primary"
              >
                <Mail className="size-4 shrink-0" aria-hidden="true" />
                {site.contacts.email}
              </a>
            </li>
            <li className="flex items-start gap-2 text-footer-muted">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>
                {site.contacts.address}
                <br />
                {site.contacts.postalCode}, {site.contacts.country}
              </span>
            </li>
          </ul>
        </div>

        <nav aria-label="Категории каталога">
          <h2 className="text-sm font-semibold tracking-wide uppercase">Каталог</h2>
          <ul className="mt-4 space-y-2 text-sm text-footer-muted">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link href={categoryPath(category.slug)} className="hover:text-primary">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="О компании">
          <h2 className="text-sm font-semibold tracking-wide uppercase">Компания</h2>
          <ul className="mt-4 space-y-2 text-sm text-footer-muted">
            {companyLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <h2 className="mt-6 text-sm font-semibold tracking-wide uppercase">Информация</h2>
          <ul className="mt-4 space-y-2 text-sm text-footer-muted">
            {infoLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="hover:text-primary">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="text-sm font-semibold tracking-wide uppercase">Связаться</h2>
          <p className="mt-4 text-sm text-footer-muted">
            Пришлите список оборудования — подготовим расчёт и наличие.
          </p>
          <a
            href={site.contacts.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <MessageCircle className="size-4" aria-hidden="true" />
            Написать в WhatsApp
          </a>
          <p className="mt-4 text-sm text-footer-muted">{site.contacts.hours}</p>
        </div>
      </Container>

      <div className="border-t border-footer-border">
        <Container className="flex flex-col gap-2 py-5 text-xs text-footer-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {site.legalName}. Все права защищены.
          </p>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-primary">
              Политика конфиденциальности
            </Link>
            <Link href="/sitemap-page" className="hover:text-primary">
              Карта сайта
            </Link>
          </div>
        </Container>
      </div>
    </footer>
  );
}
