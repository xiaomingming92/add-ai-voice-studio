export const ORB_PLUGIN_ID = "orb" as const;
export const ORB_PLUGIN_VERSION = "1.0.0" as const;

export const ORB_LIFECYCLE_LABELS = Object.freeze({
  draft: "orb.lifecycle.draft",
  configured: "orb.lifecycle.configured",
  previewing: "orb.lifecycle.previewing",
  reviewed: "orb.lifecycle.reviewed",
  published: "orb.lifecycle.published",
  stale: "orb.lifecycle.stale",
});
