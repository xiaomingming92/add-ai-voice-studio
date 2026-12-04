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
- `src/engine/state.js`: idle/listening/thinking/error state machine.
- `src/engine/renderer.js`: WebGL pass assembly and bottom-center visualEntity layout.
- `src/features/devtools/components/DevPanel.tsx`: `?dev=1` parameter, palette, state, and export panel.
- `src/features/voice/ai-visual-entity-param-presets.ts`: pure parameter patch presets; presets are shortcuts,
  not style strategies.
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-ai-visual-entity-style-preset-api.md`: JSON v1 contract and integration design for importable presets.
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-template-integration.md`: color template, override, and resolved palette boundaries.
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
