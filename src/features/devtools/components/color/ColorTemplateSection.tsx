import { useEffect, useRef, useState } from "react";
import { observer } from "mobx-react-lite";

import type { ColorSourceId, VoicePalette, VoiceTheme } from "@/app/types";
import type { ColorSourceDescriptor } from "@/color-pipeline/contracts";
import type { PaletteSchemeStore } from "@/color-pipeline/palette-scheme-store";
import { colorSourceIdSchema } from "@/color-pipeline/contracts";
import { WorkspaceSection } from "@/features/devtools/components/WorkspaceSection";
import { AdvancedColorSection } from "@/features/devtools/components/color/AdvancedColorSection";
import { colorSwatchStyle } from "@/features/devtools/components/color/color-swatch-style";

interface ColorTemplateSectionProps {
  palette: VoicePalette;
  palettes: VoicePalette[];
  sources: ColorSourceDescriptor[];
  sourceId: ColorSourceId;
  theme: VoiceTheme;
  schemeStore: PaletteSchemeStore;
  hasOverrides: boolean;
  onSourceChange: (sourceId: ColorSourceId) => void;
  onPaletteColor: (index: number, hex: string) => void;
  onClearOverrides: () => void;
  onOpenManager: () => void;
}

export const ColorTemplateSection = observer(function ColorTemplateSection({
  palette,
  palettes,
  sources,
  sourceId,
  theme,
  schemeStore,
  hasOverrides,
  onSourceChange,
  onPaletteColor,
  onClearOverrides,
  onOpenManager,
}: ColorTemplateSectionProps) {
  const [pickerOpen, setPickerOpen] = useState(false);
  const carouselRef = useRef<HTMLDivElement>(null);
  const source =
    sources.find((item) => item.id === sourceId) ?? sources[0];
  const activeSlot = schemeStore.activeSlot;
  const activeSlotPalette = schemeStore.activePalette;
  const years = [
    ...new Set([...palettes.map((item) => item.year), activeSlotPalette.year]),
  ].sort((left, right) => right - left);
  const paletteOptions = palettes.filter(
    (item) => item.year === activeSlotPalette.year,
  );
  const activeSlotYearPalettes = paletteOptions.some(
    (item) => item.id === activeSlotPalette.id,
  )
    ? paletteOptions
    : [activeSlotPalette, ...paletteOptions];

  useEffect(() => {
    const carousel = carouselRef.current;
    if (!carousel) {
      return;
    }
    const handleWheel = (event: WheelEvent) => {
      if (
        Math.abs(event.deltaY) > Math.abs(event.deltaX) &&
        carousel.scrollWidth > carousel.clientWidth
      ) {
        event.preventDefault();
        carousel.scrollLeft += event.deltaY;
      }
    };
    carousel.addEventListener("wheel", handleWheel, { passive: false });
    return () => carousel.removeEventListener("wheel", handleWheel);
  }, []);

  const choosePaletteForSlot = (paletteId: string) => {
    const selectedPalette = palettes.find((item) => item.id === paletteId);
    if (selectedPalette) {
      schemeStore.setSlotPalette(activeSlot, selectedPalette, theme);
    }
  };

  const selectSlot = (index: number, openPicker = false) => {
    schemeStore.selectSlot(index);
    setPickerOpen(openPicker);
  };
  const scrollCarousel = (direction: -1 | 1) => {
    carouselRef.current?.scrollBy({
      left: direction * 240,
      behavior: "smooth",
    });
  };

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
          <div className="palette-carousel-head">
            <div>
              <b>配色方案轮播</b>
              <span>
                {schemeStore.slotCount} 个槽位，点切换图标可加入不同模板
              </span>
            </div>
            <div className="palette-carousel-controls">
              <button
                className="palette-carousel-history"
                type="button"
                onClick={() => schemeStore.openLibrary()}
              >
                历史方案
              </button>
              <button
                className={
                  schemeStore.carouselEnabled
                    ? "palette-carousel-autoplay is-active"
                    : "palette-carousel-autoplay"
                }
                type="button"
                aria-pressed={schemeStore.carouselEnabled}
                disabled={schemeStore.filledSlotCount < 2}
                title="按顺序轮播已填充的方案槽位"
                onClick={() => schemeStore.toggleCarousel()}
              >
                Shader 轮播
              </button>
              <button
                type="button"
                aria-label="向前滚动方案槽位"
                onClick={() => scrollCarousel(-1)}
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="向后滚动方案槽位"
                onClick={() => scrollCarousel(1)}
              >
                ›
              </button>
            </div>
          </div>
          <div
            ref={carouselRef}
            className="palette-scheme-carousel"
            aria-label={`${schemeStore.slotCount}个配色方案槽位`}
          >
            {schemeStore.slots.map((slotPalette, index) => {
              return (
                <div
                  className={`palette-scheme-slot${
                    index === activeSlot ? " is-active" : ""
                  }`}
                  key={`palette-scheme-slot-${index}`}
                >
                  {index === activeSlot ? (
                    <span className="palette-scheme-current">当前</span>
                  ) : null}
                  {slotPalette ? (
                    <button
                      className="palette-scheme-preview"
                      type="button"
                      title={`应用 ${slotPalette.label}`}
                      onClick={() => selectSlot(index)}
                    >
                      <span className="palette-scheme-colors">
                        {slotPalette.colors.slice(0, 8).map((color, colorIndex) => (
                          <i
                            key={`${slotPalette.id}-${colorIndex}-${color.hex}`}
                            style={colorSwatchStyle(color.hex)}
                          />
                        ))}
                      </span>
                      <span className="palette-scheme-name">
                        {slotPalette.label}
                      </span>
                    </button>
                  ) : (
                    <button
                      className="palette-scheme-empty"
                      type="button"
                      title={`为槽位 ${index + 1} 选择配色方案`}
                      onClick={() => selectSlot(index, true)}
                    >
                      +
                    </button>
                  )}
                  {slotPalette ? (
                    <button
                      className="palette-scheme-picker"
                      type="button"
                      aria-label={`更换槽位 ${index + 1} 的配色方案`}
                      title={`切换槽位 ${index + 1} 的配色方案`}
                      onClick={() => selectSlot(index, true)}
                    >
                      <svg
                        viewBox="0 0 20 20"
                        aria-hidden="true"
                        focusable="false"
                      >
                        <path d="M4 7h11l-3.1-3.1M16 13H5l3.1 3.1" />
                      </svg>
                    </button>
                  ) : null}
                </div>
              );
            })}
          </div>
          {pickerOpen ? (
            <>
              <div className="palette-picker-heading">
                <b>当前已选槽位 {activeSlot + 1}</b>
                <div className="palette-selectors">
                  <label>
                    年份
                    <select
                      aria-label={`${source.label}年度`}
                      value={activeSlotPalette.year}
                      onChange={(event) => {
                        const year = Number(event.target.value);
                        const first = palettes.find(
                          (item) => item.year === year,
                        );
                        if (first) {
                          choosePaletteForSlot(first.id);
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
                      value={activeSlotPalette.id}
                      onChange={(event) => {
                        choosePaletteForSlot(event.target.value);
                        setPickerOpen(false);
                      }}
                    >
                      {activeSlotYearPalettes.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </div>
              <p className="palette-source">{activeSlotPalette.source}</p>
            </>
          ) : null}
          {schemeStore.loading ? (
            <p className="palette-source">正在加载持久化方案库…</p>
          ) : null}
          {schemeStore.error ? (
            <p className="pipeline-import-error">{schemeStore.error}</p>
          ) : null}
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
});
