import "server-only";

import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "@/generated/prisma/client";
import { serverEnv } from "@/shared/config/env";

/**
 * Единственный экземпляр PrismaClient на процесс.
 * В dev Next перезагружает модули, поэтому клиент кэшируется в globalThis —
 * иначе каждый hot reload открывал бы новый пул соединений.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  return new PrismaClient({
    // Пул намеренно небольшой: при сборке Next запускает много воркеров,
    // и каждый создаёт свой клиент. Иначе упираемся в max_connections Postgres.
    adapter: new PrismaPg({
      connectionString: serverEnv.DATABASE_URL,
      max: 4,
    }),
  });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
