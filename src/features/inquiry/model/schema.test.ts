import { describe, expect, it } from "vitest";

import { inquirySchema } from "./schema";

const valid = {
  name: "Иван",
  phone: "+7 701 123 45 67",
};

describe("inquirySchema", () => {
  it("принимает минимально корректную заявку", () => {
    expect(inquirySchema.safeParse(valid).success).toBe(true);
  });

  it("принимает телефон без форматирования", () => {
    expect(inquirySchema.safeParse({ ...valid, phone: "77011234567" }).success).toBe(true);
  });

  it("требует имя не короче двух символов", () => {
    const result = inquirySchema.safeParse({ ...valid, name: "И" });
    expect(result.success).toBe(false);
  });

  it("обрезает пробелы вокруг имени", () => {
    const result = inquirySchema.safeParse({ ...valid, name: "  Иван  " });
    expect(result.success && result.data.name).toBe("Иван");
  });

  it.each([
    ["слишком короткий", "12345"],
    ["слишком длинный", "1234567890123456"],
    ["с буквами", "+7 701 ABC 45 67"],
  ])("отклоняет телефон: %s", (_label, phone) => {
    expect(inquirySchema.safeParse({ ...valid, phone }).success).toBe(false);
  });

  it("принимает пустой e-mail", () => {
    expect(inquirySchema.safeParse({ ...valid, email: "" }).success).toBe(true);
  });

  it("принимает корректный e-mail", () => {
    expect(inquirySchema.safeParse({ ...valid, email: "name@company.kz" }).success).toBe(true);
  });

  it("отклоняет некорректный e-mail", () => {
    expect(inquirySchema.safeParse({ ...valid, email: "not-an-email" }).success).toBe(false);
  });

  it("принимает uuid товара и отклоняет мусор", () => {
    expect(
      inquirySchema.safeParse({
        ...valid,
        productId: "3f1c2a9e-1b2d-4c3e-8f4a-5b6c7d8e9f01",
      }).success,
    ).toBe(true);

    expect(inquirySchema.safeParse({ ...valid, productId: "not-a-uuid" }).success).toBe(false);
  });

  it("ограничивает длину сообщения", () => {
    expect(inquirySchema.safeParse({ ...valid, message: "a".repeat(2001) }).success).toBe(false);
  });
});
