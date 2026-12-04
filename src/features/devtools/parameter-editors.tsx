import type { ParameterValueData } from "@/core/parameters/types";
import {
  ParameterEditorRegistry,
  type ParameterEditorProps,
} from "@/features/devtools/components/ParameterControl";

function isParameterValueData(value: unknown): value is ParameterValueData {
  if (
    typeof value === "number" ||
    typeof value === "boolean" ||
    typeof value === "string"
  ) {
    return true;
  }
  if (Array.isArray(value)) {
    return value.every((entry) => typeof entry === "number");
  }
  return Boolean(value) && typeof value === "object";
}

function numericBounds(definition: ParameterEditorProps["definition"]) {
  return {
    min: Number(definition.constraints?.min ?? 0),
    max: Number(definition.constraints?.max ?? 1),
    step: Number(definition.constraints?.step ?? 0.01),
  };
}

function NumberEditor({ definition, label, value, onChange }: ParameterEditorProps) {
  const numericValue = typeof value === "number" ? value : 0;
  const bounds = numericBounds(definition);
  return (
    <label className="row">
      <span className="lab">
        <b>{label}</b>
        <output>{numericValue}</output>
      </span>
      <input
        type="range"
        min={bounds.min}
        max={bounds.max}
        step={bounds.step}
        value={numericValue}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

function BooleanEditor({ label, value, onChange }: ParameterEditorProps) {
  return (
    <label className="row">
      <span className="lab">
        <b>{label}</b>
        <output>{value === true ? "开启" : "关闭"}</output>
      </span>
      <input
        type="checkbox"
        checked={value === true}
        onChange={(event) => onChange(event.target.checked)}
      />
    </label>
  );
}

function JsonEditor(props: ParameterEditorProps) {
  const { label, value, onChange } = props;
  return (
    <label className="row parameter-json-row">
      <span className="lab">
        <b>{label}</b>
      </span>
      <textarea
        value={JSON.stringify(value)}
        onChange={(event) => {
          try {
            const parsed: unknown = JSON.parse(event.target.value);
            if (isParameterValueData(parsed)) {
              onChange(parsed);
            }
          } catch {
            // Keep invalid draft text local until it becomes valid JSON.
          }
        }}
      />
    </label>
  );
}

function TextEditor(props: ParameterEditorProps) {
  const { definition, label, value, onChange } = props;
  if (definition.kind === "color") {
    const colorValue =
      typeof value === "string" ? value : JSON.stringify(value);
    return (
      <label className="row">
        <span className="lab">
          <b>{label}</b>
          <output>{colorValue}</output>
        </span>
        <input
          type="color"
          value={typeof value === "string" ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }
  return <JsonEditor {...props} />;
}

export function createParameterEditorRegistry(): ParameterEditorRegistry {
  const registry = new ParameterEditorRegistry();
  registry.register("number", NumberEditor);
  registry.register("boolean", BooleanEditor);
  registry.register("enum", TextEditor);
  registry.register("color", TextEditor);
  registry.register("vector", TextEditor);
  registry.register("curve", TextEditor);
  registry.register("matrix", TextEditor);
  registry.register("gradient", TextEditor);
  return registry;
}
