import { memo } from "react";

interface TaskDraftSheetProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  onConfirm: () => void;
}

function TaskDraftSheetComponent({
  open,
  onClose,
  onSave,
  onConfirm,
}: TaskDraftSheetProps) {
  return (
    <div
      className={`task-sheet-host${open ? " is-open" : ""}`}
      aria-hidden={!open}
    >
      <div className="sheet-scrim" onClick={onClose} />
      <section
        className="task-sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-sheet-title"
      >
        <div className="sheet-handle" aria-hidden="true" />
        <header className="sheet-header">
          <div>
            <span>语音任务草稿</span>
            <h2 id="task-sheet-title">确认巡检参数</h2>
          </div>
          <button type="button" aria-label="关闭任务确认" onClick={onClose}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="m6 6 12 12M18 6 6 18" />
            </svg>
          </button>
        </header>
        <blockquote>
          巡检一遍南侧大豆试验田，重点检查冠层长势，并增加一个采集点。
        </blockquote>
        <div className="draft-grid">
          <div>
            <span>田块</span>
            <strong>大豆试验田 B</strong>
          </div>
          <div>
            <span>执行方式</span>
            <strong>自动巡检</strong>
          </div>
          <div>
            <span>作物季次</span>
            <strong>大豆 · R2 花期</strong>
          </div>
          <div>
            <span>设备</span>
            <strong>巡田机器人 02</strong>
          </div>
        </div>
        <div className="parameter-line">
          <span>监测参数</span>
          <div>
            <b>气象</b>
            <b>冠层</b>
            <b>RGB</b>
            <b>6 项</b>
          </div>
        </div>
        <p className="sheet-note">
          识别结果只装订到任务草稿；路线与设备校验通过后才允许下发。
        </p>
        <div className="sheet-actions">
          <button className="secondary-action" type="button" onClick={onSave}>
            先存草稿
          </button>
          <button className="primary-action" type="button" onClick={onConfirm}>
            确认并下发
          </button>
        </div>
      </section>
    </div>
  );
}

export const TaskDraftSheet = memo(TaskDraftSheetComponent);
