import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../src/generated/prisma/client";

/**
 * Наполнение каталога образцом данных.
 *
 * Данные приближены к реальному ассортименту (GPON, коммутаторы, кабель),
 * но это не выгрузка клиента: артикулы и характеристики упрощены.
 * Цены не заполняются — каталог работает без цен, по заявке.
 *
 * Скрипт идемпотентен: сначала чистит таблицы, потом создаёт заново.
 */

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

type CategorySeed = {
  slug: string;
  name: string;
  description: string;
  image: string;
  sortOrder: number;
  parentSlug?: string;
};

type ProductSeed = {
  slug: string;
  name: string;
  sku: string;
  category: string;
  brand: string;
  shortDescription: string;
  description: string;
  availability: "IN_STOCK" | "ON_ORDER" | "PREORDER";
  leadTime: string;
  featured?: boolean;
  image: string;
  specs: Record<string, string | number>;
};

const CATEGORIES: CategorySeed[] = [
  {
    slug: "gpon",
    name: "GPON",
    description:
      "Оборудование пассивных оптических сетей: станционные терминалы OLT, абонентские ONU и всё для построения сети доступа.",
    image: "/products/olt.svg",
    sortOrder: 10,
  },
  {
    slug: "gpon-olt",
    name: "Станционное оборудование OLT",
    description: "Терминалы OLT для агрегации абонентских линий на узле связи.",
    image: "/products/olt.svg",
    sortOrder: 11,
    parentSlug: "gpon",
  },
  {
    slug: "gpon-onu",
    name: "Абонентское оборудование ONU",
    description: "Оптические терминалы для установки у абонента: от одного порта до Wi-Fi роутеров.",
    image: "/products/onu.svg",
    sortOrder: 12,
    parentSlug: "gpon",
  },
  {
    slug: "kommutatory",
    name: "Коммутаторы",
    description: "Управляемые и неуправляемые коммутаторы для операторов связи и корпоративных сетей.",
    image: "/products/switch.svg",
    sortOrder: 20,
  },
  {
    slug: "opticheskiy-kabel",
    name: "Оптический кабель",
    description: "Кабель для подвеса, канализации и FTTH. Одномодовый, с разным числом волокон.",
    image: "/products/cable.svg",
    sortOrder: 30,
  },
  {
    slug: "opticheskie-moduli",
    name: "Оптические модули",
    description: "Трансиверы SFP, SFP+ и XFP для линков на любые расстояния.",
    image: "/products/module.svg",
    sortOrder: 40,
  },
  {
    slug: "komponenty-fttx",
    name: "Компоненты FTTX",
    description: "Сплиттеры, муфты, кроссы и патчкорды для монтажа оптической сети.",
    image: "/products/splitter.svg",
    sortOrder: 50,
  },
  {
    slug: "marshrutizatory",
    name: "Маршрутизаторы",
    description: "Маршрутизаторы для офиса и операторских задач.",
    image: "/products/router.svg",
    sortOrder: 60,
  },
];

const BRANDS = [
  { slug: "bdcom", name: "BDCOM", country: "Китай" },
  { slug: "mikrotik", name: "MikroTik", country: "Латвия" },
  { slug: "huawei", name: "Huawei", country: "Китай" },
  { slug: "zte", name: "ZTE", country: "Китай" },
  { slug: "tp-link", name: "TP-Link", country: "Китай" },
  { slug: "d-link", name: "D-Link", country: "Тайвань" },
  { slug: "nexans", name: "Nexans", country: "Франция" },
];

const ATTRIBUTES = [
  { slug: "port-count", name: "Количество портов", unit: "шт", sortOrder: 10 },
  { slug: "fiber-count", name: "Количество волокон", unit: "шт", sortOrder: 20 },
  { slug: "cable-type", name: "Тип кабеля", unit: null, sortOrder: 30 },
  { slug: "length", name: "Длина", unit: "м", sortOrder: 40 },
  { slug: "form-factor", name: "Форм-фактор", unit: null, sortOrder: 50 },
  { slug: "speed", name: "Скорость", unit: "Гбит/с", sortOrder: 60 },
  { slug: "wavelength", name: "Длина волны", unit: "нм", sortOrder: 70 },
  { slug: "connector", name: "Разъём", unit: null, sortOrder: 80 },
  { slug: "poe", name: "PoE", unit: null, sortOrder: 90 },
  { slug: "managed", name: "Управляемый", unit: null, sortOrder: 100 },
];

const PRODUCTS: ProductSeed[] = [
  // --- GPON OLT ---
  {
    slug: "bdcom-olt-p3310c",
    name: "GPON OLT BDCOM P3310C",
    sku: "P3310C",
    category: "gpon-olt",
    brand: "bdcom",
    shortDescription: "4 порта GPON, 4 GE uplink, 1U",
    description:
      "Компактный станционный терминал для сетей доступа небольшой и средней ёмкости. Поддерживает до 256 абонентских подключений на порт, резервирование uplink и удалённое управление по CLI и SNMP.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/olt.svg",
    specs: {
      "port-count": 4,
      "form-factor": "1U",
      speed: 1,
      managed: "да",
    },
  },
  {
    slug: "bdcom-olt-p3608-2ac",
    name: "GPON OLT BDCOM P3608-2AC",
    sku: "P3608-2AC",
    category: "gpon-olt",
    brand: "bdcom",
    shortDescription: "8 портов GPON, резервирование питания",
    description:
      "Терминал для узлов с высокой плотностью абонентов. Два блока питания с горячей заменой, 8 портов GPON и 4 комбинированных uplink-порта.",
    availability: "ON_ORDER",
    leadTime: "3–5 дней",
    image: "/products/olt.svg",
    specs: {
      "port-count": 8,
      "form-factor": "1U",
      speed: 1,
      managed: "да",
    },
  },
  {
    slug: "huawei-olt-ma5800-x7",
    name: "GPON OLT Huawei MA5800-X7",
    sku: "MA5800-X7",
    category: "gpon-olt",
    brand: "huawei",
    shortDescription: "Модульный шасси-терминал, 7 слотов",
    description:
      "Платформа операторского класса для крупных сетей. Модульная конструкция позволяет наращивать ёмкость без замены шасси, поддерживает GPON, XG-PON и XGS-PON в одном шасси.",
    availability: "PREORDER",
    leadTime: "под заказ, 2–4 недели",
    image: "/products/olt.svg",
    specs: {
      "port-count": 7,
      "form-factor": "2U",
      speed: 10,
      managed: "да",
    },
  },
  {
    slug: "zte-olt-c320",
    name: "GPON OLT ZTE C320",
    sku: "C320",
    category: "gpon-olt",
    brand: "zte",
    shortDescription: "8 портов GPON, компактное шасси",
    description:
      "Решение для построения сети доступа с постепенным расширением. Поддерживает профилирование ONU, изоляцию абонентов и мониторинг качества линии.",
    availability: "ON_ORDER",
    leadTime: "5–7 дней",
    image: "/products/olt.svg",
    specs: {
      "port-count": 8,
      "form-factor": "1U",
      speed: 1,
      managed: "да",
    },
  },

  // --- GPON ONU ---
  {
    slug: "bdcom-onu-gp1702-1g",
    name: "GPON ONU BDCOM GP1702-1G",
    sku: "GP1702-1G",
    category: "gpon-onu",
    brand: "bdcom",
    shortDescription: "1 порт GE, бюджетный терминал",
    description:
      "Абонентский терминал для базового подключения. Один гигабитный порт, компактный корпус, питание от адаптера 12 В.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/onu.svg",
    specs: {
      "port-count": 1,
      speed: 1,
      "form-factor": "настольный",
    },
  },
  {
    slug: "bdcom-onu-gp1702-4f",
    name: "GPON ONU BDCOM GP1702-4F",
    sku: "GP1702-4F",
    category: "gpon-onu",
    brand: "bdcom",
    shortDescription: "4 порта GE для офиса или подъезда",
    description:
      "Терминал с четырьмя гигабитными портами. Подходит для подключения небольшого офиса или обслуживания нескольких абонентов от одной линии.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/onu.svg",
    specs: {
      "port-count": 4,
      speed: 1,
      "form-factor": "настольный",
    },
  },
  {
    slug: "huawei-onu-hg8245h5",
    name: "GPON ONU Huawei HG8245H5",
    sku: "HG8245H5",
    category: "gpon-onu",
    brand: "huawei",
    shortDescription: "4 GE, Wi-Fi 2.4/5 ГГц",
    description:
      "Абонентский терминал с двухдиапазонным Wi-Fi. Четыре гигабитных порта, голосовой порт для подключения телефонии, поддержка TR-069.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/onu.svg",
    specs: {
      "port-count": 4,
      speed: 1,
      "form-factor": "настольный",
    },
  },
  {
    slug: "zte-onu-f660",
    name: "GPON ONU ZTE F660",
    sku: "F660",
    category: "gpon-onu",
    brand: "zte",
    shortDescription: "4 GE, Wi-Fi, голосовой порт",
    description:
      "Универсальный абонентский терминал для услуг triple-play: интернет, IPTV и телефония через одну оптическую линию.",
    availability: "ON_ORDER",
    leadTime: "3–5 дней",
    image: "/products/onu.svg",
    specs: {
      "port-count": 4,
      speed: 1,
      "form-factor": "настольный",
    },
  },

  // --- Коммутаторы ---
  {
    slug: "mikrotik-crs326-24g-2s-rm",
    name: "Коммутатор MikroTik CRS326-24G-2S+RM",
    sku: "CRS326-24G-2S+RM",
    category: "kommutatory",
    brand: "mikrotik",
    shortDescription: "24 GE, 2 SFP+, управляемый, RouterOS",
    description:
      "Гибрид коммутатора и маршрутизатора на RouterOS. 24 гигабитных порта, два SFP+ 10G, монтаж в стойку 1U.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/switch.svg",
    specs: {
      "port-count": 24,
      speed: 10,
      managed: "да",
      "form-factor": "1U",
      poe: "нет",
    },
  },
  {
    slug: "mikrotik-crs328-24p-4s-rm",
    name: "Коммутатор MikroTik CRS328-24P-4S+RM",
    sku: "CRS328-24P-4S+RM",
    category: "kommutatory",
    brand: "mikrotik",
    shortDescription: "24 PoE, 4 SFP+, 500 Вт бюджет",
    description:
      "Коммутатор с питанием по PoE на всех медных портах. Подходит для подключения камер, точек доступа и абонентских терминалов.",
    availability: "ON_ORDER",
    leadTime: "3–5 дней",
    image: "/products/switch.svg",
    specs: {
      "port-count": 28,
      speed: 10,
      managed: "да",
      "form-factor": "1U",
      poe: "да, 500 Вт",
    },
  },
  {
    slug: "tp-link-tl-sg1024d",
    name: "Коммутатор TP-Link TL-SG1024D",
    sku: "TL-SG1024D",
    category: "kommutatory",
    brand: "tp-link",
    shortDescription: "24 GE, неуправляемый, 1U",
    description:
      "Простой неуправляемый коммутатор для расширения локальной сети. Энергоэффективный, с автоматическим определением полярности.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/switch.svg",
    specs: {
      "port-count": 24,
      speed: 1,
      managed: "нет",
      "form-factor": "1U",
      poe: "нет",
    },
  },
  {
    slug: "bdcom-s2928",
    name: "Коммутатор BDCOM S2928",
    sku: "S2928",
    category: "kommutatory",
    brand: "bdcom",
    shortDescription: "24 GE, 4 SFP, L2+ управляемый",
    description:
      "Управляемый коммутатор уровня L2+ с поддержкой VLAN, агрегации каналов и QinQ. Рассчитан на работу в операторских сетях.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/switch.svg",
    specs: {
      "port-count": 28,
      speed: 1,
      managed: "да",
      "form-factor": "1U",
      poe: "нет",
    },
  },
  {
    slug: "huawei-s5735-l24t4s",
    name: "Коммутатор Huawei S5735-L24T4S",
    sku: "S5735-L24T4S",
    category: "kommutatory",
    brand: "huawei",
    shortDescription: "24 GE, 4 SFP, L3",
    description:
      "Коммутатор доступа с функциями L3. Поддерживает статическую маршрутизацию, ACL и централизованное управление.",
    availability: "ON_ORDER",
    leadTime: "5–7 дней",
    image: "/products/switch.svg",
    specs: {
      "port-count": 28,
      speed: 1,
      managed: "да",
      "form-factor": "1U",
      poe: "нет",
    },
  },
  {
    slug: "d-link-dgs-1210-28",
    name: "Коммутатор D-Link DGS-1210-28",
    sku: "DGS-1210-28",
    category: "kommutatory",
    brand: "d-link",
    shortDescription: "24 GE, 4 SFP, web-управление",
    description:
      "Управляемый коммутатор с понятным веб-интерфейсом. Подходит для офисных сетей, где не требуется сложная настройка.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/switch.svg",
    specs: {
      "port-count": 28,
      speed: 1,
      managed: "да",
      "form-factor": "1U",
      poe: "нет",
    },
  },

  // --- Оптический кабель ---
  {
    slug: "adss-span-100m-32f",
    name: "Кабель оптический ADSS-SPAN 100M 32F",
    sku: "ADSS-SPAN-100M-32F",
    category: "opticheskiy-kabel",
    brand: "nexans",
    shortDescription: "Самонесущий, 32 волокна, для подвеса",
    description:
      "Самонесущий диэлектрический кабель для подвесной прокладки между опорами. Выдерживает ветровые и гололёдные нагрузки, не требует заземления.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/cable.svg",
    specs: {
      "fiber-count": 32,
      "cable-type": "ADSS, самонесущий",
      length: 100,
    },
  },
  {
    slug: "adss-span-100m-48f",
    name: "Кабель оптический ADSS-SPAN 100M 48F",
    sku: "ADSS-SPAN-100M-48F",
    category: "opticheskiy-kabel",
    brand: "nexans",
    shortDescription: "Самонесущий, 48 волокон, для подвеса",
    description:
      "Версия того же кабеля с большим числом волокон. Применяется на магистральных участках подвесной сети.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/cable.svg",
    specs: {
      "fiber-count": 48,
      "cable-type": "ADSS, самонесущий",
      length: 100,
    },
  },
  {
    slug: "gyts-24b1-3",
    name: "Кабель оптический GYTS-24B1.3",
    sku: "GYTS-24B1.3",
    category: "opticheskiy-kabel",
    brand: "nexans",
    shortDescription: "Для канализации, 24 волокна, броня",
    description:
      "Кабель с броней из стальной ленты для прокладки в кабельной канализации и грунте. Защищает волокна от грызунов и механических повреждений.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/cable.svg",
    specs: {
      "fiber-count": 24,
      "cable-type": "GYTS, бронированный",
      length: 2000,
    },
  },
  {
    slug: "gyts-48b1-3",
    name: "Кабель оптический GYTS-48B1.3",
    sku: "GYTS-48B1.3",
    category: "opticheskiy-kabel",
    brand: "nexans",
    shortDescription: "Для канализации, 48 волокон, броня",
    description:
      "Бронированный кабель повышенной ёмкости для магистральных участков в канализации.",
    availability: "ON_ORDER",
    leadTime: "5–7 дней",
    image: "/products/cable.svg",
    specs: {
      "fiber-count": 48,
      "cable-type": "GYTS, бронированный",
      length: 2000,
    },
  },
  {
    slug: "gyxtw-8b1-3",
    name: "Кабель оптический GYXTW-8B1.3",
    sku: "GYXTW-8B1.3",
    category: "opticheskiy-kabel",
    brand: "nexans",
    shortDescription: "Для канализации, 8 волокон",
    description:
      "Лёгкий кабель с центральной трубкой для небольших участков и подвеса на короткие пролёты.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/cable.svg",
    specs: {
      "fiber-count": 8,
      "cable-type": "GYXTW, с центральной трубкой",
      length: 2000,
    },
  },
  {
    slug: "ftth-drop-1f",
    name: "Кабель FTTH drop 1F",
    sku: "FTTH-DROP-1F",
    category: "opticheskiy-kabel",
    brand: "nexans",
    shortDescription: "Абонентский, 1 волокно, для прокладки до квартиры",
    description:
      "Тонкий абонентский кабель для последней мили. Прокладывается по фасаду, в подъезде и внутри помещения.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/cable.svg",
    specs: {
      "fiber-count": 1,
      "cable-type": "FTTH drop",
      length: 500,
    },
  },

  // --- Оптические модули ---
  {
    slug: "sfp-1-25g-20km",
    name: "Модуль SFP 1.25G 20 км 1310 нм",
    sku: "SFP-1.25G-20KM",
    category: "opticheskie-moduli",
    brand: "bdcom",
    shortDescription: "Одномодовый, до 20 км, LC",
    description:
      "Трансивер для гигабитных линков на расстояние до 20 км. Совместим с оборудованием BDCOM, MikroTik и большинством коммутаторов с SFP.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/module.svg",
    specs: {
      speed: 1.25,
      wavelength: 1310,
      connector: "LC/UPC",
    },
  },
  {
    slug: "sfp-plus-10g-10km",
    name: "Модуль SFP+ 10G 10 км 1310 нм",
    sku: "SFP+-10G-10KM",
    category: "opticheskie-moduli",
    brand: "bdcom",
    shortDescription: "10G, до 10 км, LC",
    description:
      "Трансивер для десятигигабитных линков между коммутаторами и станционным оборудованием.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/module.svg",
    specs: {
      speed: 10,
      wavelength: 1310,
      connector: "LC/UPC",
    },
  },
  {
    slug: "sfp-1-25g-40km",
    name: "Модуль SFP 1.25G 40 км 1310 нм",
    sku: "SFP-1.25G-40KM",
    category: "opticheskie-moduli",
    brand: "bdcom",
    shortDescription: "Одномодовый, до 40 км, LC",
    description:
      "Трансивер повышенной дальности для протяжённых участков между узлами связи.",
    availability: "ON_ORDER",
    leadTime: "3–5 дней",
    image: "/products/module.svg",
    specs: {
      speed: 1.25,
      wavelength: 1310,
      connector: "LC/UPC",
    },
  },
  {
    slug: "xfp-10g-40km",
    name: "Модуль XFP 10G 40 км 1550 нм",
    sku: "XFP-10G-40KM",
    category: "opticheskie-moduli",
    brand: "bdcom",
    shortDescription: "10G, до 40 км, LC",
    description:
      "Трансивер формата XFP для магистральных линков на большое расстояние.",
    availability: "PREORDER",
    leadTime: "под заказ, 2–3 недели",
    image: "/products/module.svg",
    specs: {
      speed: 10,
      wavelength: 1550,
      connector: "LC/UPC",
    },
  },

  // --- Компоненты FTTX ---
  {
    slug: "splitter-plc-1x8",
    name: "Сплиттер оптический PLC 1x8 SC/UPC",
    sku: "PLC-1X8-SC",
    category: "komponenty-fttx",
    brand: "bdcom",
    shortDescription: "1 вход, 8 выходов, SC/UPC",
    description:
      "Планарный делитель мощности для распределения сигнала между абонентами. Корпус для монтажа в кросс или муфту.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/splitter.svg",
    specs: {
      "port-count": 8,
      connector: "SC/UPC",
      "form-factor": "модульный",
    },
  },
  {
    slug: "splitter-plc-1x16",
    name: "Сплиттер оптический PLC 1x16 SC/UPC",
    sku: "PLC-1X16-SC",
    category: "komponenty-fttx",
    brand: "bdcom",
    shortDescription: "1 вход, 16 выходов, SC/UPC",
    description:
      "Делитель на 16 направлений для подъездных и домовых узлов распределения.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/splitter.svg",
    specs: {
      "port-count": 16,
      connector: "SC/UPC",
      "form-factor": "модульный",
    },
  },
  {
    slug: "mufta-mog-4",
    name: "Муфта оптическая МОГ-4",
    sku: "MOG-4",
    category: "komponenty-fttx",
    brand: "bdcom",
    shortDescription: "На 4 сплиттера, проходная",
    description:
      "Герметичная муфта для сращивания и распределения волокон. Выдерживает перепады температуры и влажность.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/splitter.svg",
    specs: {
      "form-factor": "проходная",
      connector: "—",
    },
  },
  {
    slug: "kross-opticheskiy-24",
    name: "Кросс оптический 24 порта",
    sku: "CROSS-24",
    category: "komponenty-fttx",
    brand: "bdcom",
    shortDescription: "Настенный, 24 порта SC",
    description:
      "Кроссовое устройство для коммутации абонентских линий. Монтаж на стену, съёмная крышка, место под сплиттеры.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/splitter.svg",
    specs: {
      "port-count": 24,
      connector: "SC/UPC",
      "form-factor": "настенный",
    },
  },
  {
    slug: "patchcord-sc-sc-3m",
    name: "Патчкорд SC/UPC — SC/UPC 3 м",
    sku: "PC-SC-SC-3M",
    category: "komponenty-fttx",
    brand: "bdcom",
    shortDescription: "Одномодовый, 3 метра",
    description:
      "Соединительный шнур для коммутации в кроссах и оптических панелях.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/splitter.svg",
    specs: {
      length: 3,
      connector: "SC/UPC — SC/UPC",
    },
  },

  // --- Маршрутизаторы ---
  {
    slug: "mikrotik-hex-s",
    name: "Маршрутизатор MikroTik hEX S",
    sku: "RB760iGS",
    category: "marshrutizatory",
    brand: "mikrotik",
    shortDescription: "5 GE, SFP, PoE out",
    description:
      "Компактный проводной маршрутизатор для офиса. Пять гигабитных портов, SFP и питание PoE на выходе.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    featured: true,
    image: "/products/router.svg",
    specs: {
      "port-count": 5,
      speed: 1,
      poe: "да, PoE out",
    },
  },
  {
    slug: "mikrotik-rb4011igs",
    name: "Маршрутизатор MikroTik RB4011iGS+",
    sku: "RB4011iGS+",
    category: "marshrutizatory",
    brand: "mikrotik",
    shortDescription: "10 GE, SFP+ 10G, высокая производительность",
    description:
      "Маршрутизатор для офисов и небольших операторов. Десять гигабитных портов и SFP+ для подключения к магистрали.",
    availability: "ON_ORDER",
    leadTime: "3–5 дней",
    image: "/products/router.svg",
    specs: {
      "port-count": 10,
      speed: 10,
      poe: "нет",
    },
  },
  {
    slug: "tp-link-er605",
    name: "Маршрутизатор TP-Link ER605",
    sku: "ER605",
    category: "marshrutizatory",
    brand: "tp-link",
    shortDescription: "5 GE, VPN, multi-WAN",
    description:
      "Маршрутизатор с поддержкой нескольких WAN-подключений и VPN. Подходит для резервирования канала в небольшом офисе.",
    availability: "IN_STOCK",
    leadTime: "в наличии",
    image: "/products/router.svg",
    specs: {
      "port-count": 5,
      speed: 1,
      poe: "нет",
    },
  },
];

async function main() {
  console.log("Чищу таблицы...");
  await prisma.inquiry.deleteMany();
  await prisma.productAttribute.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.product.deleteMany();
  await prisma.attribute.deleteMany();
  await prisma.brand.deleteMany();
  await prisma.category.deleteMany();

  console.log("Создаю категории...");
  const categoryIds = new Map<string, string>();

  for (const seed of CATEGORIES) {
    const parentId = seed.parentSlug ? categoryIds.get(seed.parentSlug) : undefined;
    const created = await prisma.category.create({
      data: {
        slug: seed.slug,
        name: seed.name,
        description: seed.description,
        image: seed.image,
        sortOrder: seed.sortOrder,
        parentId: parentId ?? null,
      },
    });
    categoryIds.set(seed.slug, created.id);
  }

  console.log("Создаю бренды...");
  const brandIds = new Map<string, string>();
  for (const brand of BRANDS) {
    const created = await prisma.brand.create({ data: brand });
    brandIds.set(brand.slug, created.id);
  }

  console.log("Создаю характеристики...");
  const attributeIds = new Map<string, string>();
  for (const attribute of ATTRIBUTES) {
    const created = await prisma.attribute.create({ data: attribute });
    attributeIds.set(attribute.slug, created.id);
  }

  console.log("Создаю товары...");
  for (const seed of PRODUCTS) {
    const categoryId = categoryIds.get(seed.category);
    const brandId = brandIds.get(seed.brand);

    if (!categoryId) throw new Error(`Не найдена категория ${seed.category}`);

    await prisma.product.create({
      data: {
        slug: seed.slug,
        name: seed.name,
        sku: seed.sku,
        shortDescription: seed.shortDescription,
        description: seed.description,
        availability: seed.availability,
        leadTime: seed.leadTime,
        isFeatured: seed.featured ?? false,
        categoryId,
        brandId: brandId ?? null,
        images: {
          create: [
            {
              url: seed.image,
              alt: seed.name,
              width: 800,
              height: 600,
              sortOrder: 0,
            },
          ],
        },
        attributes: {
          create: Object.entries(seed.specs).map(([slug, value]) => {
            const attributeId = attributeIds.get(slug);
            if (!attributeId) throw new Error(`Не найдена характеристика ${slug}`);
            return {
              attributeId,
              value: String(value),
              numericValue: typeof value === "number" ? value : null,
            };
          }),
        },
      },
    });
  }

  const [products, categories] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
  ]);

  console.log(`Готово: ${products} товаров, ${categories} категорий.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
