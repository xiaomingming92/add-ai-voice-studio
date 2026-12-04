# AI Voice Visual Studio Project Map

Global entry points: `README.md`, `GUIDE.md`, `DEVELOPMENT.md`, `AGENT.md`, and this file.

## Purpose

`add-ai-voice-visual-studio` is a standalone visual prototype design workbench for AI voice
assistants. It owns the effect workflow, visual parameter system, review tuner, task-draft demo, and
Web/Flutter component exporters, while keeping the WebGL engine framework-independent.

## Commands

- `pnpm run serve`: run the Vite React development server on `127.0.0.1:8092`.
- `pnpm run typecheck`: run TypeScript without emitting.
- `pnpm run lint`: run ESLint with zero warnings and no inline type definitions.
- `pnpm test`: run pure TypeScript tests.
- `pnpm db:generate`: generate the Prisma Client used by the palette scheme API.
- `pnpm db:diff`: let Atlas diff the Prisma schema into `prisma/atlas-migrations`.
- `pnpm db:apply`: apply Atlas migrations to the local better-sqlite database.
- `pnpm db:status`: verify the local database is at the latest Atlas revision.
- `pnpm run build`: typecheck, build React, and regenerate `ai-voice-visual-studio.html`.
- `pnpm run check`: verify required runtime, shader, asset, and Flutter export files are present.

## Modules

- `src/engine/config.js`: parameters, layout defaults, and palette contract.
- `src/main.tsx`: React bootstrap, engine loading, and static resource injection.
- `src/app/App.tsx`: React page composition and interaction wiring.
- `src/app/useVoicePrototype.ts`: React interaction state, gesture timing, WebGL lifecycle, and
  parameter updates.
- `src/theme/theme-store.ts`: in-memory MobX source of truth for app and visualEntity themes.
- `src/theme/theme-bridge.ts`: reactions and DOM/WebGL theme adapters.
- `src/color-pipeline/studio-palette-scheme.ts`: current slot, immutable history, and import contracts.
- `src/color-pipeline/palette-scheme-store.ts`: 8-slot working set, history, autoplay, restore, and import.
- `src/features/devtools/components/color/PaletteSchemeLibrary.tsx`: history/import GUI and slot overwrite confirmation.
- `server/studio-palette-db.ts`: Prisma transaction boundary for archiving slots and creating revisions.
- `server/studio-palette-api.ts`: Vite API for current slots and immutable palette history.
- `prisma/schema.prisma`: palette revision schema; schema changes must flow through Atlas diff.
- `src/engine/state.js`: idle/listening/thinking/error state machine.
- `src/engine/renderer.js`: WebGL pass assembly and bottom-center visualEntity layout.
- `src/features/devtools/components/DevPanel.tsx`: `?dev=1` parameter, palette, state, and export panel.
- `src/features/voice/ai-visual-entity-param-presets.ts`: pure parameter patch presets; presets are shortcuts,
  not style strategies.
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-ai-visual-entity-style-preset-api.md`: JSON v1 contract and integration design for importable presets.
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-template-integration.md`: color template, override, and resolved palette boundaries.
- `docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-palette-scheme-library.md`: palette slot/history boundaries, Prisma/Atlas persistence, import contracts, and carousel behavior.
- `docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-studio-ui-experience.md`: full Studio UI layers, modes, overlays, and responsive ownership.
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-studio-ui-ux.md`: cross-product visual tuning, voice task, palette, export, and Pro UX flows.
- `docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-studio-ui-wireframes.md`: canonical text wireframes for UI review; SVGs are supplementary.
- `src/export/exporter.ts`: self-contained Web ZIP and Flutter package ZIP.
- `src/engine/shaders/`: independently implemented glass, spectral, dots, compose, and background passes.
- `flutter-export/`: native single-pass Flutter package template and example.
- `scripts/check-project.mjs`: dependency-free structural check.

## Boundaries

- Studio shader functions are the canonical visual source. Web and Flutter wrappers may adapt only
  platform entry points and render topology. Flutter single-pass folding must preserve the same
  functions and render inputs; a simplified effect implementation is not an accepted adaptation.
- React owns UI and interaction state; shader/GL modules must not import React.
- The prototype may export ZIP files but must not depend on the host App repository.
- Preserve `NOTICE.md`, `LICENSE`, third-party notices, and non-commercial data/asset restrictions.
- Palette scheme persistence uses Prisma Client over `@prisma/adapter-better-sqlite3`. Atlas diff
  owns schema migrations; `prisma db push` is forbidden. A slot overwrite archives the previous
  revision (`slotIndex = null`) and never mutates its eight color rows in place.
- Palette slot count, history limit, autoplay timing, transition duration, overwrite confirmation,
  and import limits come from the `[palette]` section in `src/caijuehub/voice-visual-rules.toml`.
  Do not reintroduce those constants in UI, Store, API, or ThemeBridge code.
