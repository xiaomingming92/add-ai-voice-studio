import { defineConfig } from "vitest/config";
import { sourceAliases } from "#vite/shared";

export default defineConfig({
  resolve: {
    alias: sourceAliases,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
