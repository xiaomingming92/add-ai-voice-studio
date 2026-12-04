import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig([
  {
    ignores: [
      "dist/**",
      "node_modules/**",
      "flutter-export/**",
      ".add/**",
      ".agents/**",
      ".codex/**",
      "src/generated/add-prisma-schema/**",
      "src/generated/studio-prisma/**",
      "scripts/export-db.ts",
      "logs/**",
      "ai-voice-visual-studio.html",
    ],
  },
  {
    files: ["**/*.{js,mjs}"],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: globals.node,
    },
  },
  {
    files: ["src/engine/**/*.js"],
    languageOptions: {
      globals: globals.browser,
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": "off",
    },
  },
  {
    files: ["src/export/web-runtime.js"],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [
      js.configs.recommended,
      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,
    ],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    plugins: {
      "react-hooks": reactHooks,
    },
    rules: {
      ...reactHooks.configs.flat.recommended.rules,
      "@typescript-eslint/consistent-type-definitions": ["error", "interface"],
      "@typescript-eslint/consistent-type-imports": [
        "error",
        { prefer: "type-imports" },
      ],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-import-type-side-effects": "error",
      "no-restricted-globals": [
        "error",
        {
          name: "localStorage",
          message:
            "Theme state is in-memory MobX state; do not persist it in localStorage.",
        },
      ],
      "no-restricted-properties": [
        "error",
        {
          object: "window",
          property: "localStorage",
          message:
            "Theme state is in-memory MobX state; do not persist it in localStorage.",
        },
      ],
      "no-restricted-syntax": [
        "error",
        {
          selector: "TSTypeAnnotation > TSTypeLiteral",
          message:
            "Extract inline object types into named interfaces under src/app/types.ts.",
        },
        {
          selector: "TSTypeParameterInstantiation > TSUnionType",
          message:
            "Extract inline unions into named types under src/app/types.ts.",
        },
      ],
    },
  },
  {
    files: ["src/theme/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths: ["react", "react-dom", "mobx-react-lite"],
        },
      ],
    },
  },
]);
