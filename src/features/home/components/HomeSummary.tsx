import type { CSSProperties } from "react";

export function HomeSummary() {
  return (
    <section className="field-context" aria-label="当前农场信息">
      <div className="context-row">
        <span className="context-chip active">全部田块</span>
        <span className="context-chip">03 号机器人在线</span>
      </div>
      <article className="task-preview">
        <div className="task-preview-head">
          <span className="task-kicker">当前任务</span>
          <span className="prototype-tag">原型标注</span>
        </div>
        <strong>大豆试验田 B · 自动巡检</strong>
        <div className="task-progress">
          <span style={{ "--progress": "58%" } as CSSProperties} />
          <b>58%</b>
          <button type="button">查看详情 ›</button>
        </div>
      </article>
    </section>
  );
}
