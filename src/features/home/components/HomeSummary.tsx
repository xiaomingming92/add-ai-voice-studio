import { memo } from "react";

export const HomeSummary = memo(function HomeSummary() {
  return (
    <section className="field-context" aria-label="当前农场信息">
      <div className="context-row">
        <span className="context-chip active">全部田块</span>
        <span className="context-chip">03 号机器人在线</span>
      </div>
    </section>
  );
});
