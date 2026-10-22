"use server";

import { z } from "zod";

import { prisma } from "@/db/client";
import {
  inquirySchema,
  type InquiryState,
} from "@/features/inquiry/model/schema";

const asString = (value: FormDataEntryValue | null): string =>
  typeof value === "string" ? value : "";

export async function submitInquiry(
  _previousState: InquiryState,
  formData: FormData,
): Promise<InquiryState> {
  // Honeypot: люди это поле не видят и не заполняют.
  if (asString(formData.get("company")).trim() !== "") {
    return { status: "success", message: "Заявка отправлена." };
  }

  const parsed = inquirySchema.safeParse({
    name: asString(formData.get("name")),
    phone: asString(formData.get("phone")),
    email: asString(formData.get("email")),
    message: asString(formData.get("message")),
    productId: asString(formData.get("productId")) || undefined,
    source: asString(formData.get("source")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Проверьте выделенные поля",
      fieldErrors: z.flattenError(parsed.error).fieldErrors,
    };
  }

  const { email, message, productId, source, ...rest } = parsed.data;

  try {
    await prisma.inquiry.create({
      data: {
        ...rest,
        email: email ? email : null,
        message: message ? message : null,
        productId: productId ?? null,
        source: source ?? null,
      },
    });
  } catch {
    return {
      status: "error",
      message: "Не удалось отправить заявку. Попробуйте ещё раз или позвоните нам.",
    };
  }

  return {
    status: "success",
    message: "Заявка отправлена. Свяжемся с вами в рабочее время.",
  };
}
