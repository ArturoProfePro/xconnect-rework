#!/bin/sh
set -eu

echo "[entrypoint] применяю миграции..."
bunx prisma migrate deploy

echo "[entrypoint] проверяю каталог..."
SEED_IF_EMPTY=true bun prisma/seed.ts

echo "[entrypoint] собираю приложение (нужна база для пререндера)..."
bun run build

echo "[entrypoint] запускаю сервер..."
exec bun run start
