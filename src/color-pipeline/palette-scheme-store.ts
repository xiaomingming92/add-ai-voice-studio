import { makeAutoObservable, runInAction } from "mobx";

import type { Nullable, VoicePalette, VoiceTheme } from "@/app/types";
import { loadValidatedVoiceVisualPolicy } from "@/caijuehub";
import {
  deleteStudioPaletteScheme,
  listStudioPaletteSchemes,
  saveStudioPaletteScheme,
} from "@/color-pipeline/studio-palette-client";
import {
  parseStudioPaletteImport,
  type StudioPaletteHistoryItem,
  type StudioPaletteImport,
  type StudioPaletteScheme,
} from "@/color-pipeline/studio-palette-scheme";
import type { ThemeStore } from "@/theme/theme-store";

const palettePolicy = loadValidatedVoiceVisualPolicy().palette;

export class PaletteSchemeStore {
  slots: Nullable<VoicePalette>[];
  schemes: StudioPaletteScheme[] = [];
  history: StudioPaletteHistoryItem[] = [];
  activeSlot = 0;
  carouselEnabled = false;
  readonly carouselIntervalMs = palettePolicy.autoplayIntervalMs;
  libraryOpen = false;
  selectedHistoryId: Nullable<string> = null;
  importText = "";
  importPreview: Nullable<StudioPaletteImport> = null;
  importError: Nullable<string> = null;
  importing = false;
  libraryMessage: Nullable<string> = null;
  loading = true;
  error: string | null = null;
  private carouselTimer: number | null = null;
  private readonly slotSaveRevisions = new Map<number, number>();

  constructor(private readonly themeStore: ThemeStore) {
    this.slots = Array.from(
      { length: palettePolicy.slotCount },
      (_, index): Nullable<VoicePalette> =>
        index === 0 ? themeStore.palette : null,
    );
    makeAutoObservable(this, {}, { autoBind: true });
    void this.load();
  }

  get activePalette() {
    return this.slots[this.activeSlot] ?? this.themeStore.palette;
  }

  get activeScheme() {
    return (
      this.schemes.find((scheme) => scheme.slotIndex === this.activeSlot) ??
      null
    );
  }

  get filledSlotCount() {
    return this.slots.filter((palette) => palette !== null).length;
  }

  get slotCount() {
    return palettePolicy.slotCount;
  }

  get overwriteRequiresConfirmation() {
    return palettePolicy.requireOverwriteConfirmation;
  }

  get importPolicy() {
    return palettePolicy.import;
  }

  get theme(): VoiceTheme {
    return this.themeStore.visualEntityMode;
  }

  get selectedHistory() {
    return (
      this.history.find((item) => item.id === this.selectedHistoryId) ??
      null
    );
  }

  async load() {
    try {
      const library = await listStudioPaletteSchemes();
      const invalidSlot = library.schemes.find(
        (scheme) => scheme.slotIndex >= palettePolicy.slotCount,
      );
      if (invalidSlot) {
        throw new Error("POLICY_SLOT_COUNT_SMALLER_THAN_SAVED_DATA");
      }
      runInAction(() => {
        this.schemes = library.schemes;
        this.history = library.history;
        this.slots = Array.from(
          { length: 8 },
          (): Nullable<VoicePalette> => null,
        );
        for (const scheme of library.schemes) {
          this.slots[scheme.slotIndex] = scheme.palette;
          this.themeStore.upsertPalette(scheme.palette);
        }
        const first = library.schemes[0];
        if (first) {
          this.activeSlot = first.slotIndex;
          this.themeStore.setPalette(first.palette.id);
        } else {
          this.slots[0] = this.themeStore.palette;
        }
        this.loading = false;
        this.error = null;
      });
    } catch (error) {
      runInAction(() => {
        this.loading = false;
        this.error =
          error instanceof Error ? error.message : "无法加载配色方案库";
      });
    }
  }

  selectSlot(index: number) {
    const safeIndex = Math.max(
      0,
      Math.min(palettePolicy.slotCount - 1, index),
    );
    this.activeSlot = safeIndex;
    const palette = this.slots[safeIndex];
    if (palette) {
      this.themeStore.upsertPalette(palette);
      this.themeStore.setPalette(palette.id);
    }
  }

  setSlotPalette(
    index: number,
    palette: VoicePalette,
    theme: VoiceTheme,
  ) {
    const safeIndex = Math.max(
      0,
      Math.min(palettePolicy.slotCount - 1, index),
    );
    this.activeSlot = safeIndex;
    this.slots = this.slots.map((item, slotIndex) =>
      slotIndex === safeIndex ? palette : item,
    );
    this.themeStore.upsertPalette(palette);
    this.themeStore.setPalette(palette.id);
    this.themeStore.setAiVisualEntityMode(theme);
    void this.persistSlotSelection(safeIndex, palette, theme);
  }

  async saveCurrent(name: string, description: string) {
    const activePalette = this.activePalette;
    const palette: VoicePalette = {
      ...this.themeStore.palette,
      label: name.trim(),
      source:
        description.trim() ||
        this.themeStore.palette.source ||
        "Studio saved palette scheme",
    };
    const scheme = await saveStudioPaletteScheme({
      slotIndex: this.activeSlot,
      schemeKey: this.activeScheme?.schemeKey,
      name: name.trim(),
      description: description.trim(),
      sourcePaletteId: activePalette.id,
      theme: this.themeStore.visualEntityMode,
      palette,
    });
    runInAction(() => {
      this.schemes = [
        ...this.schemes.filter((item) => item.id !== scheme.id),
        scheme,
      ].sort((left, right) => left.slotIndex - right.slotIndex);
      this.history = [
        scheme,
        ...this.history
          .filter((item) => item.id !== scheme.id)
          .map((item) =>
            item.slotIndex === scheme.slotIndex
              ? { ...item, slotIndex: null }
              : item,
          ),
      ];
      this.slots = this.slots.map((item, index) =>
        index === scheme.slotIndex ? scheme.palette : item,
      );
      this.themeStore.upsertPalette(scheme.palette);
      this.themeStore.setPalette(scheme.palette.id);
      this.error = null;
    });
    return scheme;
  }

  async deleteScheme(id: string) {
    await deleteStudioPaletteScheme(id);
    runInAction(() => {
      const scheme = this.schemes.find((item) => item.id === id);
      this.schemes = this.schemes.filter((item) => item.id !== id);
      this.history = this.history.filter((item) => item.id !== id);
      if (scheme) {
        this.slots = this.slots.map((item, index) =>
          index === scheme.slotIndex ? null : item,
        );
      }
    });
  }

  openLibrary() {
    this.libraryOpen = true;
    this.libraryMessage = null;
    this.selectedHistoryId =
      this.activeScheme?.id ?? this.history[0]?.id ?? null;
  }

  closeLibrary() {
    this.libraryOpen = false;
  }

  selectHistory(id: string) {
    this.selectedHistoryId = id;
    this.libraryMessage = null;
  }

  setImportText(text: string) {
    this.importText = text;
    this.importPreview = null;
    this.importError = null;
    this.libraryMessage = null;
  }

  async loadImportFile(file: File) {
    try {
      if (file.size > palettePolicy.import.maxFileBytes) {
        throw new Error(
          `方案文件超过 ${Math.floor(
            palettePolicy.import.maxFileBytes / 1_000,
          )} KB 限制`,
        );
      }
      this.setImportText(await file.text());
      this.previewImport();
    } catch (error) {
      this.importError =
        error instanceof Error ? error.message : "无法读取方案文件";
    }
  }

  previewImport() {
    try {
      this.importPreview = parseStudioPaletteImport(this.importText);
      this.importError = null;
      this.libraryMessage = null;
    } catch (error) {
      this.importPreview = null;
      this.importError =
        error instanceof Error ? error.message : "无法解析方案文件";
    }
  }

  async applyHistoryToSlot(
    scheme: StudioPaletteHistoryItem,
    targetSlot: number,
  ) {
    const current = this.schemes.find(
      (item) => item.slotIndex === targetSlot,
    );
    if (current?.id === scheme.id) {
      this.selectSlot(targetSlot);
      this.libraryMessage = `已切换到槽位 ${targetSlot + 1}`;
      return current;
    }
    return this.persistSchemeToSlot(
      {
        schemeKey: scheme.schemeKey,
        name: scheme.name,
        description: scheme.description,
        sourcePaletteId: scheme.sourcePaletteId,
        theme: scheme.theme,
        palette: {
          ...scheme.palette,
          label: scheme.name,
          source: scheme.description || scheme.palette.source,
        },
      },
      targetSlot,
    );
  }

  async applyImportToSlot(targetSlot: number) {
    if (!this.importPreview) {
      this.previewImport();
      if (!this.importPreview) {
        return null;
      }
    }
    return this.persistSchemeToSlot(this.importPreview, targetSlot);
  }

  toggleCarousel() {
    if (this.carouselEnabled) {
      this.stopCarousel();
      return;
    }
    if (this.filledSlotCount < palettePolicy.autoplayMinFilled) {
      return;
    }
    this.carouselEnabled = true;
    this.carouselTimer = window.setInterval(
      () => this.advanceCarousel(),
      this.carouselIntervalMs,
    );
  }

  stopCarousel() {
    this.carouselEnabled = false;
    if (this.carouselTimer !== null) {
      window.clearInterval(this.carouselTimer);
      this.carouselTimer = null;
    }
  }

  dispose() {
    this.stopCarousel();
  }

  private advanceCarousel() {
    for (
      let offset = 1;
      offset <= palettePolicy.slotCount;
      offset += 1
    ) {
      const next =
        (this.activeSlot + offset) % palettePolicy.slotCount;
      if (this.slots[next]) {
        this.selectSlot(next);
        return;
      }
    }
    this.stopCarousel();
  }

  private async persistSlotSelection(
    slotIndex: number,
    palette: VoicePalette,
    theme: VoiceTheme,
  ) {
    const revision = (this.slotSaveRevisions.get(slotIndex) ?? 0) + 1;
    this.slotSaveRevisions.set(slotIndex, revision);
    try {
      const scheme = await saveStudioPaletteScheme({
        slotIndex,
        name: palette.label,
        description: palette.source,
        sourcePaletteId: palette.id,
        theme,
        palette,
      });
      if (this.slotSaveRevisions.get(slotIndex) !== revision) {
        return;
      }
      runInAction(() => {
        this.schemes = [
          ...this.schemes.filter(
            (item) => item.slotIndex !== scheme.slotIndex,
          ),
          scheme,
        ].sort((left, right) => left.slotIndex - right.slotIndex);
        this.slots = this.slots.map((item, index) =>
          index === scheme.slotIndex ? scheme.palette : item,
        );
        this.history = [
          scheme,
          ...this.history
            .filter((item) => item.id !== scheme.id)
            .map((item) =>
              item.slotIndex === scheme.slotIndex
                ? { ...item, slotIndex: null }
                : item,
            ),
        ];
        this.themeStore.upsertPalette(scheme.palette);
        if (this.activeSlot === scheme.slotIndex) {
          this.themeStore.setPalette(scheme.palette.id);
        }
        this.error = null;
      });
    } catch (error) {
      runInAction(() => {
        this.error =
          error instanceof Error ? error.message : "无法保存方案槽位";
      });
    }
  }

  private async persistSchemeToSlot(
    input: StudioPaletteImport,
    targetSlot: number,
  ) {
    this.importing = true;
    try {
      const scheme = await saveStudioPaletteScheme({
        slotIndex: targetSlot,
        schemeKey: input.schemeKey,
        name: input.name,
        description: input.description,
        sourcePaletteId: input.sourcePaletteId,
        theme: input.theme,
        palette: input.palette,
      });
      runInAction(() => {
        this.schemes = [
          ...this.schemes.filter(
            (item) => item.slotIndex !== scheme.slotIndex,
          ),
          scheme,
        ].sort((left, right) => left.slotIndex - right.slotIndex);
        this.history = [
          scheme,
          ...this.history
            .filter((item) => item.id !== scheme.id)
            .map((item) =>
              item.slotIndex === scheme.slotIndex
                ? { ...item, slotIndex: null }
                : item,
            ),
        ];
        this.slots = this.slots.map((item, index) =>
          index === scheme.slotIndex ? scheme.palette : item,
        );
        this.activeSlot = scheme.slotIndex;
        this.themeStore.upsertPalette(scheme.palette);
        this.themeStore.setPalette(scheme.palette.id);
        this.themeStore.setLinkedMode(scheme.theme);
        this.selectedHistoryId = scheme.id;
        this.libraryMessage = `已应用到方案槽位 ${scheme.slotIndex + 1}`;
        this.importing = false;
        this.error = null;
      });
      return scheme;
    } catch (error) {
      runInAction(() => {
        this.importing = false;
        this.importError =
          error instanceof Error ? error.message : "方案导入失败";
      });
      return null;
    }
  }
}
