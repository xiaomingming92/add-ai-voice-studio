# Voice Orb Prototype Source Map

This repository is a standalone prototype. It reuses the attributed glass rendering study recorded
in `../NOTICE.md`, while the product controls, parameter palette, state machine, layout, export
templates, and task flow are owned by this project.

- `config.js`: the App-owned parameter groups and defaults. This replaces the source study's
  Siri-oriented parameter table.
- `state.js`: exactly four voice modes: `idle`, `listening`, `thinking`, `error`.
- `main.js`: long-press gesture, microphone start/stop, task-draft simulation, and confirmation UI.
- `tuner.js`: optional `?dev=1` review panel for the App parameter palette and state previews.
- `renderer.js`: bottom-center orb layout and WebGL pass orchestration.
- `uniforms.js`: maps App parameters into shader uniforms.
- `pipeline.js`, `audio.js`, `shaders.js`: low-level rendering and microphone adapters.
- `shaders/`: attributed glass, compose, wave, dots, and background passes.
- `styles.css`: native-mobile App shell, bottom navigation, gesture target, and task sheet.

When changing a file, keep its protocol header aligned with this source map.
