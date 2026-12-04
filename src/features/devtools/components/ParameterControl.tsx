import { memo, useCallback, type ReactNode } from "react";

import type {
  ParameterDefinition,
  ParameterValueData,
} from "@/core/parameters/types";

export interface ParameterEditorProps {
  definition: ParameterDefinition;
  label: string;
  value: ParameterValueData;
  onChange: (value: ParameterValueData) => void;
}

export type ParameterEditor = (props: ParameterEditorProps) => ReactNode;

export class ParameterEditorRegistry {
  private readonly editors = new Map<string, ParameterEditor>();

  register(kind: string, editor: ParameterEditor): void {
    if (this.editors.has(kind)) {
      throw new Error(`Duplicate parameter editor: ${kind}`);
    }
    this.editors.set(kind, editor);
  }

  get(kind: string): ParameterEditor | null {
    return this.editors.get(kind) ?? null;
  }
}

interface ParameterControlProps {
  editors: ParameterEditorRegistry;
  definition: ParameterDefinition;
  label: string;
  value: ParameterValueData;
  onChange: (key: string, value: ParameterValueData) => void;
}

function ParameterControlComponent({
  editors,
  onChange,
  ...props
}: ParameterControlProps) {
  const handleChange = useCallback(
    (value: ParameterValueData) => onChange(props.definition.key, value),
    [onChange, props.definition.key],
  );
  const editor = editors.get(props.definition.kind);
  if (!editor) {
    return (
      <p role="alert">
        未注册参数编辑器：{props.definition.kind}
      </p>
    );
  }
  return (
    <div className="parameter-control" data-kind={props.definition.kind}>
      {editor({ ...props, onChange: handleChange })}
    </div>
  );
}

export const ParameterControl = memo(ParameterControlComponent);
