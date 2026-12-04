import { z } from "zod";

import type {
  ColorSourceId,
  PaletteLifecycleStatus,
  PaletteScope,
  VoicePalette,
} from "@/app/types";

export interface ColorSourceDescriptor {
  id: ColorSourceId;
  label: string;
  shortLabel: string;
  description: string;
  mode: "catalog" | "managed";
}

export const colorSourceIdSchema = z.enum([
  "pantone",
  "adobe",
  "ral",
  "css",
  "brand",
  "custom",
]);

const rgbTupleSchema = z.tuple([
  z.number().min(0).max(1),
  z.number().min(0).max(1),
  z.number().min(0).max(1),
]);

const paletteColorSchema = z.object({
  name: z.string().min(1),
  code: z.string().min(1).optional(),
  hex: z.string().regex(/^#[0-9a-f]{6}([0-9a-f]{2})?$/i),
  rgb: rgbTupleSchema,
  alpha: z.number().min(0).max(1),
});

export const paletteScopeSchema = z.object({
  companyId: z.string().min(1).max(80),
  projectId: z.string().min(1).max(80),
  label: z.string().min(1).max(120).optional(),
});

export const voicePaletteSchema = z.object({
  id: z.string().min(1),
  sourceId: colorSourceIdSchema,
  scope: paletteScopeSchema.optional(),
  year: z.number().int().min(1990).max(2100),
  label: z.string().min(1),
  source: z.string().min(1),
  colors: z.array(paletteColorSchema).length(8),
  dark: z.array(rgbTupleSchema).length(8),
  light: z.array(rgbTupleSchema).length(8),
  darkAlpha: z.array(z.number().min(0).max(1)).length(8),
  lightAlpha: z.array(z.number().min(0).max(1)).length(8),
}) satisfies z.ZodType<VoicePalette>;

export const COLOR_SOURCES: ColorSourceDescriptor[] = [
  {
    id: "pantone",
    label: "PANTONE",
    shortLabel: "潘通",
    description: "静态示例目录；正式接入需授权数据源",
    mode: "catalog",
  },
  {
    id: "adobe",
    label: "Adobe Color",
    shortLabel: "Adobe",
    description: "Adobe Color 云色板与调色板导入适配器",
    mode: "catalog",
  },
  {
    id: "ral",
    label: "RAL",
    shortLabel: "劳尔",
    description: "工业色卡供应源适配器",
    mode: "catalog",
  },
  {
    id: "css",
    label: "CSS Color",
    shortLabel: "CSS",
    description: "标准 CSS 命名色与自定义色值",
    mode: "catalog",
  },
  {
    id: "brand",
    label: "Brand",
    shortLabel: "品牌",
    description: "品牌规范与私有色彩目录",
    mode: "catalog",
  },
  {
    id: "custom",
    label: "Custom",
    shortLabel: "自定义",
    description: "草稿、人工审核与发布管理",
    mode: "managed",
  },
];

const rgbaSchema = z.tuple([
  z.number().min(0).max(1),
  z.number().min(0).max(1),
  z.number().min(0).max(1),
  z.number().min(0).max(1),
]);

const catalogColorSchema = z.object({
  id: z.string().min(1).max(80),
  name: z.string().min(1).max(100),
  code: z.string().min(1).max(80).optional(),
  rgba: rgbaSchema,
});

export const DEFAULT_PALETTE_SCOPE: PaletteScope = {
  companyId: "demo-company",
  projectId: "add-ai-voice-visual-studio",
  label: "AI Voice Visual Studio",
};

export const paletteDraftInputSchema = z.object({
  contractVersion: z.literal(1),
  sourceId: colorSourceIdSchema,
  scope: paletteScopeSchema.default(DEFAULT_PALETTE_SCOPE),
  year: z.number().int().min(1990).max(2100),
  label: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  colors: z.array(catalogColorSchema).length(8),
});

export type PaletteDraftInput = z.infer<typeof paletteDraftInputSchema>;

export const paletteDraftResponseSchema = z.object({
  contractVersion: z.literal(1),
  templates: z.array(paletteDraftInputSchema).min(1),
});

export interface ManagedPaletteDraft extends PaletteDraftInput {
  draftId: string;
  status: PaletteLifecycleStatus;
  createdAt: string;
  reviewedAt?: string;
  publishedAt?: string;
  publishedPaletteId?: string;
}

export const CUSTOM_PALETTE_EXAMPLE = JSON.stringify(
  {
    contractVersion: 1,
    sourceId: "custom",
    scope: {
      companyId: "demo-company",
      projectId: "add-ai-voice-visual-studio",
      label: "AI Voice Visual Studio",
    },
    year: 2027,
    label: "Fields at Dusk · 暮色田野",
    description: "由拉取脚本生成后经人工审核的示例草稿。",
    colors: [
      { id: "soil", name: "暗壤", code: "CUSTOM-01", rgba: [0.16, 0.18, 0.13, 1] },
      { id: "moss", name: "苔原", code: "CUSTOM-02", rgba: [0.35, 0.48, 0.3, 1] },
      { id: "sprout", name: "新芽", code: "CUSTOM-03", rgba: [0.68, 0.8, 0.48, 1] },
      { id: "wheat", name: "麦穗", code: "CUSTOM-04", rgba: [0.91, 0.78, 0.49, 1] },
      { id: "sunset", name: "晚照", code: "CUSTOM-05", rgba: [0.94, 0.54, 0.37, 1] },
      { id: "haze", name: "暮霭", code: "CUSTOM-06", rgba: [0.62, 0.7, 0.71, 1] },
      { id: "sky", name: "远空", code: "CUSTOM-07", rgba: [0.46, 0.61, 0.76, 1] },
      { id: "night", name: "夜田", code: "CUSTOM-08", rgba: [0.12, 0.18, 0.23, 1] },
    ],
  },
  null,
  2,
);

function rgbaToHex(rgba: PaletteDraftInput["colors"][number]["rgba"]) {
  return `#${rgba
    .map((channel) =>
      Math.round(channel * 255)
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")
    .toUpperCase()}`;
}

export function createDraft(
  input: PaletteDraftInput,
  status: PaletteLifecycleStatus = "draft",
): ManagedPaletteDraft {
  return {
    ...input,
    draftId: `palette-draft-${crypto.randomUUID()}`,
    status,
    createdAt: new Date().toISOString(),
  };
}

export function draftToVoicePalette(draft: ManagedPaletteDraft): VoicePalette {
  const colors = draft.colors.map((color) => ({
    name: color.name,
    code: color.code,
    hex: rgbaToHex(color.rgba),
    rgb: color.rgba.slice(0, 3) as [number, number, number],
    alpha: color.rgba[3],
  }));
  const scopeSlug = `${draft.scope.companyId}-${draft.scope.projectId}`
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-");
  const paletteId = `${scopeSlug}-${draft.year}-${crypto.randomUUID()}`;

  return {
    id: paletteId,
    sourceId: "custom",
    scope: draft.scope,
    year: draft.year,
    label: draft.label,
    source:
      draft.description ??
      `Custom pipeline · reviewed ${new Date().toISOString().slice(0, 10)}`,
    colors,
    dark: colors.map((color) => [...color.rgb]),
    light: colors.map((color) => [...color.rgb]),
    darkAlpha: colors.map((color) => color.alpha),
    lightAlpha: colors.map((color) => color.alpha),
  };
}
