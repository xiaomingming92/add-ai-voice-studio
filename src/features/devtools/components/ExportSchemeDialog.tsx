import { useState } from "react";
import {
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";

import type {
  ExportTarget,
  Nullable,
  VoicePalette,
} from "@/app/types";
import { loadValidatedVoiceVisualPolicy } from "@/caijuehub";
import { colorSwatchStyle } from "@/features/devtools/components/color/color-swatch-style";

interface ExportSchemeDialogProps {
  target: ExportTarget;
  slotIndex: number;
  palette: VoicePalette;
  initialName: string;
  onClose: () => void;
  onExport: (
    target: ExportTarget,
    name: string,
    description: string,
  ) => Promise<void>;
}

const TARGET_LABELS: Record<ExportTarget, string> = {
  web: "Web · 五 Pass",
  flutter: "Flutter · 单 Pass",
};
const paletteImportPolicy =
  loadValidatedVoiceVisualPolicy().palette.import;

export function ExportSchemeDialog({
  target,
  slotIndex,
  palette,
  initialName,
  onClose,
  onExport,
}: ExportSchemeDialogProps) {
  const [name, setName] = useState(
    initialName.slice(0, paletteImportPolicy.maxNameLength),
  );
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<Nullable<string>>(null);
  const validName = name.trim().length > 0;

  const submit = async () => {
    if (!validName || submitting) {
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onExport(target, name.trim(), description.trim());
      onClose();
    } catch (reason) {
      setError(
        reason instanceof Error ? reason.message : "方案保存或导出失败",
      );
      setSubmitting(false);
    }
  };

  return (
    <ModalOverlay
      className="pipeline-modal-overlay"
      isOpen
      isDismissable={!submitting}
      onOpenChange={(open) => {
        if (!open && !submitting) {
          onClose();
        }
      }}
    >
      <Modal className="export-scheme-modal">
        <Dialog className="export-scheme-dialog">
          <header className="export-scheme-head">
            <div>
              <span>NAMED EXPORT</span>
              <Heading slot="title">命名并导出当前方案</Heading>
            </div>
            <button
              type="button"
              aria-label="关闭导出方案弹框"
              disabled={submitting}
              onClick={onClose}
            >
              ×
            </button>
          </header>

          <div className="export-scheme-meta">
            <span>方案槽位 {slotIndex + 1}</span>
            <span>8 个色卡</span>
            <b>{TARGET_LABELS[target]}</b>
          </div>

          <div
            className="export-scheme-colors"
            aria-label="当前方案八色预览"
          >
            {palette.colors.slice(0, 8).map((color, index) => (
              <div key={`${color.hex}-${index}`}>
                <i style={colorSwatchStyle(color.hex)} />
                <span>{color.hex}</span>
              </div>
            ))}
          </div>

          <form
            className="export-scheme-form"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <label>
              <span>方案名称</span>
              <input
                autoFocus
                required
                maxLength={paletteImportPolicy.maxNameLength}
                value={name}
                placeholder="例如：晨雾麦田 · 2026"
                onChange={(event) => setName(event.target.value)}
              />
            </label>
            <label>
              <span>方案说明</span>
              <textarea
                maxLength={paletteImportPolicy.maxDescriptionLength}
                rows={3}
                value={description}
                placeholder="说明使用场景、主题倾向或版本信息"
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>

            <div className="export-scheme-storage">
              <b>Prisma → better-sqlite</b>
              <span>
                保存后会覆盖方案槽位 {slotIndex + 1}，刷新 Studio
                仍可继续使用。
              </span>
            </div>

            {error ? (
              <p className="pipeline-import-error" role="alert">
                {error}
              </p>
            ) : null}

            <footer>
              <button
                className="is-secondary"
                type="button"
                disabled={submitting}
                onClick={onClose}
              >
                取消
              </button>
              <button type="submit" disabled={!validName || submitting}>
                {submitting ? "正在保存并导出…" : `保存并导出 ${target}`}
              </button>
            </footer>
          </form>
        </Dialog>
      </Modal>
    </ModalOverlay>
  );
}
