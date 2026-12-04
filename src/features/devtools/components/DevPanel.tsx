import { useState } from "react";

import type {
  ActiveExport,
  ExportTarget,
  MaybePromise,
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
import { AdvancedColorSection } from "./color/AdvancedColorSection";
import { ColorTemplateSection } from "./color/ColorTemplateSection";

interface DevPanelProps {
  groups: VoiceParamGroup[];
  params: VoiceParams;
  palette: VoicePalette;
  hasColorOverrides: boolean;
  theme: VoiceTheme;
  mode: VoiceMode;
  onClose: () => void;
  onParamChange: (key: string, value: number) => void;
  onResetParams: () => void;
  onModeChange: (mode: VoiceMode) => void;
  onThemeChange: (theme: VoiceTheme) => void;
  onPaletteChange: (paletteId: string) => void;
  onPaletteColor: (index: number, hex: string) => void;
  onClearPaletteOverrides: () => void;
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
  onClose,
  onParamChange,
  onResetParams,
  onModeChange,
  onThemeChange,
  onPaletteChange,
  onPaletteColor,
  onClearPaletteOverrides,
  onApplyParamPatch,
  onExportWeb,
  onExportFlutter,
}: DevPanelProps) {
  const [exportStatus, setExportStatus] = useState("导出会使用当前调参快照");
  const [exporting, setExporting] = useState<ActiveExport>(null);
  const years = window.VOICE_PANTONE_YEARS;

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
    <aside id="voice-dev">
      <header>
        <span>语音入口 · 状态与参数</span>
        <button type="button" onClick={onClose}>
          隐藏
        </button>
      </header>
      <div className="body">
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

        <div className="style-presets">
          <div className="style-group">
            <span>外轮廓模板</span>
            <div>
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
          </div>
          <div className="style-group">
            <span>绞丝模板</span>
            <div>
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
          </div>
        </div>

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

        <div className="exports">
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
        <p className="export-status">{exportStatus}</p>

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

        {groups.map((group) => (
          <section key={group.title}>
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

        <footer>
          <button type="button" onClick={onResetParams}>
            恢复基线
          </button>
        </footer>
      </div>
    </aside>
  );
}
