import type { ColorSourceId, VoicePalette } from "@/app/types";
import type { ColorSourceDescriptor } from "@/color-pipeline/contracts";
import { colorSourceIdSchema } from "@/color-pipeline/contracts";
import { WorkspaceSection } from "@/features/devtools/components/WorkspaceSection";
import { AdvancedColorSection } from "@/features/devtools/components/color/AdvancedColorSection";
import { colorSwatchStyle } from "@/features/devtools/components/color/color-swatch-style";

interface ColorTemplateSectionProps {
  palette: VoicePalette;
  palettes: VoicePalette[];
  sources: ColorSourceDescriptor[];
  sourceId: ColorSourceId;
  hasOverrides: boolean;
  onSourceChange: (sourceId: ColorSourceId) => void;
  onPaletteChange: (paletteId: string) => void;
  onPaletteColor: (index: number, hex: string) => void;
  onClearOverrides: () => void;
  onOpenManager: () => void;
}

export function ColorTemplateSection({
  palette,
  palettes,
  sources,
  sourceId,
  hasOverrides,
  onSourceChange,
  onPaletteChange,
  onPaletteColor,
  onClearOverrides,
  onOpenManager,
}: ColorTemplateSectionProps) {
  const source =
    sources.find((item) => item.id === sourceId) ?? sources[0];
  const yearPalettes = palettes.filter((item) => item.year === palette.year);
  const years = [...new Set(palettes.map((item) => item.year))].sort(
    (left, right) => right - left,
  );

  return (
    <WorkspaceSection
      id="color-template"
      title="配色模板"
      meta={`${source.shortLabel} · 选择完整色板`}
    >
      <label className="color-source-selector">
        配色管道
        <select
          aria-label="配色管道"
          value={sourceId}
          onChange={(event) => {
            const parsed = colorSourceIdSchema.safeParse(event.target.value);
            if (parsed.success) {
              onSourceChange(parsed.data);
            }
          }}
        >
          {sources.map((item) => (
            <option key={item.id} value={item.id}>
              {item.shortLabel} · {item.label}
            </option>
          ))}
        </select>
        <small>{source.description}</small>
      </label>

      {palettes.length > 0 ? (
        <>
          <div className="palette-selectors">
            <label>
              年份
              <select
                aria-label={`${source.label}年度`}
                value={palette.year}
                onChange={(event) => {
                  const year = Number(event.target.value);
                  const first = palettes.find((item) => item.year === year);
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
              模板
              <select
                aria-label={`${source.label}配色模板`}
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
          <div
            className="template-preview"
            aria-label={`${palette.label} 色板预览`}
          >
            {palette.colors.slice(0, 8).map((color) => (
              <span
                key={`${color.code ?? color.name}-${color.hex}`}
                style={colorSwatchStyle(color.hex)}
                title={`${color.name}${color.code ? ` · ${color.code}` : ""}`}
              />
            ))}
          </div>
          <AdvancedColorSection
            palette={palette}
            recommendations={
              sourceId === "pantone"
                ? window.VOICE_PANTONE_2026_RECOMMENDATIONS
                : palette.colors
            }
            hasOverrides={hasOverrides}
            onPaletteColor={onPaletteColor}
            onClearOverrides={onClearOverrides}
          />
        </>
      ) : (
        <div className="color-source-empty">
          <b>当前管道暂无已发布模板</b>
          <span>
            {source.mode === "managed"
              ? "先导入草稿，人工审核后再发布到模板库。"
              : "该供应源适配器尚未接入数据。"}
          </span>
          {source.mode === "managed" ? (
            <button type="button" onClick={onOpenManager}>
              打开自定义配色管理
            </button>
          ) : null}
        </div>
      )}
    </WorkspaceSection>
  );
}
