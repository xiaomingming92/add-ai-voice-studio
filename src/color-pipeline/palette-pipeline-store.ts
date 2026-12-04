import { makeAutoObservable } from "mobx";

import type { ColorSourceId, VoicePalette } from "@/app/types";
import type { ThemeStore } from "@/theme/theme-store";
import {
  CUSTOM_PALETTE_EXAMPLE,
  createDraft,
  draftToVoicePalette,
  paletteDraftInputSchema,
  paletteDraftResponseSchema,
  type ManagedPaletteDraft,
} from "@/color-pipeline/contracts";
import type { ColorSourcePullContext } from "@/color-sources/types";
import type { ColorSourceRegistry } from "@/color-sources/registry";
import { createDefaultColorSourceRegistry } from "@/color-sources/registerBuiltInColorSources";

export class PalettePipelineStore {
  selectedSourceId: ColorSourceId;
  managerOpen = false;
  drafts: ManagedPaletteDraft[] = [];
  selectedDraftId: string | null = null;
  importText = CUSTOM_PALETTE_EXAMPLE;
  importError: string | null = null;

  constructor(
    private readonly themeStore: ThemeStore,
    private readonly sourceRegistry: ColorSourceRegistry =
      createDefaultColorSourceRegistry(),
  ) {
    this.selectedSourceId = themeStore.palette.sourceId;
    const example = paletteDraftInputSchema.parse(
      JSON.parse(CUSTOM_PALETTE_EXAMPLE),
    );
    const draft = createDraft(example);
    this.drafts = [draft];
    this.selectedDraftId = draft.draftId;
    makeAutoObservable(this, {}, { autoBind: true });
  }

  get sources() {
    return this.sourceRegistry.list();
  }

  get selectedSource() {
    return (
      this.sources.find((source) => source.id === this.selectedSourceId) ??
      this.sources[0]
    );
  }

  get availablePalettes(): VoicePalette[] {
    return this.themeStore.availablePalettes.filter(
      (palette) => palette.sourceId === this.selectedSourceId,
    );
  }

  get selectedDraft(): ManagedPaletteDraft | null {
    return (
      this.drafts.find((draft) => draft.draftId === this.selectedDraftId) ??
      null
    );
  }

  get counts() {
    return {
      draft: this.drafts.filter((item) => item.status === "draft").length,
      reviewed: this.drafts.filter((item) => item.status === "reviewed")
        .length,
      published: this.drafts.filter((item) => item.status === "published")
        .length,
    };
  }

  selectSource(sourceId: ColorSourceId) {
    this.selectedSourceId = sourceId;
    const first = this.themeStore.availablePalettes.find(
      (palette) => palette.sourceId === sourceId,
    );
    if (first) {
      this.themeStore.setPalette(first.id);
    }
    if (sourceId === "custom") {
      this.managerOpen = true;
    }
  }

  openManager() {
    this.managerOpen = true;
  }

  closeManager() {
    this.managerOpen = false;
  }

  selectDraft(draftId: string) {
    this.selectedDraftId = draftId;
  }

  async pullSourceDrafts(
    sourceId: ColorSourceId,
    context: ColorSourcePullContext = {},
  ) {
    try {
      const payload = await this.sourceRegistry.pull(sourceId, context);
      const response = paletteDraftResponseSchema.parse(payload);
      const drafts = response.templates.map((template) => createDraft(template));
      this.drafts = [...drafts, ...this.drafts];
      this.selectedDraftId = drafts[0]?.draftId ?? this.selectedDraftId;
      this.importError = null;
      return drafts;
    } catch (error) {
      this.importError =
        error instanceof Error ? error.message : "无法拉取配色管道";
      return [];
    }
  }

  setImportText(value: string) {
    this.importText = value;
    this.importError = null;
  }

  async loadImportFile(file: File) {
    try {
      this.setImportText(await file.text());
    } catch (error) {
      this.importError =
        error instanceof Error ? error.message : "无法读取草稿文件";
    }
  }

  importDraft() {
    try {
      const input = paletteDraftInputSchema.parse(JSON.parse(this.importText));
      const draft = createDraft(input);
      this.drafts = [draft, ...this.drafts];
      this.selectedDraftId = draft.draftId;
      this.importError = null;
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "无法解析配色草稿";
      this.importError = message.slice(0, 600);
    }
  }

  markReviewed(draftId: string) {
    this.patchDraft(draftId, (draft) =>
      draft.status === "draft"
        ? {
            ...draft,
            status: "reviewed",
            reviewedAt: new Date().toISOString(),
          }
        : draft,
    );
  }

  returnToDraft(draftId: string) {
    this.patchDraft(draftId, (draft) =>
      draft.status === "reviewed"
        ? {
            ...draft,
            status: "draft",
            reviewedAt: undefined,
          }
        : draft,
    );
  }

  publish(draftId: string) {
    const draft = this.drafts.find((item) => item.draftId === draftId);
    if (draft?.status !== "reviewed") {
      return;
    }
    const palette = draftToVoicePalette(draft);
    this.themeStore.upsertPalette(palette);
    this.themeStore.setPalette(palette.id);
    this.patchDraft(draftId, (item) => ({
      ...item,
      status: "published",
      publishedAt: new Date().toISOString(),
      publishedPaletteId: palette.id,
    }));
  }

  private patchDraft(
    draftId: string,
    update: (draft: ManagedPaletteDraft) => ManagedPaletteDraft,
  ) {
    this.drafts = this.drafts.map((draft) =>
      draft.draftId === draftId ? update(draft) : draft,
    );
  }
}
