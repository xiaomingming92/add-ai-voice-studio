# Voice Orb Prototype Project Map

## Purpose

Standalone WebGL prototype for a farm-task voice entry. It owns the four-state interaction, visual
parameter system, review tuner, task-draft flow, and Web/Flutter component exporters.

## Commands

- `npm run serve`: serve the source prototype on `127.0.0.1:8092`.
- `npm run build`: rebuild `voice-orb-standalone.html` with all runtime and export resources.
- `npm run check`: verify required runtime, shader, asset, and Flutter export files are present.

## Modules

- `src/config.js`: parameters, layout defaults, and palette contract.
- `src/main.js`: gesture, state transitions, task draft, and demo feedback.
- `src/state.js`: idle/listening/thinking/error state machine.
- `src/renderer.js`: WebGL pass assembly and bottom-center orb layout.
- `src/tuner.js`: `?dev=1` parameter, palette, state, and export panel.
- `src/exporter.js`: self-contained Web ZIP and Flutter package ZIP.
- `src/shaders/`: attributed glass, spectral, dots, compose, and background passes.
- `flutter-export/`: native single-pass Flutter package template and example.
- `scripts/check-project.mjs`: dependency-free structural check.

## Boundaries

- Web rendering owns the multi-pass glass look; Flutter export is a close native adaptation, not
  pixel-identical to WebGL.
- The prototype may export ZIP files but must not depend on the host App repository.
- Preserve `NOTICE.md`, `LICENSE`, shader attribution, and non-commercial asset restrictions.
