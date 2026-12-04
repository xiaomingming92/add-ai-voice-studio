import { memo, type PointerEvent, type RefObject } from "react";

import type { Nullable, VoiceMode } from "@/app/types";

interface VoiceStageProps {
  canvasRef: RefObject<Nullable<HTMLCanvasElement>>;
  mode: VoiceMode;
  pressing: boolean;
  title: string;
  hint: string;
  liveStatus: string;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
}

function VoiceStageComponent({
  canvasRef,
  mode,
  pressing,
  title,
  hint,
  liveStatus,
  onPointerDown,
}: VoiceStageProps) {
  return (
    <>
      <div className="field-backdrop" aria-hidden="true" />
      <canvas
        id="voice-canvas"
        ref={canvasRef}
        className="voice-canvas"
        aria-label="AI 视觉实体动画"
      />
      <div className="scene-shade" aria-hidden="true" />
      <div
        className={`ai-visual-entity-state-overlay ai-visual-entity-state-overlay-${mode}`}
        data-voice-mode-overlay={mode}
        aria-hidden="true"
      >
        {mode === "holding" ? <span className="ai-visual-entity-hold-ring" /> : null}
        {mode === "success" ? <span className="ai-visual-entity-result-icon">✓</span> : null}
        {mode === "cancelled" ? (
          <span className="ai-visual-entity-result-icon">×</span>
        ) : null}
        {mode === "failed" ? <span className="ai-visual-entity-result-icon">!</span> : null}
      </div>
      <section className="voice-state" aria-live="polite">
        <span className="state-dot" aria-hidden="true" />
        <strong id="voice-state-title">{title}</strong>
        <p id="voice-state-hint">{hint}</p>
      </section>
      <button
        id="voice-trigger"
        className={`voice-trigger${pressing ? " is-pressing" : ""}`}
        type="button"
        data-mode={mode}
        aria-label={liveStatus}
        onPointerDown={onPointerDown}
        onContextMenu={(event) => event.preventDefault()}
      />
    </>
  );
}

export const VoiceStage = memo(VoiceStageComponent);
