import { z } from "zod";

/**
 * Валидация переменных окружения на старте.
 * Падать при старте лучше, чем получить невнятную ошибку в рантайме.
 */
const serverEnvSchema = z.object({
  DATABASE_URL: z
    .string()
    .min(1, "DATABASE_URL обязателен")
    .refine((value) => value.startsWith("postgresql://") || value.startsWith("postgres://"), {
      message: "DATABASE_URL должен быть строкой подключения к PostgreSQL",
    }),
});

export const serverEnv = serverEnvSchema.parse({
  DATABASE_URL: process.env.DATABASE_URL,
});
