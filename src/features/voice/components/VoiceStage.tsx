import type { PointerEvent, RefObject } from "react";

import type { Nullable, VoiceMode } from "../../../app/types";

interface VoiceStageProps {
  canvasRef: RefObject<Nullable<HTMLCanvasElement>>;
  mode: VoiceMode;
  pressing: boolean;
  title: string;
  hint: string;
  liveStatus: string;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
}

export function VoiceStage({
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
        aria-label="玻璃任务语音入口动画"
      />
      <div className="scene-shade" aria-hidden="true" />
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
