import { createHash } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import Database from "better-sqlite3";
import { z } from "zod";

import type { VoicePalette } from "@/app/types.ts";

const colorSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1).optional(),
  hex: z.string().regex(/^#[0-9a-f]{6,8}$/i),
});

const paletteSchema = z.object({
  id: z.string().min(1),
  sourceId: z.literal("pantone"),
  year: z.number().int(),
  label: z.string().min(1),
  source: z.string().min(1),
  colors: z.array(colorSchema).length(8),
});

const seedSchema = z.object({
  contractVersion: z.literal(1),
  source: z.string().min(1),
  reviewed: z.literal(true),
  palettes: z.array(paletteSchema).min(1),
});

const paletteRowSchema = z.object({
  id: z.string().min(1),
  source_id: z.literal("pantone"),
  year: z.number().int(),
  label: z.string().min(1),
  source: z.string().min(1),
});

const colorRowSchema = z.object({
  palette_id: z.string().min(1),
  name: z.string().min(1),
  code: z.string().nullable(),
  hex: z.string().regex(/^#[0-9a-f]{6,8}$/i),
  r: z.number(),
  g: z.number(),
  b: z.number(),
  a: z.number(),
});
type ColorRow = z.infer<typeof colorRowSchema>;

const paletteColumnRowSchema = z.object({ name: z.string().min(1) });

export async function syncPantoneDatabase(
  seedPath: string,
  targetDbPath: string,
  targetSnapshotPath: string,
) {
  const seedSource = await readFile(resolve(seedPath), "utf8");
  const seed = seedSchema.parse(JSON.parse(seedSource));
  const seedHash = createHash("sha256").update(seedSource).digest("hex");
  const dbPath = resolve(targetDbPath);
  await mkdir(dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS metadata (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS palettes (
      id TEXT PRIMARY KEY,
      source_id TEXT NOT NULL,
      year INTEGER NOT NULL,
      label TEXT NOT NULL,
      source TEXT NOT NULL,
      status TEXT NOT NULL,
      provenance TEXT NOT NULL,
      reviewed_at TEXT NOT NULL,
      sort_order INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE IF NOT EXISTS palette_colors (
      palette_id TEXT NOT NULL REFERENCES palettes(id) ON DELETE CASCADE,
      position INTEGER NOT NULL,
      name TEXT NOT NULL,
      code TEXT,
      hex TEXT NOT NULL,
      r REAL NOT NULL,
      g REAL NOT NULL,
      b REAL NOT NULL,
      a REAL NOT NULL,
      PRIMARY KEY (palette_id, position)
    );
    CREATE INDEX IF NOT EXISTS palettes_year_idx ON palettes(year DESC);
  `);
  const paletteColumns = z.array(paletteColumnRowSchema).parse(
    db.prepare("PRAGMA table_info(palettes)").all(),
  );
  if (!paletteColumns.some((column) => column.name === "sort_order")) {
    db.exec(
      "ALTER TABLE palettes ADD COLUMN sort_order INTEGER NOT NULL DEFAULT 0",
    );
  }

  const upsertPalette = db.prepare(`
    INSERT INTO palettes (
      id, source_id, year, label, source, status, provenance, reviewed_at,
      sort_order
    ) VALUES (
      @id, @sourceId, @year, @label, @source,
      'published', @provenance, @reviewedAt, @sortOrder
    )
    ON CONFLICT(id) DO UPDATE SET
      source_id = excluded.source_id,
      year = excluded.year,
      label = excluded.label,
      source = excluded.source,
      status = excluded.status,
      provenance = excluded.provenance,
      reviewed_at = excluded.reviewed_at,
      sort_order = excluded.sort_order
  `);
  const deleteColors = db.prepare(
    "DELETE FROM palette_colors WHERE palette_id = ?",
  );
  const insertColor = db.prepare(`
    INSERT INTO palette_colors (
      palette_id, position, name, code, hex, r, g, b, a
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.transaction(() => {
    for (const [sortOrder, palette] of seed.palettes.entries()) {
      upsertPalette.run({
        ...palette,
        provenance: seed.source,
        reviewedAt: new Date().toISOString().slice(0, 10),
        sortOrder,
      });
      deleteColors.run(palette.id);
      palette.colors.forEach((color, index) => {
        insertColor.run(
          palette.id,
          index,
          color.name,
          color.code ?? null,
          color.hex.toUpperCase(),
          Number.parseInt(color.hex.slice(1, 3), 16) / 255,
          Number.parseInt(color.hex.slice(3, 5), 16) / 255,
          Number.parseInt(color.hex.slice(5, 7), 16) / 255,
          color.hex.length === 9
            ? Number.parseInt(color.hex.slice(7, 9), 16) / 255
            : 1,
        );
      });
    }
    db.prepare(
      "INSERT OR REPLACE INTO metadata(key, value) VALUES ('seed_sha256', ?)",
    ).run(seedHash);
  })();

  const palettes = z.array(paletteRowSchema).parse(
    db
      .prepare(
        `SELECT id, source_id, year, label, source
         FROM palettes WHERE status = 'published'
         ORDER BY sort_order ASC, id ASC`,
      )
      .all(),
  );
  const colors = z.array(colorRowSchema).parse(
    db
      .prepare(
        `SELECT palette_id, name, code, hex, r, g, b, a
         FROM palette_colors ORDER BY palette_id, position ASC`,
      )
      .all(),
  );
  db.close();

  const colorsByPalette = new Map<string, ColorRow[]>();
  for (const color of colors) {
    const list = colorsByPalette.get(color.palette_id) ?? [];
    list.push(color);
    colorsByPalette.set(color.palette_id, list);
  }
  const snapshot: VoicePalette[] = palettes.map((palette) => {
    const paletteColors = (colorsByPalette.get(palette.id) ?? []).map(
      (color) => ({
        name: color.name,
        code: color.code ?? undefined,
        hex: color.hex,
        rgb: [color.r, color.g, color.b] as [number, number, number],
        alpha: color.a,
      }),
    );
    return {
      id: palette.id,
      sourceId: palette.source_id,
      year: palette.year,
      label: palette.label,
      source: palette.source,
      colors: paletteColors,
      dark: paletteColors.map((color) => [...color.rgb]),
      light: paletteColors.map((color) => [...color.rgb]),
      darkAlpha: paletteColors.map((color) => color.alpha),
      lightAlpha: paletteColors.map((color) => color.alpha),
    };
  });

  const snapshotPath = resolve(targetSnapshotPath);
  await mkdir(dirname(snapshotPath), { recursive: true });
  await writeFile(
    snapshotPath,
    `${JSON.stringify({ contractVersion: 1, seedHash, palettes: snapshot }, null, 2)}\n`,
    "utf8",
  );
  return { paletteCount: snapshot.length, colorCount: colors.length, seedHash };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const result = await syncPantoneDatabase(
    "data/pantone/seed.current.json",
    "data/pantone/pantone.sqlite",
    "src/generated/pantone-palettes.json",
  );
  console.log(
    `Pantone SQLite synced: ${result.paletteCount} palettes, ${result.colorCount} colors`,
  );
}
