import { observer } from "mobx-react-lite";
import {
  Dialog,
  Heading,
  Modal,
  ModalOverlay,
} from "react-aria-components";

import type { PalettePipelineStore } from "@/color-pipeline/palette-pipeline-store";
import { colorSwatchStyle } from "@/features/devtools/components/color/color-swatch-style";

interface PalettePipelineManagerProps {
  store: PalettePipelineStore;
}

const STATUS_LABELS = {
  draft: "草稿",
  reviewed: "已审核",
  published: "已发布",
} as const;

export const PalettePipelineManager = observer(
  function PalettePipelineManager({
    store,
  }: PalettePipelineManagerProps) {
    if (!store.managerOpen) {
      return null;
    }

    const draft = store.selectedDraft;

    return (
      <ModalOverlay
        className="pipeline-modal-overlay"
        isOpen
        isDismissable
        onOpenChange={(open) => {
          if (!open) {
            store.closeManager();
          }
        }}
      >
        <Modal className="pipeline-modal">
          <Dialog className="pipeline-dialog">
            <header className="pipeline-dialog-head">
              <div>
                <span>COLOR PIPELINE</span>
                <Heading slot="title">自定义配色管理</Heading>
              </div>
              <button
                className="pipeline-close"
                type="button"
                aria-label="关闭自定义配色管理"
                onClick={() => store.closeManager()}
              >
                ×
              </button>
            </header>

            <div className="pipeline-summary">
              <span>草稿 {store.counts.draft}</span>
              <span>待发布 {store.counts.reviewed}</span>
              <span>已发布 {store.counts.published}</span>
              <b>8 色 RGBA · Contract v1 · Zod 校验</b>
            </div>

            <div className="pipeline-manager-grid">
              <aside className="pipeline-queue">
                <div className="pipeline-section-title">
                  <b>草稿队列</b>
                  <span>人工审核后发布</span>
                </div>
                <div className="pipeline-draft-list">
                  {store.drafts.map((item) => (
                    <button
                      key={item.draftId}
                      className={
                        item.draftId === store.selectedDraftId
                          ? "is-active"
                          : ""
                      }
                      type="button"
                      onClick={() => store.selectDraft(item.draftId)}
                    >
                      <span>
                        <b>{item.label}</b>
                        <small>
                          {item.scope.companyId}/{item.scope.projectId} ·{" "}
                          {item.sourceId.toUpperCase()} · {item.year}
                        </small>
                      </span>
                      <i data-status={item.status}>
                        {STATUS_LABELS[item.status]}
                      </i>
                    </button>
                  ))}
                </div>

                <div className="pipeline-import">
                  <div className="pipeline-section-title">
                    <b>导入拉取草稿</b>
                    <span>JSON → Zod → Draft</span>
                  </div>
                  <label className="pipeline-file-import">
                    读取草稿文件
                    <input
                      type="file"
                      accept="application/json,.json"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          void store.loadImportFile(file);
                        }
                      }}
                    />
                  </label>
                  <textarea
                    aria-label="配色草稿 JSON"
                    value={store.importText}
                    onChange={(event) =>
                      store.setImportText(event.target.value)
                    }
                  />
                  {store.importError ? (
                    <p className="pipeline-import-error">
                      {store.importError}
                    </p>
                  ) : null}
                  <button
                    className="pipeline-import-action"
                    type="button"
                    onClick={() => store.importDraft()}
                  >
                    校验并生成草稿
                  </button>
                </div>
              </aside>

              <main className="pipeline-inspector">
                {draft ? (
                  <>
                    <div className="pipeline-inspector-head">
                      <div>
                        <span>
                          {draft.scope.companyId}/{draft.scope.projectId} ·{" "}
                          {draft.sourceId.toUpperCase()} · {draft.year}
                        </span>
                        <h4>{draft.label}</h4>
                        <p>{draft.description ?? "未填写说明"}</p>
                      </div>
                      <i data-status={draft.status}>
                        {STATUS_LABELS[draft.status]}
                      </i>
                    </div>

                    <div
                      className="pipeline-color-grid"
                      aria-label="八色 RGBA 草稿预览"
                    >
                      {draft.colors.map((color, index) => (
                        <div key={color.id}>
                          <span
                            style={colorSwatchStyle(
                              `#${color.rgba
                                .map((channel) =>
                                  Math.round(channel * 255)
                                    .toString(16)
                                    .padStart(2, "0"),
                                )
                                .join("")
                                .toUpperCase()}`,
                            )}
                          />
                          <b>
                            {index + 1}. {color.name}
                          </b>
                          <small>
                            {color.code ?? color.id}
                            <br />
                            {color.rgba
                              .map((channel) => Math.round(channel * 255))
                              .join(" / ")}
                          </small>
                        </div>
                      ))}
                    </div>

                    <div className="pipeline-lifecycle">
                      <span className={draft.status === "draft" ? "is-done" : ""}>
                        1. 草稿
                      </span>
                      <span
                        className={
                          draft.status === "reviewed" ||
                          draft.status === "published"
                            ? "is-done"
                            : ""
                        }
                      >
                        2. 人工审核
                      </span>
                      <span
                        className={
                          draft.status === "published" ? "is-done" : ""
                        }
                      >
                        3. 发布
                      </span>
                    </div>

                    <div className="pipeline-actions">
                      {draft.status === "draft" ? (
                        <button
                          type="button"
                          onClick={() => store.markReviewed(draft.draftId)}
                        >
                          审核通过
                        </button>
                      ) : null}
                      {draft.status === "reviewed" ? (
                        <>
                          <button
                            className="is-secondary"
                            type="button"
                            onClick={() => store.returnToDraft(draft.draftId)}
                          >
                            退回修改
                          </button>
                          <button
                            type="button"
                            onClick={() => store.publish(draft.draftId)}
                          >
                            发布到模板库
                          </button>
                        </>
                      ) : null}
                      {draft.status === "published" ? (
                        <span className="pipeline-published-note">
                          已进入当前主题的模板库，可直接在配色模板中选择。
                        </span>
                      ) : null}
                    </div>
                  </>
                ) : (
                  <div className="pipeline-empty-inspector">
                    从左侧选择一个草稿
                  </div>
                )}
              </main>
            </div>
          </Dialog>
        </Modal>
      </ModalOverlay>
    );
  },
);
