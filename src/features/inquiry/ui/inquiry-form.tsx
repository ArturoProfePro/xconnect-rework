"use client";

import { useActionState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

import { submitInquiry } from "@/features/inquiry/api/actions";
import {
  initialInquiryState,
  type InquiryInput,
  type InquiryState,
} from "@/features/inquiry/model/schema";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { cn } from "@/shared/lib/utils";

type InquiryFormProps = {
  productId?: string;
  source?: string;
  className?: string;
};

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return (
    <p className="text-xs text-destructive" role="alert">
      {messages[0]}
    </p>
  );
}

const fieldClass = (invalid: boolean) => cn(invalid && "border-destructive aria-invalid:ring-destructive/20");

export function InquiryForm({ productId, source, className }: InquiryFormProps) {
  const [state, formAction, pending] = useActionState<InquiryState, FormData>(
    submitInquiry,
    initialInquiryState,
  );

  if (state.status === "success") {
    return (
      <div
        className={cn("rounded-lg border border-success/40 bg-success/8 p-6", className)}
        role="status"
        aria-live="polite"
      >
        <CheckCircle2 className="size-6 text-success" aria-hidden="true" />
        <p className="mt-3 font-medium">Заявка отправлена</p>
        <p className="mt-1 text-sm text-muted-foreground">{state.message}</p>
      </div>
    );
  }

  const errors = state.fieldErrors ?? {};
  const hasErrors = Object.keys(errors).length > 0;

  return (
    <form action={formAction} className={cn("space-y-4", className)} noValidate>
      <input type="hidden" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {productId ? <input type="hidden" name="productId" value={productId} /> : null}
      {source ? <input type="hidden" name="source" value={source} /> : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="inquiry-name" className="text-sm font-medium">
            Имя <span className="text-destructive">*</span>
          </label>
          <Input
            id="inquiry-name"
            name="name"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? "inquiry-name-error" : undefined}
            className={fieldClass(Boolean(errors.name))}
            placeholder="Как к вам обращаться"
          />
          <div id="inquiry-name-error">
            <FieldError messages={errors.name} />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="inquiry-phone" className="text-sm font-medium">
            Телефон <span className="text-destructive">*</span>
          </label>
          <Input
            id="inquiry-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            aria-invalid={Boolean(errors.phone)}
            aria-describedby={errors.phone ? "inquiry-phone-error" : undefined}
            className={fieldClass(Boolean(errors.phone))}
            placeholder="+7 700 000 00 00"
          />
          <div id="inquiry-phone-error">
            <FieldError messages={errors.phone} />
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inquiry-email" className="text-sm font-medium">
          E-mail
        </label>
        <Input
          id="inquiry-email"
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={Boolean(errors.email)}
          className={fieldClass(Boolean(errors.email))}
          placeholder="name@company.kz"
        />
        <FieldError messages={errors.email} />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="inquiry-message" className="text-sm font-medium">
          Комментарий
        </label>
        <textarea
          id="inquiry-message"
          name="message"
          rows={3}
          className={cn(
            "w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-xs transition-colors",
            "placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-none",
            fieldClass(Boolean(errors.message)),
          )}
          placeholder="Количество, город, сроки — всё, что поможет с расчётом"
        />
        <FieldError messages={errors.message} />
      </div>

      {hasErrors || state.status === "error" ? (
        <p className="text-sm text-destructive" role="alert">
          {state.message ?? "Проверьте поля формы"}
        </p>
      ) : null}

      <div className="space-y-3">
        <Button type="submit" size="lg" disabled={pending} className="w-full sm:w-auto">
          {pending ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Send className="size-4" aria-hidden="true" />
          )}
          {pending ? "Отправляем…" : "Отправить заявку"}
        </Button>
        <p className="text-xs leading-relaxed text-muted-foreground">
          Нажимая кнопку, вы соглашаетесь с обработкой персональных данных.
        </p>
      </div>
    </form>
  );
}

export type { InquiryInput };
