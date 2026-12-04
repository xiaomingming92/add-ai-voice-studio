import { useState } from "react";

import type { VoicePalette } from "@/app/types";
import { colorSwatchStyle } from "@/features/devtools/components/color/color-swatch-style";
import { RgbaColorEditor } from "@/features/devtools/components/color/RgbaColorEditor";

interface AdvancedColorSectionProps {
  palette: VoicePalette;
  recommendations: VoicePalette["colors"];
  hasOverrides: boolean;
  onPaletteColor: (index: number, hex: string) => void;
  onClearOverrides: () => void;
}

export function AdvancedColorSection({
  palette,
  recommendations,
  hasOverrides,
  onPaletteColor,
  onClearOverrides,
}: AdvancedColorSectionProps) {
  const [activeSlot, setActiveSlot] = useState(0);
  const [open, setOpen] = useState(true);
  const activeColor = palette.colors[activeSlot] ?? palette.colors[0];

  const selectSlot = (index: number) => {
    setActiveSlot(index);
  };

  return (
    <details
      className="advanced-color"
      open={open}
      onToggle={(event) => setOpen(event.currentTarget.open)}
    >
      <summary>
        <span>高级自定义</span>
        <b>{hasOverrides ? "已覆盖模板" : "未修改模板"}</b>
      </summary>
      <div className="advanced-color-body">
        <div className="swatch-head">
          <b>模板推荐色</b>
          <span>点击写入当前色槽</span>
        </div>
        <div
          className="recommendations"
          aria-label="当前配色管道推荐色"
        >
          {recommendations.map((color) => (
            <button
              key={`${color.code ?? color.name}-${color.hex}`}
              type="button"
              style={colorSwatchStyle(color.hex)}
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
              style={colorSwatchStyle(color.hex)}
              title={`色槽 ${index + 1}：${color.name} ${color.code ?? color.hex}`}
              onClick={() => selectSlot(index)}
            >
              <span>{index + 1}</span>
            </button>
          ))}
        </div>
        <RgbaColorEditor
          label={`色槽 ${activeSlot + 1}`}
          value={activeColor?.hex ?? "#F0EFEB"}
          onChange={(value) => onPaletteColor(activeSlot, value)}
        />
        <button
          className="clear-color-overrides"
          type="button"
          disabled={!hasOverrides}
          onClick={onClearOverrides}
        >
          清除自定义覆盖
        </button>
      </div>
    </details>
  );
}
