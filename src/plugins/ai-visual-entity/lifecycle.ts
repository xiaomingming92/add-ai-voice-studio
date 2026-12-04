export const AI_VISUAL_ENTITY_PLUGIN_ID = "ai-visual-entity" as const;
export const AI_VISUAL_ENTITY_PLUGIN_VERSION = "1.0.0" as const;

export const AI_VISUAL_ENTITY_LIFECYCLE_LABELS = Object.freeze({
  draft: "ai-visual-entity.lifecycle.draft",
  configured: "ai-visual-entity.lifecycle.configured",
  previewing: "ai-visual-entity.lifecycle.previewing",
  reviewed: "ai-visual-entity.lifecycle.reviewed",
  published: "ai-visual-entity.lifecycle.published",
  stale: "ai-visual-entity.lifecycle.stale",
});
