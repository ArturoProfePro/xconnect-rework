"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Phone, X } from "lucide-react";

import { categoryPath, type CategoryCard } from "@/entities/category";
import { companyLinks, site } from "@/shared/config/site";
import { Logo } from "@/shared/layout/logo";
import { Button } from "@/shared/ui/button";

type MobileNavProps = {
  categories: CategoryCard[];
};

export function MobileNav({ categories }: MobileNavProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Открыть меню"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        className="inline-flex size-10 items-center justify-center rounded-md border lg:hidden"
      >
        <Menu className="size-5" aria-hidden="true" />
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            aria-label="Закрыть меню"
            onClick={close}
            className="absolute inset-0 bg-black/50"
          />

          <div
            id="mobile-navigation"
            role="dialog"
            aria-modal="true"
            aria-label="Меню сайта"
            className="absolute inset-y-0 left-0 flex w-[min(20rem,85vw)] flex-col bg-background shadow-xl"
          >
            <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
              <Logo />
              <button
                type="button"
                onClick={close}
                autoFocus
                aria-label="Закрыть меню"
                className="inline-flex size-9 items-center justify-center rounded-md border"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-4 text-sm">
              <Link
                href="/catalog"
                onClick={close}
                className="block rounded-md px-2 py-2 font-semibold hover:bg-accent"
              >
                Каталог
              </Link>

              <ul className="mt-1 space-y-1">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link
                      href={categoryPath(category.slug)}
                      onClick={close}
                      className="block rounded-md px-2 py-1.5 hover:bg-accent"
                    >
                      {category.name}
                    </Link>
                    {category.children.length > 0 ? (
                      <ul className="ml-3 border-l pl-3">
                        {category.children.map((child) => (
                          <li key={child.slug}>
                            <Link
                              href={categoryPath(child.slug)}
                              onClick={close}
                              className="block rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-foreground"
                            >
                              {child.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                ))}
              </ul>

              <ul className="mt-6 space-y-1 border-t pt-4">
                {companyLinks.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={close}
                      className="block rounded-md px-2 py-1.5 hover:bg-accent"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="shrink-0 space-y-2 border-t p-4">
              <Button asChild className="w-full">
                <a href={site.contacts.phoneHref}>
                  <Phone className="size-4" aria-hidden="true" />
                  {site.contacts.phone}
                </a>
              </Button>
              <p className="text-center text-xs text-muted-foreground">{site.contacts.hours}</p>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
