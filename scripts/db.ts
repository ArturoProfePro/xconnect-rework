import { existsSync } from "node:fs";

import EmbeddedPostgres from "embedded-postgres";

/**
 * Локальный Postgres для разработки.
 *
 * В окружении нет Docker и системного Postgres, поэтому кластер запускается
 * как обычный процесс из бинарников пакета `embedded-postgres`.
 * Данные лежат в `.pgdata` и переживают перезапуск.
 *
 * Порт намеренно не 5432, чтобы не конфликтовать с системным Postgres,
 * если он когда-нибудь появится.
 */

const PORT = Number(process.env.PG_PORT ?? 5433);
const USER = process.env.PG_USER ?? "postgres";
const PASSWORD = process.env.PG_PASSWORD ?? "postgres";
const DATABASE = process.env.PG_DATABASE ?? "xconnect";
const DATA_DIR = process.env.PG_DATA_DIR ?? ".pgdata";

const log = (message: string) => console.log(`[db] ${message}`);

const postgres = new EmbeddedPostgres({
  databaseDir: DATA_DIR,
  port: PORT,
  user: USER,
  password: PASSWORD,
  authMethod: "scram-sha-256",
  persistent: true,
  // Сборка Next открывает соединения из нескольких воркеров сразу.
  postgresFlags: ["-c", "max_connections=200"],
  onLog: (message) => log(message.trim()),
  onError: (error) => console.error("[db:error]", error),
});

const alreadyInitialised = existsSync(`${DATA_DIR}/PG_VERSION`);

if (!alreadyInitialised) {
  log("инициализирую кластер...");
  await postgres.initialise();
}

await postgres.start();
log(`слушает 127.0.0.1:${PORT}`);

const admin = postgres.getPgClient("postgres");
await admin.connect();

const existing = await admin.query("select 1 from pg_database where datname = $1", [DATABASE]);
if (existing.rowCount === 0) {
  await admin.query(`create database "${DATABASE}"`);
  log(`база "${DATABASE}" создана`);
}
await admin.end();

log(`готово: postgresql://${USER}:${PASSWORD}@127.0.0.1:${PORT}/${DATABASE}`);

const shutdown = async (signal: string) => {
  log(`получен ${signal}, останавливаюсь`);
  await postgres.stop();
  process.exit(0);
};

process.on("SIGINT", () => void shutdown("SIGINT"));
process.on("SIGTERM", () => void shutdown("SIGTERM"));

// Держим процесс живым: кластер запущен как отдельный процесс.
setInterval(() => {}, 2 ** 30);
