# Xconnect — реворк каталога

Демонстрационный реворк сайта [xconnect.kz](https://xconnect.kz) — B2B-каталог оборудования
для оптических сетей (GPON, OLT/ONU, коммутаторы, кабель, компоненты FTTX).

Это не продакшн и не миграция клиента: контент каталога — образец, данные упрощены.

## Стек

- **Next.js 16.4** (App Router, Cache Components, Partial Prefetching)
- **React 19.3**
- **TypeScript** (strict)
- **Tailwind CSS 4** + **shadcn/ui**
- **PostgreSQL** + **Prisma 7**
- **zod** — валидация на границах
- **bun** — пакетный менеджер и раннер

## Быстрый старт

```bash
bun install
cp .env.example .env

bun run db:up        # локальный Postgres на :5433 (embedded, без Docker)
bun run db:migrate   # применить миграции
bun run db:seed      # наполнить каталог образцом

bun dev              # http://localhost:3000
```

`db:up` держит процесс в foreground — запускайте его в отдельном терминале.

## Команды

| Команда | Что делает |
|---|---|
| `bun dev` | дев-сервер |
| `bun run build` | прод-сборка |
| `bun run lint` | eslint |
| `bun run typecheck` | генерация типов Next + `tsc --noEmit` |
| `bun run test` | юнит и компонентные тесты (Vitest) |
| `bun run test:e2e` | e2e-тесты (Playwright + axe) |
| `bun run db:up` | поднять локальный Postgres |
| `bun run db:migrate` | миграции Prisma |
| `bun run db:seed` | пересоздать данные каталога |
| `bun run db:studio` | Prisma Studio |

## Структура

```
src/
  app/          маршруты и композиция страниц
  features/     вертикальные модули (catalog, product, inquiry, search)
  entities/     доменные типы
  shared/       ui-кит, layout, конфиг, утилиты
  db/           Prisma-клиент и мапперы
prisma/         схема и seed
scripts/        запуск локального Postgres
```

Правила архитектуры и разработки — в [AGENTS.md](./AGENTS.md).

## Особенности

- **Цен нет намеренно.** Каталог работает в режиме «цена по запросу»: конверсия идёт через
  форму заявки, а не через корзину. Корзины и личного кабинета нет.
- **Фильтры и пагинация живут в URL** — ссылки шарятся, «назад» работает, JS для базового
  сценария не нужен.
- **Локальный Postgres** запускается из пакета `embedded-postgres`, потому что в окружении
  нет Docker и системного PostgreSQL. Данные лежат в `.pgdata`.
- **Тест-стек** (Vitest + Playwright) пока не установлен — это следующий шаг.
