import { randomUUID } from "node:crypto";
import { resolve } from "node:path";

import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { VOICE_VISUAL_RULES } from "../src/caijuehub/strategies/voice-visual-decisions.ts";
import { voicePaletteSchema } from "../src/color-pipeline/contracts.ts";
import type { VoicePalette } from "../src/app/types.ts";
import {
  studioPaletteSchemeInputSchema,
  type StudioPaletteHistoryItem,
  type StudioPaletteScheme,
  type StudioPaletteSchemeInput,
} from "../src/color-pipeline/studio-palette-scheme.ts";
import { PrismaClient } from "../src/generated/studio-prisma/client.ts";
import pantoneSeed from "../src/generated/pantone-palettes.json" with {
  type: "json",
};

const databasePath = resolve(
  process.env.STUDIO_PALETTE_DB ?? "data/pantone/pantone.sqlite",
);
const databaseUrl = `file:${databasePath}`;
const globalForStudioPalette = globalThis as unknown as {
  studioPalettePrisma?: PrismaClient;
};

const prisma =
  globalForStudioPalette.studioPalettePrisma ??
  new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: databaseUrl }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForStudioPalette.studioPalettePrisma = prisma;
}

let seedPromise: Promise<void> | null = null;

interface PaletteRecordColor {
  position: number;
  name: string;
  code: string | null;
  hex: string;
  r: number;
  g: number;
  b: number;
  a: number;
}

interface PaletteRecord {
  id: string;
  schemeKey: string | null;
  sourcePaletteId: string;
  slotIndex: number | null;
  name: string;
  description: string;
  year: number;
  theme: string;
  createdAt: Date;
  updatedAt: Date;
  colors: PaletteRecordColor[];
}

function historyItemFromRecord(
  record: PaletteRecord,
): StudioPaletteHistoryItem {
  const colors = record.colors
    .slice()
    .sort((left, right) => left.position - right.position);
  return {
    id: record.id,
    schemeKey: record.schemeKey ?? record.id,
    slotIndex: record.slotIndex,
    name: record.name,
    description: record.description,
    sourcePaletteId: record.sourcePaletteId,
    theme: record.theme === "dark" ? "dark" : "light",
    createdAt: record.createdAt.toISOString(),
    updatedAt: record.updatedAt.toISOString(),
    palette: {
      id: `studio-scheme-${record.id}`,
      sourceId: "custom",
      scope: {
        companyId: "studio",
        projectId: "local",
        label: record.name,
      },
      year: record.year,
      label: record.name,
      source: record.description || "Studio saved palette scheme",
      colors: colors.map((color) => ({
        name: color.name,
        code: color.code ?? undefined,
        hex: color.hex,
        rgb: [color.r, color.g, color.b],
        alpha: color.a,
      })),
      dark: colors.map((color) => [color.r, color.g, color.b]),
      light: colors.map((color) => [color.r, color.g, color.b]),
      darkAlpha: colors.map((color) => color.a),
      lightAlpha: colors.map((color) => color.a),
    },
  };
}

function currentSchemeFromRecord(record: PaletteRecord): StudioPaletteScheme {
  if (record.slotIndex === null) {
    throw new Error("当前方案缺少槽位");
  }
  return {
    ...historyItemFromRecord(record),
    slotIndex: record.slotIndex,
  };
}

async function readScheme(id: string) {
  const record = await prisma.studioPaletteScheme.findUnique({
    where: { id },
    include: { colors: { orderBy: { position: "asc" } } },
  });
  return record ? historyItemFromRecord(record) : null;
}

async function readSchemes(): Promise<StudioPaletteScheme[]> {
  const records = await prisma.studioPaletteScheme.findMany({
    where: { slotIndex: { gte: 0 } },
    orderBy: { slotIndex: "asc" },
    include: { colors: { orderBy: { position: "asc" } } },
  });
  return records.map(currentSchemeFromRecord);
}

async function readHistory(): Promise<StudioPaletteHistoryItem[]> {
  const records = await prisma.studioPaletteScheme.findMany({
    orderBy: { createdAt: "desc" },
    take: VOICE_VISUAL_RULES.palette.history_limit,
    include: { colors: { orderBy: { position: "asc" } } },
  });
  return records.map(historyItemFromRecord);
}

function prototypePalette(): VoicePalette | null {
  const candidate = pantoneSeed.palettes.find(
    (palette) => palette.id === "2022-wellspring",
  );
  if (!candidate) {
    return null;
  }
  const parsed = voicePaletteSchema.safeParse(candidate);
  return parsed.success ? parsed.data : null;
}

async function seedPrototypeScheme() {
  const count = await prisma.studioPaletteScheme.count({
    where: { slotIndex: { gte: 0 } },
  });
  if (count > 0) {
    return;
  }
  const palette = prototypePalette();
  if (!palette) {
    return;
  }
  await saveScheme({
    slotIndex: 0,
    name: "原型默认 · 自然源泉",
    description: "Studio 启动用的原型 Wellspring 八色方案",
    sourcePaletteId: palette.id,
    theme: "light",
    palette,
  });
}

function ensureSeeded() {
  seedPromise ??= seedPrototypeScheme().catch((error: unknown) => {
      seedPromise = null;
      throw error;
    });
  return seedPromise;
}

export async function listSchemes(): Promise<StudioPaletteScheme[]> {
  await ensureSeeded();
  return readSchemes();
}

export async function listHistory(): Promise<StudioPaletteHistoryItem[]> {
  await ensureSeeded();
  return readHistory();
}

export async function saveScheme(
  inputValue: StudioPaletteSchemeInput,
  existingId?: string,
): Promise<StudioPaletteScheme> {
  const input = studioPaletteSchemeInputSchema.parse(inputValue);
  const existingRevision =
    existingId === undefined
      ? null
      : await prisma.studioPaletteScheme.findUnique({
          where: { id: existingId },
        });
  const id = randomUUID();
  const schemeKey =
    input.schemeKey ?? existingRevision?.schemeKey ?? randomUUID();
  const now = new Date();
  const colors = input.palette.colors.slice(0, 8).map((color, index) => ({
    position: index,
    name: color.name,
    code: color.code ?? null,
    hex: color.hex,
    r: color.rgb[0],
    g: color.rgb[1],
    b: color.rgb[2],
    a: color.alpha,
  }));

  await prisma.$transaction(async (transaction) => {
    await transaction.studioPaletteScheme.updateMany({
      where: { slotIndex: input.slotIndex },
      data: {
        slotIndex: null,
        updatedAt: now,
      },
    });
    await transaction.studioPaletteScheme.create({
      data: {
      id,
      schemeKey,
      slotIndex: input.slotIndex,
      name: input.name,
      description: input.description,
      sourcePaletteId: input.sourcePaletteId,
      year: input.palette.year,
      theme: input.theme,
      createdAt: now,
      updatedAt: now,
      colors: { create: colors },
      },
    });
  });

  const saved = await readScheme(id);
  if (saved?.slotIndex == null) {
    throw new Error("方案写入后无法读取");
  }
  return { ...saved, slotIndex: saved.slotIndex };
}

export async function deleteScheme(id: string): Promise<boolean> {
  const result = await prisma.studioPaletteScheme.deleteMany({
    where: { id },
  });
  return result.count > 0;
}
