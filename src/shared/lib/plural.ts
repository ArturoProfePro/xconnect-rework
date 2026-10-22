/**
 * Русская плюрализация: 1 товар, 2 товара, 5 товаров.
 * Без библиотеки — правило простое и хорошо тестируется.
 */
export function pluralizeRu(count: number, forms: [string, string, string]): string {
  const abs = Math.abs(count) % 100;
  const lastDigit = abs % 10;

  if (abs > 10 && abs < 20) return forms[2];
  if (lastDigit > 1 && lastDigit < 5) return forms[1];
  if (lastDigit === 1) return forms[0];
  return forms[2];
}

export const productCountLabel = (count: number) =>
  `${count} ${pluralizeRu(count, ["товар", "товара", "товаров"])}`;
