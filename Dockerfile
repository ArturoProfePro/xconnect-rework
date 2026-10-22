# syntax=docker/dockerfile:1

FROM oven/bun:1 AS base
WORKDIR /app

ENV NEXT_TELEMETRY_DISABLED=1

# Нужен только для `prisma generate` на этапе установки; в рантайме compose
# подставляет реальный адрес базы.
ENV DATABASE_URL="postgresql://postgres:postgres@db:5432/xconnect?schema=public"

# Зависимости отдельным слоем: переживают изменения в коде.
# prisma.config.ts и схема нужны, потому что postinstall выполняет `prisma generate`.
COPY package.json bun.lock ./
COPY prisma.config.ts ./
COPY prisma/schema.prisma ./prisma/schema.prisma
RUN bun install --frozen-lockfile

# Остальное приложение: исходники, миграции, данные каталога и изображения.
COPY . .

EXPOSE 3000

# Миграции, сид и сборка выполняются при старте контейнера.
# `next build` пререндерит страницы товаров, поэтому ему нужна доступная база —
# на этапе сборки образа её нет.
CMD ["sh", "./docker/entrypoint.sh"]
