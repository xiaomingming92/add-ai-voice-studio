import { useEffect, useMemo, useState } from "react";
import {
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";
import { observer } from "mobx-react-lite";

import type { VoiceTheme } from "@/app/types";
import type { PaletteSchemeStore } from "@/color-pipeline/palette-scheme-store";
import type {
  StudioPaletteHistoryItem,
  StudioPaletteImport,
} from "@/color-pipeline/studio-palette-scheme";
import { colorSwatchStyle } from "@/features/devtools/components/color/color-swatch-style";

interface PaletteSchemeLibraryProps {
  store: PaletteSchemeStore;
}

interface ImportPreviewProps {
  value: StudioPaletteImport;
}

type LibraryMode = "history" | "import";
type ThemeFilter = "all" | VoiceTheme;

function formatDate(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function schemeMatches(
  scheme: StudioPaletteHistoryItem,
  query: string,
  theme: ThemeFilter,
) {
  if (theme !== "all" && scheme.theme !== theme) {
    return false;
  }
  const normalized = query.trim().toLowerCase();
  if (!normalized) {
    return true;
  }
  return [
    scheme.name,
    scheme.description,
    scheme.sourcePaletteId,
    String(scheme.palette.year),
  ].some((value) => value.toLowerCase().includes(normalized));
}

function ImportPreview({ value }: ImportPreviewProps) {
  return (
    <>
      <header className="scheme-preview-head">
        <div>
          <span>IMPORT PREVIEW</span>
          <h3>{value.name}</h3>
          <p>{value.description || "未填写说明"}</p>
        </div>
        <i data-theme={value.theme}>
          {value.theme === "light" ? "白色主题" : "黑色主题"}
        </i>
      </header>
      <div className="scheme-preview-colors">
        {value.palette.colors.map((color, index) => (
          <div key={`${color.hex}-${index}`}>
            <span style={colorSwatchStyle(color.hex)} />
            <b>{index + 1}</b>
            <small>{color.hex}</small>
          </div>
        ))}
      </div>
      <dl className="scheme-preview-meta">
        <div>
          <dt>年份</dt>
          <dd>{value.palette.year}</dd>
        </div>
        <div>
          <dt>来源</dt>
          <dd>{value.palette.source}</dd>
        </div>
        <div>
          <dt>合同</dt>
          <dd>8 色 RGB + alpha · Zod 已校验</dd>
        </div>
      </dl>
    </>
  );
}

function downloadImportTemplate(value: StudioPaletteImport, kind: string) {
  const payload = {
    contractVersion: 1,
    kind,
    schemeKey: value.schemeKey,
    name: value.name,
    description: value.description,
    sourcePaletteId: value.sourcePaletteId,
    theme: value.theme,
    palette: value.palette,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json;charset=utf-8",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "add-ai-voice-visual-palette-template.json";
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const PaletteSchemeLibrary = observer(function PaletteSchemeLibrary({
  store,
}: PaletteSchemeLibraryProps) {
  const [mode, setMode] = useState<LibraryMode>("history");
  const [query, setQuery] = useState("");
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>("all");
  const [targetSlot, setTargetSlot] = useState(store.activeSlot);
  const [confirmReplace, setConfirmReplace] = useState(false);

  useEffect(() => {
    if (store.libraryOpen) {
      setTargetSlot(store.activeSlot);
      setConfirmReplace(false);
    }
  }, [store.activeSlot, store.libraryOpen]);

  useEffect(() => {
    setConfirmReplace(false);
  }, [store.selectedHistoryId, targetSlot, mode]);

  const filteredHistory = useMemo(
    () =>
      store.history.filter((scheme) =>
        schemeMatches(scheme, query, themeFilter),
      ),
    [query, store.history, themeFilter],
  );
  const selected = store.selectedHistory ?? filteredHistory[0] ?? null;
  const targetCurrent = store.schemes.find(
    (scheme) => scheme.slotIndex === targetSlot,
  );
  const previewPalette =
    mode === "import" ? store.importPreview?.palette : selected?.palette;
  const selectedIsAlreadyInTarget =
    selected !== null &&
    selected.id === targetCurrent?.id;
  const willReplace =
    targetCurrent !== undefined && !selectedIsAlreadyInTarget;
  const canApply =
    mode === "history" ? selected !== null : store.importPreview !== null;

  if (!store.libraryOpen) {
    return null;
  }

  const applySelection = async () => {
    if (!canApply) {
      return;
    }
    if (
      willReplace &&
      store.overwriteRequiresConfirmation &&
      !confirmReplace
    ) {
      setConfirmReplace(true);
      return;
    }
    if (mode === "history" && selected) {
      await store.applyHistoryToSlot(selected, targetSlot);
    } else {
      await store.applyImportToSlot(targetSlot);
    }
    setConfirmReplace(false);
  };

  return (
    <ModalOverlay
      className="pipeline-modal-overlay"
      isOpen
      isDismissable
      onOpenChange={(open) => {
        if (!open) {
          store.closeLibrary();
        }
      }}
    >
      <Modal className="scheme-library-modal">
        <Dialog className="scheme-library-dialog">
          <header className="scheme-library-head">
            <div>
              <span>PALETTE SCHEME LIBRARY</span>
              <Heading slot="title">配色历史方案</Heading>
            </div>
            <div className="scheme-library-modes">
              <button
                className={mode === "history" ? "is-active" : ""}
                type="button"
                onClick={() => setMode("history")}
              >
                本机历史
              </button>
              <button
                className={mode === "import" ? "is-active" : ""}
                type="button"
                onClick={() => setMode("import")}
              >
                导入文件
              </button>
            </div>
            <button
              className="pipeline-close"
              type="button"
              aria-label="关闭配色历史方案"
              onClick={() => store.closeLibrary()}
            >
              ×
            </button>
          </header>

          <div className="scheme-library-summary">
            <span>历史版本 {store.history.length}</span>
            <span>
              当前槽位 {store.filledSlotCount}/{store.slotCount}
            </span>
            <b>槽位覆盖后，旧版本自动归档</b>
          </div>

          <div className="scheme-library-grid">
            <aside className="scheme-history-pane">
              {mode === "history" ? (
                <>
                  <div className="scheme-history-filters">
                    <input
                      type="search"
                      value={query}
                      placeholder="搜索名称、说明或年份"
                      aria-label="搜索配色历史方案"
                      onChange={(event) => setQuery(event.target.value)}
                    />
                    <select
                      value={themeFilter}
                      aria-label="按主题筛选历史方案"
                      onChange={(event) =>
                        setThemeFilter(event.target.value as ThemeFilter)
                      }
                    >
                      <option value="all">全部主题</option>
                      <option value="light">白色主题</option>
                      <option value="dark">黑色主题</option>
                    </select>
                  </div>
                  <div className="scheme-history-list">
                    {filteredHistory.map((scheme) => (
                      <button
                        className={
                          scheme.id === selected?.id ? "is-active" : ""
                        }
                        key={scheme.id}
                        type="button"
                        onClick={() => store.selectHistory(scheme.id)}
                      >
                        <span className="scheme-history-swatches">
                          {scheme.palette.colors.map((color, index) => (
                            <i
                              key={`${scheme.id}-${index}`}
                              style={colorSwatchStyle(color.hex)}
                            />
                          ))}
                        </span>
                        <span className="scheme-history-copy">
                          <b>{scheme.name}</b>
                          <small>
                            {scheme.slotIndex === null
                              ? "已归档"
                              : `当前槽位 ${scheme.slotIndex + 1}`}
                            {" · "}
                            {formatDate(scheme.updatedAt)}
                          </small>
                        </span>
                      </button>
                    ))}
                    {filteredHistory.length === 0 ? (
                      <p className="scheme-history-empty">
                        没有符合筛选条件的方案
                      </p>
                    ) : null}
                  </div>
                </>
              ) : (
                <div className="scheme-import-pane">
                  <label className="scheme-file-drop">
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          void store.loadImportFile(file);
                        }
                      }}
                    />
                    <b>读取方案 JSON</b>
                    <span>
                      支持 Studio 方案、导出 JSON 或语音实体的 8 色方案
                    </span>
                  </label>
                  <label className="scheme-import-text">
                    或粘贴 JSON
                    <textarea
                      value={store.importText}
                      placeholder='{"contractVersion":1,"kind":"add-ai-voice-visual.palette-scheme",...}'
                      onChange={(event) =>
                        store.setImportText(event.target.value)
                      }
                    />
                  </label>
                  <div className="scheme-import-actions">
                    <button
                      className="is-secondary"
                      type="button"
                      onClick={() =>
                        downloadImportTemplate(
                          {
                            schemeKey: selected?.schemeKey,
                            name: store.activePalette.label,
                            description: store.activePalette.source,
                            sourcePaletteId:
                              selected?.sourcePaletteId ??
                              store.activePalette.id,
                            theme: selected?.theme ?? store.theme,
                            palette: store.activePalette,
                          },
                          store.importPolicy.allowedKinds[0] ??
                            "add-ai-voice-visual.palette-scheme",
                        )
                      }
                    >
                      下载 JSON 模板
                    </button>
                    <button
                      className="scheme-import-validate"
                      type="button"
                      onClick={() => store.previewImport()}
                    >
                      校验方案
                    </button>
                  </div>
                  {store.importError ? (
                    <p className="pipeline-import-error" role="alert">
                      {store.importError}
                    </p>
                  ) : null}
                </div>
              )}
            </aside>

            <main className="scheme-preview-pane">
              {mode === "history" && selected ? (
                <>
                  <header className="scheme-preview-head">
                    <div>
                      <span>HISTORY PREVIEW</span>
                      <h3>{selected.name}</h3>
                      <p>{selected.description || "未填写说明"}</p>
                    </div>
                    <i data-theme={selected.theme}>
                      {selected.theme === "light" ? "白色主题" : "黑色主题"}
                    </i>
                  </header>
                  <div className="scheme-preview-colors">
                    {selected.palette.colors.map((color, index) => (
                      <div key={`${selected.id}-${index}`}>
                        <span style={colorSwatchStyle(color.hex)} />
                        <b>{index + 1}</b>
                        <small>{color.hex}</small>
                      </div>
                    ))}
                  </div>
                  <dl className="scheme-preview-meta">
                    <div>
                      <dt>年份</dt>
                      <dd>{selected.palette.year}</dd>
                    </div>
                    <div>
                      <dt>来源</dt>
                      <dd>{selected.palette.source}</dd>
                    </div>
                    <div>
                      <dt>版本</dt>
                      <dd>{formatDate(selected.updatedAt)}</dd>
                    </div>
                  </dl>
                </>
              ) : mode === "import" && store.importPreview ? (
                <ImportPreview value={store.importPreview} />
              ) : (
                <div className="scheme-preview-empty">
                  {mode === "import"
                    ? "读取或粘贴方案 JSON 后校验"
                    : "从左侧选择一套历史方案"}
                </div>
              )}

              <section className="scheme-slot-target">
                <div className="scheme-slot-target-head">
                  <b>导入到槽位</b>
                  <span>
                    {willReplace
                      ? `将覆盖 ${targetCurrent.name}，旧版本保留在历史中`
                      : "当前槽位为空或应用同一版本"}
                  </span>
                </div>
                <div className="scheme-slot-grid">
                  {store.slots.map((palette, index) => (
                    <button
                      className={
                        targetSlot === index ? "is-active" : ""
                      }
                      key={`scheme-target-${index}`}
                      type="button"
                      onClick={() => setTargetSlot(index)}
                    >
                      <b>槽 {index + 1}</b>
                      <span>{palette?.label ?? "空槽位"}</span>
                    </button>
                  ))}
                </div>
              </section>

              <footer className="scheme-library-actions">
                <span role="status">
                  {store.libraryMessage ??
                    (previewPalette
                      ? `${previewPalette.colors.length} 色方案已就绪`
                      : "选择或导入方案")}
                </span>
                <button
                  className={confirmReplace ? "is-danger" : ""}
                  type="button"
                  disabled={!canApply || store.importing}
                  onClick={() => void applySelection()}
                >
                  {store.importing
                    ? "正在写入方案库…"
                    : confirmReplace
                      ? `确认覆盖槽位 ${targetSlot + 1}`
                      : `应用到槽位 ${targetSlot + 1}`}
                </button>
              </footer>
            </main>
          </div>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
});
