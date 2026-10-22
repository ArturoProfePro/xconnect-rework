import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";

import "./globals.css";

import { site } from "@/shared/config/site";
import { SiteFooter } from "@/shared/layout/site-footer";
import { SiteHeader } from "@/shared/layout/site-header";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — оборудование для оптических сетей в Казахстане`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    locale: "ru_KZ",
    siteName: site.name,
    title: `${site.name} — оборудование для оптических сетей`,
    description: site.description,
    url: site.url,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.name} — оборудование для оптических сетей`,
    description: site.description,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": ["Organization", "LocalBusiness"],
  name: site.name,
  legalName: site.legalName,
  url: site.url,
  email: site.contacts.email,
  telephone: site.contacts.phone,
  address: {
    "@type": "PostalAddress",
    streetAddress: "ул. Курмангазы, 77, оф. 40",
    addressLocality: "Алматы",
    postalCode: site.contacts.postalCode,
    addressCountry: "KZ",
  },
  openingHours: "Mo-Fr 09:00-18:00",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: site.contacts.phone,
    contactType: "sales",
    availableLanguage: ["ru", "kk"],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ru" className={manrope.variable}>
      <body className="flex min-h-dvh flex-col font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground"
        >
          Перейти к содержимому
        </a>

        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
      </body>
    </html>
  );
}
