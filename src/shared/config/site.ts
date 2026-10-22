/**
 * Единый источник контактов и статических ссылок.
 * Телефон совпадает с номером WhatsApp, указанным на исходном сайте.
 */
export const site = {
  name: "Xconnect",
  legalName: "ТОО Xconnect",
  description:
    "Оптический кабель, GPON, OLT и ONU в Алматы. Поставка оборудования для операторов связи и корпоративных сетей по Казахстану.",
  url: "https://xconnect.kz",
  contacts: {
    phone: "+7 701 754 53 76",
    phoneHref: "tel:+77017545376",
    whatsapp: "https://wa.me/77017545376",
    email: "info@xconnect.kz",
    address: "г. Алматы, ул. Курмангазы, 77, оф. 40",
    postalCode: "050000",
    country: "Казахстан",
    hours: "Пн–Пт, 9:00–18:00",
  },
} as const;

export const companyLinks = [
  { href: "/about", label: "О компании" },
  { href: "/services", label: "Услуги" },
  { href: "/delivery", label: "Доставка и оплата" },
  { href: "/contacts", label: "Контакты" },
] as const;

export const infoLinks = [
  { href: "/delivery", label: "Доставка" },
  { href: "/warranty", label: "Гарантия" },
  { href: "/privacy", label: "Политика конфиденциальности" },
] as const;
