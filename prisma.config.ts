import { resolve } from "node:path";

import { defineConfig } from "prisma/config";

const databasePath = resolve(
  process.env.STUDIO_PALETTE_DB ?? "data/pantone/pantone.sqlite",
);

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: `file:${databasePath}`,
  },
});
