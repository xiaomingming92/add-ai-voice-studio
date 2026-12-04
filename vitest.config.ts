import { defineConfig } from "vitest/config";
import { sourceAliases } from "#vite/shared";

export default defineConfig({
  assetsInclude: ["**/*.jar"],
  resolve: {
    alias: sourceAliases,
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
