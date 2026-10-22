import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

import { chromium, type Page } from "@playwright/test";
import sharp from "sharp";

/**
 * Сбор каталога с исходного сайта xconnect.kz.
 *
 * Сайт рендерит товары только на клиенте (PrestaShop + AJAX), поэтому обход идёт
 * через реальный браузер. Сайт хрупкий и включает защиту от нагрузки, поэтому:
 *  - запросы последовательные, с паузой;
 *  - неудачные страницы повторяются с задержкой;
 *  - прогресс сохраняется после каждого товара, повторный запуск продолжает с места.
 *
 * Запуск: bun scripts/scrape-catalog.ts
 */

const BASE = "https://xconnect.kz";
const OUT_JSON = "prisma/data/catalog.json";
const URLS_CACHE = "prisma/data/product-urls.json";
const IMG_DIR = "public/products";

const DELAY_MS = Number(process.env.SCRAPE_DELAY ?? 1200);
const MAX_RETRIES = 3;
const COOLDOWN_MS = Number(process.env.SCRAPE_COOLDOWN ?? 180_000);
const MAX_COOLDOWNS = 3;

type SiteCategory = {
  path: string;
  slug: string;
  name: string;
  parentSlug?: string;
  sortOrder: number;
};

const CATEGORIES: SiteCategory[] = [
  { path: "/30-gpon", slug: "gpon", name: "GPON", sortOrder: 10 },
  { path: "/1001-gpon-olt", slug: "gpon-olt", name: "Станционное оборудование OLT", parentSlug: "gpon", sortOrder: 11 },
  { path: "/1002-gpon-onu", slug: "gpon-onu", name: "Абонентское оборудование ONU", parentSlug: "gpon", sortOrder: 12 },
  { path: "/1042-epon", slug: "epon", name: "EPON", sortOrder: 20 },
  { path: "/1043-epon-olt", slug: "epon-olt", name: "Станционное оборудование EPON OLT", parentSlug: "epon", sortOrder: 21 },
  { path: "/1044-epon-onu", slug: "epon-onu", name: "Абонентское оборудование EPON ONU", parentSlug: "epon", sortOrder: 22 },
  { path: "/1003-switch", slug: "switch", name: "Коммутаторы", sortOrder: 30 },
  { path: "/1070-marshrutizatory", slug: "routers", name: "Маршрутизаторы", sortOrder: 40 },
  { path: "/1101-home-router", slug: "home-router", name: "Домашние роутеры", sortOrder: 50 },
  { path: "/1110-wifi", slug: "wifi", name: "Wi-Fi оборудование", sortOrder: 60 },
  { path: "/1006-opticheskie-moduli", slug: "modules", name: "Оптические модули", sortOrder: 70 },
  { path: "/1045-komponenty-fttx", slug: "fttx", name: "Компоненты FTTX", sortOrder: 80 },
  { path: "/1056-opticheskij-kabel", slug: "cable", name: "Оптический кабель", sortOrder: 90 },
  { path: "/1067-vitaya-para", slug: "utp", name: "Витая пара", sortOrder: 100 },
  { path: "/1068-armatura", slug: "hardware", name: "Арматура", sortOrder: 110 },
  { path: "/1077-xpon", slug: "xpon", name: "XPON", sortOrder: 120 },
];

const CATEGORY_BY_PATH = new Map(CATEGORIES.map((category) => [category.path, category]));

type ScrapedSpec = { name: string; value: string };

type ScrapedProduct = {
  slug: string;
  name: string;
  sku: string;
  brand: string | null;
  category: string;
  description: string;
  shortDescription: string | null;
  specs: ScrapedSpec[];
  images: string[];
  sourceUrl: string;
};

type CatalogFile = {
  generatedAt: string;
  categories: { slug: string; name: string; parentSlug: string | null; sortOrder: number; productCount: number }[];
  brands: { slug: string; name: string }[];
  products: ScrapedProduct[];
};

const TRANSLIT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i",
  й: "y", к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t",
  у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch", ъ: "", ы: "y", ь: "",
  э: "e", ю: "yu", я: "ya",
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .split("")
    .map((char) => TRANSLIT[char] ?? char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

const log = (message: string) => console.log(`[scrape] ${message}`);
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function slugFromUrl(url: string): string {
  return url.split("/").pop()?.replace(/\.html$/, "") ?? slugify(url);
}

async function withRetries<T>(label: string, task: () => Promise<T>): Promise<T | null> {
  for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
    try {
      return await task();
    } catch (error) {
      const message = (error as Error).message.split("\n")[0];
      if (attempt === MAX_RETRIES) {
        log(`  сдался: ${label} — ${message}`);
        return null;
      }
      const wait = 3_000 * 3 ** (attempt - 1);
      log(`  повтор ${attempt}/${MAX_RETRIES} через ${wait / 1000}с: ${label}`);
      await sleep(wait);
    }
  }
  return null;
}

async function collectProductUrls(page: Page): Promise<string[]> {
  // Список ссылок меняется редко: кэшируем, чтобы не обходить категории заново.
  try {
    const cached = JSON.parse(await readFile(URLS_CACHE, "utf8")) as string[];
    if (cached.length > 0) {
      log(`ссылки из кэша: ${cached.length}`);
      return cached;
    }
  } catch {
    // кэша нет — собираем
  }

  const found = new Set<string>();

  for (const category of CATEGORIES) {
    let pageNumber = 1;
    let lastPage = 1;

    do {
      const url = `${BASE}${category.path}?page=${pageNumber}`;
      const ok = await withRetries(`${category.slug} стр.${pageNumber}`, async () => {
        await page.goto(url, { waitUntil: "commit", timeout: 30_000 });
        await page.waitForSelector(".product-miniature", { timeout: 25_000 });
        return true;
      });

      if (!ok) break;

      const links = await page.$$eval(".product-miniature a[href$='.html']", (anchors) =>
        anchors.map((anchor) => (anchor as HTMLAnchorElement).href),
      );
      for (const link of links) found.add(link);

      const pages = await page.$$eval(".pagination a[href*='page=']", (anchors) =>
        anchors
          .map((anchor) => Number(new URL((anchor as HTMLAnchorElement).href).searchParams.get("page")))
          .filter((value) => Number.isFinite(value) && value > 0),
      );
      lastPage = Math.max(1, ...pages);
      pageNumber += 1;
      await sleep(DELAY_MS);
    } while (pageNumber <= lastPage);

    log(`${category.slug}: ссылок всего ${found.size}`);
  }

  const urls = [...found];
  await writeFile(URLS_CACHE, JSON.stringify(urls, null, 2), "utf8");
  return urls;
}

async function scrapeProduct(page: Page, url: string): Promise<ScrapedProduct | null> {
  return withRetries(url, async () => {
    await page.goto(url, { waitUntil: "commit", timeout: 30_000 });
    await page.waitForSelector("h1", { timeout: 20_000 });

    const raw = await page.evaluate(() => {
      const text = (selector: string) =>
        document.querySelector(selector)?.textContent?.replace(/\s+/g, " ").trim() ?? "";

      const specs: { name: string; value: string }[] = [];
      document.querySelectorAll(".product-features dl.data-sheet").forEach((row) => {
        const name = row.querySelector("dt")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
        const value = row.querySelector("dd")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
        if (name && value) specs.push({ name, value });
      });

      const breadcrumbs = [...document.querySelectorAll(".breadcrumb li")].map((item) => {
        const link = item.querySelector("a");
        return {
          name: (item.textContent ?? "").replace(/\s+/g, " ").trim(),
          path: link ? new URL((link as HTMLAnchorElement).href).pathname : null,
        };
      });

      // Тема грузит обложку лениво: в `src` лежит data-URI заглушка,
      // а настоящий адрес — в data-original / data-src.
      const cover =
        (document.querySelector(".js-qv-product-cover") as HTMLImageElement | null) ??
        (document.querySelector(".product-cover img") as HTMLImageElement | null);

      const image = cover
        ? cover.getAttribute("data-original") ??
          cover.getAttribute("data-src") ??
          (cover.src?.startsWith("http") ? cover.src : null)
        : null;

      return {
        name: text("h1"),
        reference: text(".product-reference"),
        brand: text(".product-manufacturer [itemprop='name']"),
        shortDescription: text(".product-description-short"),
        description: (document.querySelector(".product-description") as HTMLElement | null)?.innerText?.trim() ?? "",
        specs,
        breadcrumbs,
        image,
      };
    });

    if (!raw.name) throw new Error("пустое название");

    const sku = raw.reference.replace(/^Код:\s*/i, "").trim() || raw.name;

    const category =
      [...raw.breadcrumbs]
        .reverse()
        .map((crumb) => (crumb.path ? CATEGORY_BY_PATH.get(crumb.path) : undefined))
        .find((found): found is SiteCategory => Boolean(found))?.slug ?? "gpon";

    return {
      slug: slugFromUrl(url),
      name: raw.name,
      sku,
      brand: raw.brand || null,
      category,
      description: raw.description,
      shortDescription:
        raw.shortDescription && raw.shortDescription !== raw.name ? raw.shortDescription : null,
      specs: raw.specs,
      images: raw.image ? [raw.image] : [],
      sourceUrl: url,
    };
  });
}

/** Пустая или однотонная картинка — это заглушка PrestaShop, а не фото товара. */
async function isUsableImage(buffer: Buffer): Promise<boolean> {
  try {
    const stats = await sharp(buffer).stats();
    const alpha = stats.channels.length === 4 ? stats.channels[3] : null;
    const rgb = stats.channels.slice(0, 3);

    // Полностью прозрачное полотно — пустышка.
    if (alpha && alpha.mean === 0) return false;

    // У товарных PNG фон прозрачный, а RGB под ним может быть нулевым.
    // Поэтому вариативность альфы — тоже признак содержимого.
    if (alpha && alpha.stdev >= 2) {
      const meta = await sharp(buffer).metadata();
      return (meta.width ?? 0) >= 120 && (meta.height ?? 0) >= 120;
    }

    if (!rgb.some((channel) => channel.stdev >= 2)) return false;

    const meta = await sharp(buffer).metadata();
    return (meta.width ?? 0) >= 120 && (meta.height ?? 0) >= 120;
  } catch {
    return false;
  }
}

async function downloadImage(url: string, slug: string): Promise<string | null> {
  // medium_default существует у всех товаров; large_default часто отдаёт заглушку.
  const candidates = [
    url.replace(/-medium_default\//, "-large_default/"),
    url,
    url.replace(/-medium_default\//, "-home_default/"),
  ];

  for (const candidate of candidates) {
    try {
      const response = await fetch(candidate, {
        headers: { "User-Agent": "Mozilla/5.0 (compatible; catalog-import)" },
      });
      if (!response.ok) continue;

      const buffer = Buffer.from(await response.arrayBuffer());
      if (!(await isUsableImage(buffer))) continue;

      const filename = `${slug}.webp`;

      await sharp(buffer)
        .trim({ threshold: 12 })
        .resize(800, 800, { fit: "inside", withoutEnlargement: true })
        .webp({ quality: 80, effort: 5 })
        .toFile(join(IMG_DIR, filename));

      return `/products/${filename}`;
    } catch {
      continue;
    }
  }

  return null;
}

async function readExisting(): Promise<CatalogFile | null> {
  try {
    return JSON.parse(await readFile(OUT_JSON, "utf8")) as CatalogFile;
  } catch {
    return null;
  }
}

async function save(products: ScrapedProduct[]) {
  const brands = [...new Set(products.map((product) => product.brand).filter(Boolean) as string[])]
    .sort((a, b) => a.localeCompare(b))
    .map((name) => ({ slug: slugify(name), name }));

  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }

  const catalog: CatalogFile = {
    generatedAt: new Date().toISOString(),
    categories: CATEGORIES.map((category) => ({
      slug: category.slug,
      name: category.name,
      parentSlug: category.parentSlug ?? null,
      sortOrder: category.sortOrder,
      productCount: counts.get(category.slug) ?? 0,
    })),
    brands,
    products,
  };

  await writeFile(OUT_JSON, JSON.stringify(catalog, null, 2), "utf8");
}

async function main() {
  await mkdir(IMG_DIR, { recursive: true });
  await mkdir("prisma/data", { recursive: true });

  const existing = await readExisting();
  const products: ScrapedProduct[] = existing?.products ?? [];
  const bySlug = new Map(products.map((product) => [product.slug, product]));

  const withImages = products.filter((product) => product.images.length > 0).length;
  log(`в базе уже ${products.length} товаров, из них с фото ${withImages}`);

  const browser = await chromium.launch();
  const context = await browser.newContext({
    userAgent:
      "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36",
  });

  // Картинки и шрифты не нужны: ссылки на изображения читаются из разметки.
  await context.route("**/*", (route) => {
    const type = route.request().resourceType();
    if (type === "image" || type === "font" || type === "media") return route.abort();
    return route.continue();
  });

  const page = await context.newPage();

  log("собираю ссылки на товары...");
  const urls = await collectProductUrls(page);
  log(`найдено ссылок: ${urls.length}`);

  // Повторно обрабатываем и те товары, у которых не сохранилось фото:
  // именно из-за них каталог выглядел пустым.
  const queue = urls.filter((url) => {
    const found = bySlug.get(slugFromUrl(url));
    return !found || found.images.length === 0;
  });
  log(`к обработке: ${queue.length} (нет фото или ещё не собраны)`);

  let consecutiveFailures = 0;
  let cooldowns = 0;
  let processed = 0;

  for (const url of queue) {
    const product = await scrapeProduct(page, url);

    if (!product) {
      consecutiveFailures += 1;

      if (consecutiveFailures >= 5 && cooldowns < MAX_COOLDOWNS) {
        cooldowns += 1;
        log(`похоже на блокировку: пауза ${COOLDOWN_MS / 1000}с (${cooldowns}/${MAX_COOLDOWNS})`);
        await sleep(COOLDOWN_MS);
        consecutiveFailures = 0;
        continue;
      }

      if (cooldowns >= MAX_COOLDOWNS && consecutiveFailures >= 5) {
        log("сайт стабильно недоступен, останавливаюсь. Прогресс сохранён.");
        break;
      }

      continue;
    }

    consecutiveFailures = 0;
    processed += 1;

    const image = product.images[0] ? await downloadImage(product.images[0], product.slug) : null;
    product.images = image ? [image] : [];

    const index = products.findIndex((item) => item.slug === product.slug);
    if (index >= 0) products[index] = product;
    else products.push(product);

    await save(products);

    if (processed % 10 === 0) log(`добавлено ${processed}, всего ${products.length}`);
    await sleep(DELAY_MS);
  }

  await browser.close();
  await save(products);

  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }

  log(`итого: ${products.length} товаров`);
  for (const category of CATEGORIES) {
    log(`  ${category.slug}: ${counts.get(category.slug) ?? 0}`);
  }
}

await main();
