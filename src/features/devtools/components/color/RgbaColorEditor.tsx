import {
  ColorArea,
  ColorField,
  ColorPicker,
  ColorSlider,
  ColorThumb,
  Input,
  Label,
  SliderOutput,
  SliderTrack,
  type Color,
} from "react-aria-components";

interface RgbaColorEditorProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

const CHANNELS = [
  ["red", "R"],
  ["green", "G"],
  ["blue", "B"],
  ["alpha", "A"],
] as const;

export function RgbaColorEditor({
  label,
  value,
  onChange,
}: RgbaColorEditorProps) {
  const handleChange = (color: Color) => {
    onChange(color.toString("hexa"));
  };

  return (
    <ColorPicker value={value} onChange={handleChange}>
      <div className="rgba-editor-head">
        <b>{label}</b>
        <code>{value.toUpperCase()}</code>
      </div>
      <ColorArea
        aria-label={`${label}饱和度与亮度`}
        className="rgba-color-area"
        colorSpace="hsb"
        xChannel="saturation"
        yChannel="brightness"
        style={({ defaultStyle }) => defaultStyle}
      >
        <ColorThumb
          className="rgba-color-thumb"
          style={({ defaultStyle }) => ({
            ...defaultStyle,
            boxShadow: "0 0 0 1px #09110d, 0 0 0 3px rgb(255 255 255 / 80%)",
          })}
        />
      </ColorArea>
      <ColorSlider
        aria-label={`${label}色相`}
        className="rgba-slider"
        colorSpace="hsb"
        channel="hue"
      >
        <div className="rgba-slider-meta">
          <Label>色相</Label>
          <SliderOutput />
        </div>
        <SliderTrack
          className="rgba-slider-track"
          style={({ defaultStyle }) => defaultStyle}
        >
          <ColorThumb className="rgba-slider-thumb" />
        </SliderTrack>
      </ColorSlider>
      <ColorSlider
        aria-label={`${label}透明度`}
        className="rgba-slider"
        colorSpace="rgb"
        channel="alpha"
      >
        <div className="rgba-slider-meta">
          <Label>Alpha</Label>
          <SliderOutput />
        </div>
        <SliderTrack
          className="rgba-slider-track"
          style={({ defaultStyle }) => ({
            ...defaultStyle,
            background: `${defaultStyle.background}, repeating-conic-gradient(#c8cec9 0% 25%, #f6f8f5 0% 50%) 50% / 12px 12px`,
          })}
        >
          <ColorThumb className="rgba-slider-thumb" />
        </SliderTrack>
      </ColorSlider>
      <div className="rgba-fields">
        {CHANNELS.map(([channel, shortLabel]) => (
          <ColorField
            key={channel}
            aria-label={`${label}${shortLabel}`}
            channel={channel}
            className="rgba-field"
            colorSpace="rgb"
          >
            <Label>{shortLabel}</Label>
            <Input />
          </ColorField>
        ))}
      </div>
    </ColorPicker>
  );
}
