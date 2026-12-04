import { useRef, useState } from "react";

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

interface DevPanelProps {
  groups: VoiceParamGroup[];
  params: VoiceParams;
  palette: VoicePalette;
  theme: VoiceTheme;
  mode: VoiceMode;
  onClose: () => void;
  onParamChange: (key: string, value: number) => void;
  onResetParams: () => void;
  onModeChange: (mode: VoiceMode) => void;
  onThemeChange: (theme: VoiceTheme) => void;
  onPaletteChange: (paletteId: string) => void;
  onPaletteColor: (index: number, hex: string) => void;
  onApplyParamPatch: (patch: Partial<VoiceParams>) => void;
  onExportWeb: () => MaybePromise<void>;
  onExportFlutter: () => MaybePromise<void>;
}

export function DevPanel({
  groups,
  params,
  palette,
  theme,
  mode,
  onClose,
  onParamChange,
  onResetParams,
  onModeChange,
  onThemeChange,
  onPaletteChange,
  onPaletteColor,
  onApplyParamPatch,
  onExportWeb,
  onExportFlutter,
}: DevPanelProps) {
  const [activeSlot, setActiveSlot] = useState(0);
  const [exportStatus, setExportStatus] = useState("导出会使用当前调参快照");
  const [exporting, setExporting] = useState<ActiveExport>(null);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const years = window.VOICE_PANTONE_YEARS;
  const yearPalettes = window.VOICE_COLOR_PALETTES.filter(
    (item) => item.year === palette.year,
  );
  const activeColor = palette.colors[activeSlot] ?? palette.colors[0];

  const selectSlot = (index: number) => {
    setActiveSlot(index);
    if (colorInputRef.current) {
      colorInputRef.current.value = palette.colors[index]?.hex ?? "#F0EFEB";
      colorInputRef.current.click();
    }
  };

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

        <div className="palette-picker">
          <div className="palette-selectors">
            <label>
              年份
              <select
                aria-label="Pantone 年度"
                value={palette.year}
                onChange={(event) => {
                  const year = Number(event.target.value);
                  const first = window.VOICE_COLOR_PALETTES.find(
                    (item) => item.year === year,
                  );
                  if (first) {
                    onPaletteChange(first.id);
                  }
                }}
              >
                {years.map((year) => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </label>
            <label>
              官方配色
              <select
                aria-label="Pantone 官方配色"
                value={palette.id}
                onChange={(event) => onPaletteChange(event.target.value)}
              >
                {yearPalettes.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="palette-source">{palette.source}</p>
          <div className="swatch-head">
            <b>官方推荐色</b>
            <span>点击写入当前色槽</span>
          </div>
          <div
            className="recommendations"
            aria-label="Pantone 2026 官方推荐色"
          >
            {window.VOICE_PANTONE_2026_RECOMMENDATIONS.map((color) => (
              <button
                key={color.hex}
                type="button"
                style={{ background: color.hex }}
                title={`${color.name}${color.code ? ` · ${color.code}` : ""} · ${color.hex}`}
                onClick={() => onPaletteColor(activeSlot, color.hex)}
              />
            ))}
          </div>
          <div className="swatch-head">
            <b>自由色域</b>
            <span>
              槽 {activeSlot + 1} · {activeColor?.name ?? "系统取色器"}
            </span>
          </div>
          <div className="editable-slots" aria-label="八个可编辑色槽">
            {palette.colors.slice(0, 8).map((color, index) => (
              <button
                key={`${index}-${color.hex}`}
                className={`color-slot${index === activeSlot ? " is-active" : ""}`}
                type="button"
                style={{ background: color.hex }}
                title={`色槽 ${index + 1}：${color.name} ${color.code ?? color.hex}`}
                onClick={() => selectSlot(index)}
              >
                <span>{index + 1}</span>
              </button>
            ))}
          </div>
          <input
            ref={colorInputRef}
            className="free-color"
            type="color"
            defaultValue={activeColor?.hex ?? "#F0EFEB"}
            aria-label="自由选择颜色"
            onChange={(event) => onPaletteColor(activeSlot, event.target.value)}
          />
        </div>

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
