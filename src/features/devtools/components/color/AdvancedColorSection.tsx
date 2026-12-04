import { useRef, useState } from "react";

import type { VoicePalette } from "../../../../app/types";

interface AdvancedColorSectionProps {
  palette: VoicePalette;
  hasOverrides: boolean;
  onPaletteColor: (index: number, hex: string) => void;
  onClearOverrides: () => void;
}

export function AdvancedColorSection({
  palette,
  hasOverrides,
  onPaletteColor,
  onClearOverrides,
}: AdvancedColorSectionProps) {
  const [activeSlot, setActiveSlot] = useState(0);
  const [open, setOpen] = useState(hasOverrides);
  const colorInputRef = useRef<HTMLInputElement>(null);
  const activeColor = palette.colors[activeSlot] ?? palette.colors[0];

  const selectSlot = (index: number) => {
    setActiveSlot(index);
    if (colorInputRef.current) {
      colorInputRef.current.value = palette.colors[index]?.hex ?? "#F0EFEB";
      colorInputRef.current.click();
    }
  };

  return (
    <section className="dev-section">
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
            value={activeColor?.hex ?? "#F0EFEB"}
            aria-label="自由选择颜色"
            onChange={(event) => onPaletteColor(activeSlot, event.target.value)}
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
    </section>
  );
}
