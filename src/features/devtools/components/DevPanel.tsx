import { useState } from "react";

import type {
  ActiveExport,
  ExportTarget,
  MaybePromise,
  ParameterResetScope,
  VoiceMode,
  VoicePalette,
  VoiceParamGroup,
  VoiceParams,
  VoiceTheme,
} from "../../../app/types";
import {
  isParamPresetActive,
  outlineParamPresets,
  strandParamPresets,
} from "../../voice/orb-param-presets";
import { buildParameterResetTargets } from "../parameter-reset";
import { AdvancedColorSection } from "./color/AdvancedColorSection";
import { ColorTemplateSection } from "./color/ColorTemplateSection";

interface DevPanelProps {
  groups: VoiceParamGroup[];
  params: VoiceParams;
  palette: VoicePalette;
  hasColorOverrides: boolean;
  theme: VoiceTheme;
  mode: VoiceMode;
  collapsed: boolean;
  onParamChange: (key: string, value: number) => void;
  onResetParams: (scope: ParameterResetScope) => void;
  onModeChange: (mode: VoiceMode) => void;
  onThemeChange: (theme: VoiceTheme) => void;
  onPaletteChange: (paletteId: string) => void;
  onPaletteColor: (index: number, hex: string) => void;
  onClearPaletteOverrides: () => void;
  onToggleCollapsed: () => void;
  onApplyParamPatch: (patch: Partial<VoiceParams>) => void;
  onExportWeb: () => MaybePromise<void>;
  onExportFlutter: () => MaybePromise<void>;
}

export function DevPanel({
  groups,
  params,
  palette,
  hasColorOverrides,
  theme,
  mode,
  collapsed,
  onParamChange,
  onResetParams,
  onModeChange,
  onThemeChange,
  onPaletteChange,
  onPaletteColor,
  onClearPaletteOverrides,
  onToggleCollapsed,
  onApplyParamPatch,
  onExportWeb,
  onExportFlutter,
}: DevPanelProps) {
  const [exportStatus, setExportStatus] = useState("导出会使用当前调参快照");
  const [exporting, setExporting] = useState<ActiveExport>(null);
  const years = window.VOICE_PANTONE_YEARS;
  const resetTargets = buildParameterResetTargets(groups);

  const exportBundle = async (target: ExportTarget) => {
    setExporting(target);
    setExportStatus(target === "web" ? "正在打包 Web…" : "正在打包 Flutter…");
    try {
      if (target === "web") {
        await onExportWeb();
        setExportStatus("Web 组件 ZIP 已生成");
      } else {
        await onExportFlutter();
        setExportStatus("Flutter 包 ZIP 已生成");
      }
    } catch (error) {
      setExportStatus(
        error instanceof Error ? error.message : "导出失败",
      );
    } finally {
      setExporting(null);
    }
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
            type="button"
            disabled={exporting !== null}
            onClick={() => void exportBundle("web")}
          >
            导出 Web
          </button>
          <button
            type="button"
            disabled={exporting !== null}
            onClick={() => void exportBundle("flutter")}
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

          <section className="dev-section">
            <div className="section-heading">
              <b>主题模板</b>
              <span>页面与玻璃球</span>
            </div>
            <div className="themes">
              <button
                className={theme === "dark" ? "is-active" : ""}
                type="button"
                onClick={() => onThemeChange("dark")}
              >
                黑色主题
              </button>
              <button
                className={theme === "light" ? "is-active" : ""}
                type="button"
                onClick={() => onThemeChange("light")}
              >
                白色主题
              </button>
            </div>
          </section>

          <section className="dev-section">
            <div className="section-heading">
              <b>外轮廓模板</b>
              <span>连续参数快捷值</span>
            </div>
            <div className="preset-options">
              {outlineParamPresets.map((preset) => (
                <button
                  key={preset.id}
                  className={
                    isParamPresetActive(params, preset) ? "is-active" : ""
                  }
                  type="button"
                  title={preset.description}
                  onClick={() => onApplyParamPatch(preset.patch)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          <section className="dev-section">
            <div className="section-heading">
              <b>绞丝模板</b>
              <span>结构参数快捷值</span>
            </div>
            <div className="preset-options">
              {strandParamPresets.map((preset) => (
                <button
                  key={preset.id}
                  className={
                    isParamPresetActive(params, preset) ? "is-active" : ""
                  }
                  type="button"
                  title={preset.description}
                  onClick={() => onApplyParamPatch(preset.patch)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </section>

          <ColorTemplateSection
            palette={palette}
            palettes={window.VOICE_COLOR_PALETTES}
            years={years}
            onPaletteChange={onPaletteChange}
          />

          <AdvancedColorSection
            palette={palette}
            hasOverrides={hasColorOverrides}
            onPaletteColor={onPaletteColor}
            onClearOverrides={onClearPaletteOverrides}
          />

          <section className="dev-section">
            <div className="section-heading">
              <b>状态预览</b>
              <span>四态切换</span>
            </div>
            <div className="states">
              {(
                [
                  ["idle", "待机"],
                  ["listening", "聆听"],
                  ["thinking", "理解"],
                  ["error", "失败"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  className={mode === value ? "is-active" : ""}
                  type="button"
                  onClick={() => onModeChange(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>

          <section className="dev-section parameter-section">
            <div className="section-heading">
              <b>视觉与交互参数</b>
              <span>模板之外的精细控制</span>
            </div>
            <section className="parameter-reset-section">
              <h4>参数重置</h4>
              <div className="parameter-reset-actions">
                {resetTargets.map((target) => (
                  <button
                    key={target.scope}
                    type="button"
                    title={`恢复${target.label.replace("重置", "")}默认值`}
                    onClick={() => onResetParams(target.scope)}
                  >
                    {target.label}
                  </button>
                ))}
              </div>
            </section>
            {groups.map((group) => (
              <section className="parameter-group" key={group.title}>
                <h4>{group.title}</h4>
              {group.items.map((item) => (
                <label className="row" key={item.key}>
                  <span className="lab">
                    <b>{item.label}</b>
                    <output>{params[item.key]}</output>
                  </span>
                  <input
                    type="range"
                    min={item.min}
                    max={item.max}
                    step={item.step}
                    value={params[item.key]}
                    onChange={(event) =>
                      onParamChange(item.key, Number(event.target.value))
                    }
                  />
                </label>
              ))}
              </section>
            ))}
          </section>

        </div>
      </div>
    </aside>
  );
}
