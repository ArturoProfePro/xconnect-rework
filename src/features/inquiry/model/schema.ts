import { z } from "zod";

/**
 * Схема заявки — единственная точка валидации для формы.
 * Телефон обязателен: в исходном сайте формы его не было, и это главная потеря лидов.
 */

const phoneSchema = z
  .string()
  .trim()
  .min(1, "Укажите телефон")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 10 && digits.length <= 15;
  }, "Телефон должен содержать от 10 до 15 цифр")
  .refine(
    (value) => /^\+?[\d\s()-]+$/.test(value),
    "Допустимы цифры, пробелы, скобки, дефис и знак +",
  );

export const inquirySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Укажите имя")
    .max(80, "Имя слишком длинное"),
  phone: phoneSchema,
  email: z
    .union([z.literal(""), z.email("Проверьте адрес электронной почты")])
    .optional(),
  message: z
    .string()
    .trim()
    .max(2000, "Сообщение слишком длинное")
    .optional(),
  productId: z.uuid("Некорректный товар").optional(),
  source: z.string().trim().max(40).optional(),
});

export type InquiryInput = z.infer<typeof inquirySchema>;

export type InquiryState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<keyof InquiryInput, string[]>>;
};

export const initialInquiryState: InquiryState = { status: "idle" };
