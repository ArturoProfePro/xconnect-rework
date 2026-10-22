import Link from "next/link";
import { Clock, Mail, MessageCircle, Phone } from "lucide-react";

import { categoryPath } from "@/entities/category";
import { getCategoryTree } from "@/features/catalog";
import { SearchForm } from "@/features/search";
import { companyLinks, site } from "@/shared/config/site";
import { Logo } from "@/shared/layout/logo";
import { MobileNav } from "@/shared/layout/mobile-nav";
import { Button } from "@/shared/ui/button";
import { Container } from "@/shared/ui/container";

export async function SiteHeader() {
  const categories = await getCategoryTree();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/85">
      <div className="hidden border-b bg-muted/40 lg:block">
        <Container className="flex h-9 items-center justify-between text-xs">
          <div className="flex items-center gap-5 text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {site.contacts.hours}
            </span>
            <a
              href={`mailto:${site.contacts.email}`}
              className="inline-flex items-center gap-1.5 hover:text-foreground"
            >
              <Mail className="size-3.5" aria-hidden="true" />
              {site.contacts.email}
            </a>
            <span className="text-muted-foreground/80">{site.contacts.address}</span>
          </div>

          <nav aria-label="Информация" className="flex items-center gap-5">
            {companyLinks.map((link) => (
              <Link key={link.href} href={link.href} className="hover:text-foreground">
                {link.label}
              </Link>
            ))}
          </nav>
        </Container>
      </div>

      <Container className="flex h-16 items-center gap-4">
        <MobileNav categories={categories} />

        <Logo className="shrink-0" />

        <div className="hidden max-w-md flex-1 md:block">
          <SearchForm />
        </div>

        <div className="ml-auto flex items-center gap-3">
          <a
            href={site.contacts.phoneHref}
            className="hidden items-center gap-2 lg:flex"
            aria-label={`Позвонить: ${site.contacts.phone}`}
          >
            <Phone className="size-4 text-primary" aria-hidden="true" />
            <span className="flex flex-col leading-tight">
              <span className="text-sm font-semibold">{site.contacts.phone}</span>
              <span className="text-[11px] text-muted-foreground">{site.contacts.hours}</span>
            </span>
          </a>

          <Button asChild variant="outline" className="hidden sm:inline-flex lg:hidden xl:inline-flex">
            <a href={site.contacts.whatsapp} target="_blank" rel="noopener noreferrer">
              <MessageCircle className="size-4" aria-hidden="true" />
              WhatsApp
            </a>
          </Button>

          <Button asChild className="hidden md:inline-flex">
            <Link href="/contacts">Запросить цену</Link>
          </Button>
        </div>
      </Container>

      <nav aria-label="Каталог" className="hidden border-t lg:block">
        <Container className="flex h-11 items-center gap-6 overflow-x-auto text-sm whitespace-nowrap">
          <Link href="/catalog" className="font-semibold text-primary">
            Каталог
          </Link>
          {categories.map((category) => (
            <Link
              key={category.slug}
              href={categoryPath(category.slug)}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {category.name}
            </Link>
          ))}
          <Link
            href="/contacts"
            className="ml-auto text-muted-foreground transition-colors hover:text-foreground"
          >
            Контакты
          </Link>
        </Container>
      </nav>
    </header>
  );
}
