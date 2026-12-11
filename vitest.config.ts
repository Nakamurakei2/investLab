import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "server-only": path.resolve(__dirname, "tests/server-only.ts"),
    },
  },
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.ts", "src/__tests__/**/*.test.{ts,tsx}"],
    clearMocks: true,
    setupFiles: ["./vitest.setup.ts"],
  },
});
