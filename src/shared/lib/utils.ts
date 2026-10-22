import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Объединяет классы Tailwind, разрешая конфликты в пользу последнего.
 * Единственное место, где допускается условная сборка классов.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
