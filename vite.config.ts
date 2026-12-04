import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";
import { sourceAliases } from "#vite/shared";
import { studioPaletteApiPlugin } from "./server/studio-palette-api.ts";

export default defineConfig({
  base: "./",
  assetsInclude: ["**/*.jar"],
  plugins: [react(), studioPaletteApiPlugin(), viteSingleFile()],
  resolve: {
    alias: sourceAliases,
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    assetsInlineLimit: 100_000_000,
  },
});
