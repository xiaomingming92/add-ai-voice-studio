import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

export const sourceAliases = Object.freeze([
  {
    find: "@root",
    replacement: root,
  },
  {
    find: "@scripts",
    replacement: fileURLToPath(new URL("./scripts", import.meta.url)),
  },
  {
    find: "@",
    replacement: fileURLToPath(new URL("./src", import.meta.url)),
  },
]);
