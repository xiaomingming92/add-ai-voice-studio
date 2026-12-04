import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Database from "better-sqlite3";
import { describe, expect, it } from "vitest";

import { syncPantoneDatabase } from "@scripts/pantone/sync-db";
import { parsePantoneSnapshot } from "@/data/pantone-snapshot";

describe("syncPantoneDatabase", () => {
  it("imports reviewed Pantone fixtures and exports a browser snapshot", async () => {
    const directory = await mkdtemp(join(tmpdir(), "pantone-sync-"));
    const dbPath = join(directory, "pantone.sqlite");
    const snapshotPath = join(directory, "snapshot.json");

    try {
      const result = await syncPantoneDatabase(
        "data/pantone/seed.current.json",
        dbPath,
        snapshotPath,
      );
      expect(result.paletteCount).toBe(22);
      expect(result.colorCount).toBe(176);

      const db = new Database(dbPath, { readonly: true });
      expect(
        db.prepare("SELECT COUNT(*) AS count FROM palettes").get(),
      ).toEqual({ count: 22 });
      expect(
        db.prepare("SELECT COUNT(*) AS count FROM palette_colors").get(),
      ).toEqual({ count: 176 });
      db.close();

      const palettes = parsePantoneSnapshot(
        JSON.parse(await readFile(snapshotPath, "utf8")),
      );
      expect(palettes).toHaveLength(22);
      expect(palettes[0].sourceId).toBe("pantone");
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });
});
