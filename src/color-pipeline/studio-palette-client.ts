import { z } from "zod";

import {
  studioPaletteSchemeInputSchema,
  studioPaletteHistoryItemSchema,
  studioPaletteSchemeSchema,
  type StudioPaletteLibrary,
  type StudioPaletteScheme,
  type StudioPaletteSchemeInput,
} from "@/color-pipeline/studio-palette-scheme";

const listResponseSchema = z.object({
  schemes: z.array(studioPaletteSchemeSchema),
  history: z.array(studioPaletteHistoryItemSchema),
});

const itemResponseSchema = z.object({
  scheme: studioPaletteSchemeSchema,
});

async function request(path: string, init?: RequestInit) {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const payload: unknown = await response.json();
  if (!response.ok) {
    const message =
      payload &&
      typeof payload === "object" &&
      "error" in payload &&
      typeof payload.error === "string"
        ? payload.error
        : `方案库请求失败 (${response.status})`;
    throw new Error(message);
  }
  return payload;
}

export async function listStudioPaletteSchemes(): Promise<
  StudioPaletteLibrary
> {
  return listResponseSchema.parse(await request("/api/studio-palettes"));
}

export async function saveStudioPaletteScheme(
  input: StudioPaletteSchemeInput,
  id?: string,
): Promise<StudioPaletteScheme> {
  const parsed = studioPaletteSchemeInputSchema.parse(input);
  return itemResponseSchema.parse(
    await request(
      id
        ? `/api/studio-palettes/${encodeURIComponent(id)}`
        : "/api/studio-palettes",
      {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(parsed),
      },
    ),
  ).scheme;
}

export async function deleteStudioPaletteScheme(id: string): Promise<void> {
  await request(`/api/studio-palettes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}
