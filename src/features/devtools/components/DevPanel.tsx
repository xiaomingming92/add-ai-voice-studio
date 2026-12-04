import { memo, useState } from "react";
import { DisclosureGroup, type Key } from "react-aria-components";

import type {
  ColorSourceId,
  ExportTarget,
  Nullable,
  ParameterResetScope,
  VoiceMode,
  VoicePalette,
  VoiceParamGroup,
  VoiceParams,
  VoiceTheme,
} from "@/app/types";
import type { ColorSourceDescriptor } from "@/color-pipeline/contracts";
import type { ExportSessionState } from "@/export/export-session";
import type { PalettePipelineStore } from "@/color-pipeline/palette-pipeline-store";
import type { PaletteSchemeStore } from "@/color-pipeline/palette-scheme-store";
import type {
  WorkspaceSectionNode,
  WorkspaceView,
} from "@/core/effect-workflow/workspace-view";
import type { SectionRendererRegistry } from "@/core/effect-workflow/workspace-renderers";
import type {
  ParameterDefinition,
  ParameterValueData,
} from "@/core/parameters/types";
import type {
  PolicyPresetDefinition,
  PresetCommandIntent,
} from "@/plugins/contracts";
import { buildParameterResetTargets } from "@/features/devtools/parameter-reset";
import { WorkspaceSection } from "@/features/devtools/components/WorkspaceSection";
import { ColorTemplateSection } from "@/features/devtools/components/color/ColorTemplateSection";
import { ExportSchemeDialog } from "@/features/devtools/components/ExportSchemeDialog";
import type { ParameterEditorRegistry } from "@/features/devtools/components/ParameterControl";
import {
  ActionsSection,
  ParameterGroupSection,
  PresetGroupSection,
  StateButtons,
  StatePreviewSection,
  ThemeSection,
} from "@/features/devtools/components/WorkspaceSectionRenderers";

interface DevPanelProps {
  workspaceView: WorkspaceView;
  groups: VoiceParamGroup[];
  params: VoiceParams;
  parameterDefinitions: readonly ParameterDefinition[];
  parameterEditors: ParameterEditorRegistry;
  labels: Readonly<Record<string, string>>;
  presets: readonly PolicyPresetDefinition[];
  stateTitleKeys: Readonly<Record<string, string>>;
  sectionRenderers: SectionRendererRegistry;
  palette: VoicePalette;
  palettes: VoicePalette[];
  paletteSourceId: ColorSourceId;
  paletteSources: ColorSourceDescriptor[];
  palettePipeline: PalettePipelineStore;
  paletteSchemeStore: PaletteSchemeStore;
  hasColorOverrides: boolean;
  theme: VoiceTheme;
  mode: VoiceMode;
  collapsed: boolean;
  maxStateButtons: number;
  onParamChange: (key: string, value: ParameterValueData) => void;
  onResetParams: (scope: ParameterResetScope) => void;
  onModeChange: (mode: VoiceMode) => void;
  onThemeChange: (theme: VoiceTheme) => void;
  onPaletteSourceChange: (sourceId: ColorSourceId) => void;
  onPaletteColor: (index: number, hex: string) => void;
  onClearPaletteOverrides: () => void;
  onToggleCollapsed: () => void;
  onApplyPreset: (intent: PresetCommandIntent) => void;
  onAcceptPreset: () => Promise<void>;
  acceptedRevision: number | null;
  exportSession: ExportSessionState;
  allowedExportTargets: readonly ExportTarget[];
  onExportScheme: (
    target: ExportTarget,
    name: string,
    description: string,
  ) => Promise<void>;
}

const DEFAULT_EXPANDED_KEYS = [
  "theme",
  "color-template",
  "outline",
  "strand",
  "state-preview",
  "visual-params",
] as const;

function sectionNodeIds(section: WorkspaceSectionNode): string[] {
  return [
    section.id,
    ...section.children.flatMap((child) => sectionNodeIds(child)),
  ];
}

function DevPanelComponent({
  workspaceView,
  groups,
  params,
  parameterDefinitions,
  parameterEditors,
  labels,
  presets,
  stateTitleKeys,
  sectionRenderers,
  palette,
  palettes,
  paletteSourceId,
  paletteSources,
  palettePipeline,
  paletteSchemeStore,
  hasColorOverrides,
  theme,
  mode,
  collapsed,
  maxStateButtons,
  onParamChange,
  onResetParams,
  onModeChange,
  onThemeChange,
  onPaletteSourceChange,
  onPaletteColor,
  onClearPaletteOverrides,
  onToggleCollapsed,
  onApplyPreset,
  onAcceptPreset,
  acceptedRevision,
  exportSession,
  allowedExportTargets,
  onExportScheme,
}: DevPanelProps) {
  const [expandedKeys, setExpandedKeys] = useState<Set<Key>>(
    () =>
      new Set<Key>(
        workspaceView.root.children.length > 0
          ? sectionNodeIds(workspaceView.root)
          : DEFAULT_EXPANDED_KEYS,
      ),
  );
  const [acceptAttention, setAcceptAttention] = useState(false);
  const [blockedTarget, setBlockedTarget] = useState<Nullable<ExportTarget>>(
    null,
  );
  const [exportDialogTarget, setExportDialogTarget] =
    useState<Nullable<ExportTarget>>(null);
  const resetTargets = buildParameterResetTargets(groups);
  const label = (key: string, fallback: string) => labels[key] ?? fallback;

  const renderWorkspaceSection = (
    section: WorkspaceSectionNode,
    lastSibling = false,
  ) => {
    const level = section.depth;
    const children = section.children;
    const childContent =
      children.length > 0 ? (
        <div className="workspace-child-sections">
          {children.map((child, index) =>
            renderWorkspaceSection(
              child,
              index === children.length - 1,
            ),
          )}
        </div>
      ) : null;
    const customRenderer = sectionRenderers.get(section.rendererKey);
    if (customRenderer) {
      return (
        <div
          key={section.id}
          className={level === 3 ? "workspace-child-section" : ""}
        >
          <WorkspaceSection
            id={section.id}
            title={label(section.titleKey, section.titleKey)}
            level={level}
            lastSibling={lastSibling}
            meta="插件 section renderer"
          >
            {customRenderer.render(workspaceView, section)}
            {section.stateIds.length > 0
              ? (
                  <StateButtons
                    section={section}
                    mode={mode}
                    stateTitleKeys={stateTitleKeys}
                    maxStateButtons={maxStateButtons}
                    label={label}
                    onModeChange={onModeChange}
                  />
                )
              : null}
            {childContent}
          </WorkspaceSection>
        </div>
      );
    }
    if (section.rendererKey === "section-group") {
      return (
        <div key={section.id}>
          <WorkspaceSection
            id={section.id}
            title={label(section.titleKey, section.titleKey)}
            level={level}
            lastSibling={lastSibling}
            className="workspace-section-group"
            meta={`${children.length} 个子章节`}
          >
            {childContent}
          </WorkspaceSection>
        </div>
      );
    }
    if (section.rendererKey === "color-template") {
      return (
        <ColorTemplateSection
          key={section.id}
          palette={palette}
          palettes={palettes}
          sources={paletteSources}
          sourceId={paletteSourceId}
          theme={theme}
          schemeStore={paletteSchemeStore}
          hasOverrides={hasColorOverrides}
          onSourceChange={onPaletteSourceChange}
          onPaletteColor={onPaletteColor}
          onClearOverrides={onClearPaletteOverrides}
          onOpenManager={() => palettePipeline.openManager()}
        />
      );
    }
    if (section.rendererKey === "state-preview") {
      return (
        <div key={section.id}>
          <StatePreviewSection
            section={section}
            level={level}
            lastSibling={lastSibling}
            mode={mode}
            stateTitleKeys={stateTitleKeys}
            maxStateButtons={maxStateButtons}
            label={label}
            onModeChange={onModeChange}
          >
            {childContent}
          </StatePreviewSection>
        </div>
      );
    }
    if (section.rendererKey === "parameter-group") {
      return (
        <div
          className={level === 3 ? "workspace-child-section" : ""}
          key={section.id}
        >
          <ParameterGroupSection
            section={section}
            level={level}
            lastSibling={lastSibling}
            groups={groups}
            params={params}
            definitions={parameterDefinitions}
            editors={parameterEditors}
            label={label}
            onParamChange={onParamChange}
          />
        </div>
      );
    }
    if (section.rendererKey === "preset-group") {
      return (
        <div
          className={level === 3 ? "workspace-child-section" : ""}
          key={section.id}
        >
          <PresetGroupSection
            section={section}
            level={level}
            lastSibling={lastSibling}
            label={label}
            presets={presets}
            params={params}
            onApplyPreset={onApplyPreset}
          />
        </div>
      );
    }
    if (section.rendererKey === "actions") {
      return (
        <div
          className={level === 3 ? "workspace-child-section" : ""}
          key={section.id}
        >
          <ActionsSection
            section={section}
            level={level}
            lastSibling={lastSibling}
            label={label}
            resetTargets={resetTargets}
            acceptedRevision={acceptedRevision}
            acceptAttention={acceptAttention}
            onAcceptPreset={onAcceptPreset}
            onResetParams={onResetParams}
          />
        </div>
      );
    }
    if (section.rendererKey === "theme") {
      return (
        <ThemeSection
          key={section.id}
          section={section}
          level={level}
          lastSibling={lastSibling}
          label={label}
          theme={theme}
          onThemeChange={onThemeChange}
        />
      );
    }
    if (section.stateIds.length > 0) {
      return (
        <div key={section.id}>
          <StatePreviewSection
            section={section}
            level={level}
            lastSibling={lastSibling}
            mode={mode}
            stateTitleKeys={stateTitleKeys}
            maxStateButtons={maxStateButtons}
            label={label}
            diagnostic={`未注册 section renderer：${section.rendererKey}`}
            onModeChange={onModeChange}
          >
            {childContent}
          </StatePreviewSection>
        </div>
      );
    }
    return (
      <WorkspaceSection
        key={section.id}
        id={section.id}
        title={label(section.titleKey, section.titleKey)}
        level={level}
        lastSibling={lastSibling}
        meta="未注册 renderer"
      >
        <p role="alert">未注册 section renderer：{section.rendererKey}</p>
      </WorkspaceSection>
    );
  };

  const exporting =
    exportSession.stage === "preflight" ||
    exportSession.stage === "building";
  const exportStatus =
    exportSession.stage === "building" ||
    exportSession.stage === "preflight"
      ? `正在准备 ${exportSession.request?.target ?? ""} 导出…`
      : exportSession.stage === "ready"
        ? `${exportSession.receipt?.filename ?? "ZIP"} 已生成`
        : exportSession.failure?.message ??
          (acceptedRevision === null
            ? "请先接受当前预设，再导出"
            : "选择 Web 或 Flutter 导出");

  const requestExport = (target: ExportTarget) => {
    if (acceptedRevision !== null) {
      setBlockedTarget(null);
      setExportDialogTarget(target);
      return;
    }
    setBlockedTarget(target);
    setAcceptAttention(true);
    setExpandedKeys((current) => {
      const next = new Set(current);
      next.add("appearance-motion-parameters");
      next.add("actions");
      return next;
    });
    window.setTimeout(() => {
      document
        .getElementById("accept-current-preset")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 90);
    window.setTimeout(() => {
      setAcceptAttention(false);
      setBlockedTarget(null);
    }, 1800);
  };

  return (
    <aside
      id="voice-dev"
      className={collapsed ? "is-collapsed" : ""}
    >
      <button
        className="voice-dev-toggle"
        type="button"
        aria-label={collapsed ? "展开调参工作区" : "收起调参工作区"}
        aria-expanded={!collapsed}
        onClick={onToggleCollapsed}
      >
        {collapsed ? "›" : "‹"}
      </button>
      <header>
        <span>语音助手可视化调试工作区</span>
        <div className="header-exports">
          <button
            className={blockedTarget === "web" ? "is-blocked" : undefined}
            type="button"
            disabled={
              exporting ||
              !allowedExportTargets.includes("web")
            }
            onClick={() => requestExport("web")}
          >
            导出 Web
          </button>
          <button
            className={blockedTarget === "flutter" ? "is-blocked" : undefined}
            type="button"
            disabled={
              exporting ||
              !allowedExportTargets.includes("flutter")
            }
            onClick={() => requestExport("flutter")}
          >
            导出 Flutter
          </button>
        </div>
      </header>
      <div className="voice-dev-scroll">
        <div className="body">
          <p className="export-status" aria-live="polite">
            {exportStatus}
          </p>

          <DisclosureGroup
            className="workspace-accordion"
            allowsMultipleExpanded
            expandedKeys={expandedKeys}
            onExpandedChange={setExpandedKeys}
          >
            {workspaceView.root.children.map((section, index) =>
              renderWorkspaceSection(
                section,
                index === workspaceView.root.children.length - 1,
              ),
            )}
          </DisclosureGroup>

        </div>
      </div>
      {exportDialogTarget ? (
        <ExportSchemeDialog
          target={exportDialogTarget}
          slotIndex={paletteSchemeStore.activeSlot}
          palette={palette}
          initialName={
            paletteSchemeStore.activeScheme?.name ?? palette.label
          }
          onClose={() => setExportDialogTarget(null)}
          onExport={onExportScheme}
        />
      ) : null}
    </aside>
  );
}

export const DevPanel = memo(DevPanelComponent);
