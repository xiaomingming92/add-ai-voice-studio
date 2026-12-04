import type { VoicePalette } from "../../../../app/types";

interface ColorTemplateSectionProps {
  palette: VoicePalette;
  palettes: VoicePalette[];
  years: number[];
  onPaletteChange: (paletteId: string) => void;
}

export function ColorTemplateSection({
  palette,
  palettes,
  years,
  onPaletteChange,
}: ColorTemplateSectionProps) {
  const yearPalettes = palettes.filter((item) => item.year === palette.year);

  return (
    <section className="dev-section">
      <div className="section-heading">
        <b>配色模板</b>
        <span>选择完整色板</span>
      </div>
      <div className="palette-selectors">
        <label>
          年份
          <select
            aria-label="Pantone 年度"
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
      <div className="template-preview" aria-label={`${palette.label} 色板预览`}>
        {palette.colors.slice(0, 8).map((color) => (
          <span
            key={`${color.code ?? color.name}-${color.hex}`}
            style={{ background: color.hex }}
            title={`${color.name}${color.code ? ` · ${color.code}` : ""}`}
          />
        ))}
      </div>
    </section>
  );
}
