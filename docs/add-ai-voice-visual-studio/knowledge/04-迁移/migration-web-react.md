# Web 原型 React 迁移与构建边界

## Goal

Replace the prototype's imperative DOM entrypoints with React while preserving the existing product
behavior and WebGL rendering.

## Boundaries

- React owns page composition, interaction state, tuning controls, task draft, theme state, palette
  state, and export actions.
- MobX `ThemeStore` is the in-memory source of truth. `ThemeBridge` projects app and visualEntity snapshots to
  DOM and WebGL adapters. Theme state is not persisted in `localStorage`.
- AiVisualEntity outline and strand templates are parameter shortcuts. They resolve through pure functions into
  generic shader controls; the runtime has no Siri/brand style strategy branch.
- `config.js`, shader sources, GL pipeline, uniform mapping, audio meter, spring state machine, and
  renderer remain framework-independent.
- The exportable Web component remains a standalone custom element and does not require React.
- The standalone HTML build must continue to run without the development server.

## Acceptance

- `8092` runs the Vite React application.
- Idle, listening, thinking, and error states remain available.
- Long press, release, cancel, task draft, theme toggle, palette editing, parameter editing, reset,
  Web ZIP export, and Flutter ZIP export remain available.
- The glass visualEntity remains above the bottom navigation.
- `pnpm run check`, `pnpm run typecheck`, `pnpm run build`, and `pnpm test` pass.
- The generated Flutter package still analyzes, tests, and builds for Web.
