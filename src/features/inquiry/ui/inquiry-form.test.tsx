import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

vi.mock("@/features/inquiry/api/actions", () => ({
  submitInquiry: vi.fn(async () => ({
    status: "error",
    message: "Проверьте выделенные поля",
    fieldErrors: {
      name: ["Укажите имя"],
      phone: ["Укажите телефон"],
    },
  })),
}));

import { InquiryForm } from "./inquiry-form";

describe("InquiryForm", () => {
  it("показывает обязательные поля", () => {
    render(<InquiryForm />);

    expect(screen.getByLabelText(/Имя/)).toBeRequired();
    expect(screen.getByLabelText(/Телефон/)).toBeRequired();
    expect(screen.getByLabelText("E-mail")).not.toBeRequired();
    expect(screen.getByRole("button", { name: /Отправить заявку/ })).toBeEnabled();
  });

  it("показывает ошибки полей после отправки", async () => {
    const user = userEvent.setup();
    render(<InquiryForm />);

    await user.click(screen.getByRole("button", { name: /Отправить заявку/ }));

    expect(await screen.findByText("Укажите имя")).toBeInTheDocument();
    expect(screen.getByText("Укажите телефон")).toBeInTheDocument();
    expect(screen.getByLabelText(/Имя/)).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByLabelText(/Телефон/)).toHaveAttribute("aria-invalid", "true");
  });

  it("передаёт товар и источник скрытыми полями", () => {
    const { container } = render(
      <InquiryForm productId="3f1c2a9e-1b2d-4c3e-8f4a-5b6c7d8e9f01" source="product:SKU-1" />,
    );

    expect(container.querySelector('input[name="productId"]')).toHaveValue(
      "3f1c2a9e-1b2d-4c3e-8f4a-5b6c7d8e9f01",
    );
    expect(container.querySelector('input[name="source"]')).toHaveValue("product:SKU-1");
  });
});
