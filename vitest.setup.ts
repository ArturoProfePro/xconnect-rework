import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Testing Library не умеет автоматически чиститься без глобального afterEach,
// поэтому регистрируем вручную: иначе DOM копится между тестами.
afterEach(() => {
  cleanup();
});
