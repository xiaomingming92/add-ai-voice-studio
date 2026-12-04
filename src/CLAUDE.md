# AI Voice Visual Studio Source Map

This repository is the AI Voice Visual Studio source tree. The glass rendering implementation,
product controls, parameter palette, effect workflow, layout, export templates, and task flow are
independently implemented and owned by this project.

- `engine/config.js`: the app-owned parameter groups, defaults, and renderer mapping contract.
- `engine/state.js`: exactly four voice modes: `idle`, `listening`, `thinking`, `error`.
- `main.tsx`: Vite/React bootstrap and shader/background resource injection.
- `App.tsx` + `app/useEffectWorkflowApp.ts`: long-press gesture, microphone lifecycle, task draft,
  confirmation UI, themes, palettes, and export actions.
- `features/devtools/components/DevPanel.tsx`: optional `?dev=1` review panel.
- `features/home`, `features/navigation`, `features/voice`, `features/task-draft`: React page
  surfaces grouped by product function.
- `export/exporter.ts`: browser-side Web and Flutter ZIP generation.
- `engine/renderer.js`: bottom-center visualEntity layout and WebGL pass orchestration.
- `engine/uniforms.js`: maps App parameters into shader uniforms.
- `engine/pipeline.js`, `engine/audio.js`, `engine/shaders.js`: low-level rendering and microphone
  adapters.
- `engine/shaders/`: independently implemented glass, compose, wave, dots, and background passes.
- `styles/app.css`: native-mobile App shell, bottom navigation, gesture target, and task sheet.

When changing a file, keep its protocol header aligned with this source map.
