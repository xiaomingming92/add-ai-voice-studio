# AI Voice Assistant Visual Design Studio

[中文](README.md) | [English](README.en.md)

Project name: `add-ai-voice-visual-studio`

A visual design studio for AI voice interactions, not just a shader demo.

It combines a product preview, a seven-state voice interaction model, themes and palette schemes, visual
parameter tuning, scheme history, and Web/Flutter export in one project. Contracts and runtime boundaries keep
these capabilities iterable instead of turning them into a collection of coupled demos.

The first effect plugin is `AI Visual Entity`: a glass orb, flowing spectral strands, recognition dots, and
host-backdrop refraction.

## What Makes This Project Different

The ADD paradigm is not only a documentation hierarchy or a development process here. It directly constrains
how code, data, rendering, and export are organized.

### 1. Contracts Before Implementation

Visual behavior, parameters, states, the palette library, and export all begin with explicit boundaries:

- which facts are authoritative;
- what users can do;
- how data is represented and transformed;
- who may change state;
- which rules are policy-driven;
- how deterministic algorithms are defined;
- how data moves through the complete workflow loop.

Start with [GUIDE.md](GUIDE.md) and
[`docs/add-ai-voice-visual-studio/knowledge/`](docs/add-ai-voice-visual-studio/knowledge/).

### 2. Studio Shader Functions Are the Single Visual Source of Truth

WebGL and Flutter do not implement two separate visual effects:

```text
Studio GLSL functions
  ├─ WebGL five-pass wrapper
  └─ Flutter single-pass FragmentProgram folding
```

Flutter may fold passes, replace coordinate APIs, and adapt texture entry points. It must not create a simplified
second implementation of wave, dots, glass, or palette math.

### 3. Accepted Artifact Is the Only Export Input

Tuning results cannot be packaged directly from a button click. The current preset must first be accepted and
materialized as an immutable accepted artifact:

```text
Parameters
  + Palette snapshot
  + Theme
  + Backdrop contract
  + Render contract version
        ↓
Accepted Artifact
        ↓
Preflight → Build → Verify → Download
```

No accepted artifact means no export. A target denied by policy, a failed build, or a failed archive check also
means no partial download.

### 4. Caijuehub Centralizes Policy

State limits, export targets, animation policy, and palette-library limits are not scattered across components.
The current [`voice-visual-rules.toml`](src/caijuehub/voice-visual-rules.toml) controls:

- the canonical seven states;
- parameter and animation policy;
- allowed Web/Flutter export targets;
- scheme-slot count and history limit;
- Shader palette-carousel interval and transition duration;
- import file, name, description, theme, and kind constraints.

`pnpm caijue:generate` generates policy constants, which are validated at runtime with Zod.

### 5. Plugin-based EffectWorkflow: A Public Example of ADD-style BusinessWorkflow

This is one of the project's most important architectural signals.

It is not a placeholder for "connecting BusinessWorkflow later," and it is not merely a replaceable-plugin
mechanism. The project turns the ADD paradigm's BusinessWorkflow ideas into a runnable, reviewable public example:

- what BusinessWorkflow means;
- how to use BusinessWorkflow;
- how EffectWorkflow is built on top of it.

```text
BusinessWorkflow Kernel
  Definition / Instance
  Command / Event / Revision / Artifact
  WorkspaceView / Readback / Stale / Projection
                │
                ▼
        EffectWorkflow adapter
  Effect lifecycle + runtime state graph
  typed parameters + accepted artifact
  PluginBundle + active adapter
  preview execution + workspace projection
                │
                ▼
        concrete effect plugins
  AiVisualEntity / future effect plugins
```

#### 5.1 What BusinessWorkflow Means

BusinessWorkflow is not a farm plan, a voice state, or a glass-orb animation. It owns a domain-neutral business
skeleton:

```text
Definition + Instance
Command + Event + Revision
Artifact + WorkspaceView + Readback + Stale + Projection
```

The kernel contains no voice, glass, farm, or palette-specific fields. Domains use the same mechanism to express:

- which objects have a lifecycle;
- which commands may change them;
- which changes become revisions;
- which results may become accepted artifacts;
- which view the UI should consume;
- which read models are stale;
- how high-frequency runtime observations stay separate from business facts.

BusinessWorkflow and the domain execution layer must remain separate:

| Layer | General responsibility | Representation in this project |
|---|---|---|
| BusinessWorkflowInstance | Maintain a long-running process, revisions, and artifacts | Effect workflow instance |
| Domain execution layer | Execute a domain action and produce a candidate result | EffectWorkflow plugin runtime graph |
| Candidate execution result | High-frequency or domain output not yet accepted by the business | RuntimeSnapshot, parameter draft, preview projection |
| Accepted business artifact | An artifact accepted as a revision through the acceptance boundary | Accepted effect artifact |
| Workspace read model | Project business facts into a stable, actionable view | WorkspaceView, sections, available actions, stale markers |

The domain execution layer is not BusinessWorkflow itself. EffectWorkflow executes effect states and produces
candidate results, but it cannot declare the result accepted:

```text
Preview runtime says: "this frame executed"
BusinessWorkflow + acceptance says: "this result is now a formal artifact"
```

The project therefore keeps these distinctions explicit:

- a successful preview does not mean parameters are accepted;
- a RuntimeSnapshot change does not mean the business revision advanced;
- an animation visible on screen does not mean workspace state was persisted.

The current project demonstrates a complete slice of the BusinessWorkflow idea: Definition, Instance, Command,
Event, Revision, Artifact, Readback, Stale, Projection, and the export loop. The implementation is intentionally
scoped to the effect domain and does not pretend that other business-domain capabilities are already present.
Neither the domain execution layer nor the GUI may bypass the workflow to advance business facts.

#### 5.2 How BusinessWorkflow Is Used

The project exposes a concrete executable path:

```text
User intent
  → typed BusinessCommand
  → revision / idempotency validation
  → BusinessWorkflowInstance
  → domain subgraph produces candidate result
  → application acceptance
  → Accepted Artifact + Revision
  → WorkspaceView / Preview Projection
  → Web / Flutter Export
```

Rules:

- user actions change the instance through command entry points, not directly through UI or shader globals;
- commands carry `expectedRevision` and an idempotency key;
- the domain subgraph only produces candidate results and cannot declare acceptance;
- only formal revisions and acceptance results can become accepted artifacts;
- the workspace consumes `WorkspaceView` and does not infer business state from the DOM, headings, or CSS;
- preview consumes `RenderFrame`, not the business lifecycle;
- `RuntimeSnapshot` is a high-frequency observation and cannot advance state;
- stale, readback, and projection explicitly report whether data is still valid;
- the accepted artifact is the sole input for preview restoration and export.

BusinessWorkflow is therefore not a diagram in this repository. It is the implemented route through command,
state, view, artifact, and export.

#### 5.3 How EffectWorkflow Is Used

EffectWorkflow is the domain execution layer for this project. Its domain object is the effect lifecycle:

```text
BusinessWorkflow
  + effect lifecycle
  + runtime state graph
  + typed parameters
  + accepted effect artifact
  + workspace projection
  + preview renderer
  + export capabilities
        ↓
PluginBundle
        ↓
AiVisualEntity / future effects
```

A plugin must provide a complete capability package:

- workflow state graph;
- parameter definitions and codecs;
- workspace sections and actions;
- preview runtime and RenderFrame projector;
- interaction port;
- policy publications and preset intents;
- export capability.

A new effect should ship as a complete `PluginBundle` instead of modifying `AppShell`, parameter forms, or exporter
internals. AI Visual Entity is the first complete plugin, not the only effect hardcoded into the application.

The architecture keeps four easily confused layers separate:

| Layer | Representative objects | Responsibility |
|---|---|---|
| Business facts | Instance, Command, Revision, Accepted Artifact | Which state changes become formal results |
| Workspace read model | WorkspaceView, section tree, stale | What the UI should show, never inferred from the DOM |
| High-frequency runtime observations | RuntimeSnapshot, RenderFrame, state channels | How the current frame executes, without advancing business state |
| Platform projections | ThemeBridge, CompatibilitySnapshot, exporter | How results enter WebGL, Flutter, and export files |

This is why the README calls it a **public demonstration of BusinessWorkflow**: the project serves AI voice visuals
first, but demonstrates how ADD organizes business facts, commands, domain execution, artifact acceptance,
workspace read models, and accepted-artifact export. Shader Pro drafts, revisions, acceptance, task drafts, and
future effects can reuse these boundaries instead of inventing another page-level state machine.

See:

- [EffectWorkflow platform architecture](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-effect-workflow-platform.md)
- [Export workflow](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-export-workflow.md)

### 6. Palette Schemes Have Current Slots and Immutable History

A scheme slot contains exactly one eight-color scheme. Eight slots represent eight independently rotatable schemes,
not one mixed 64-color array.

When a slot is overwritten:

```text
old version: slotIndex = NULL (archived)
        +
new version: slotIndex = N (current)
```

Historical schemes can be searched, previewed, restored, and imported from JSON. Persistence uses:

- Prisma Client;
- the better-sqlite3 adapter;
- versioned Atlas migrations;
- no `prisma db push`.

### 7. UI and UX Are Engineering Artifacts

The interface is not a screenshot added after implementation. The repository includes:

- full Studio UI architecture;
- UX guides;
- text wireframes;
- information architecture, user-flow, responsive, and Pro-workspace diagrams;
- accessibility, loading, error, and export-gate rules.

![Studio information architecture](docs/add-ai-voice-visual-studio/knowledge/03-指南/assets/studio-information-architecture.svg)

### 8. Pro Shader Is Designed for Upgradeability from Day One

The Pro Shader editor will not edit built-in canonical files directly:

```text
Builtin Shader Project
  + Pro Fork
  + whitelisted function overrides
  → WebGL / Flutter target compilation
  → visual acceptance
  → Accepted Shader Revision
  → Web / Flutter export
```

The editor will use open-source CodeMirror 6 (MIT), lazily loaded, with no CDN and no telemetry.

Pro Shader is currently in the design phase and is not implemented yet:

![Pro Shader workspace design](docs/add-ai-voice-visual-studio/knowledge/03-指南/assets/pro-shader-workspace-desktop.svg)

## Compared with a Typical Shader Playground

| Typical prototype | This project |
|---|---|
| React state controls the shader directly | EffectWorkflow + RuntimeSnapshot + RenderFrame |
| Parameters spread across components and config files | PluginBundle + typed parameter registry |
| Download the current screenshot or source directly | accepted artifact + preflight + ZIP verification |
| Separate Web and native effect implementations | One Studio GLSL source with two platform wrappers |
| Palette state disappears on refresh | Prisma scheme history + Atlas migrations |
| Policy values hardcoded in stores/components | Caijuehub-generated policy + Zod validation |
| UI and implementation evolve separately | Architecture, UX guides, and text wireframes constrain both |
| Users edit source directly | Fork + whitelisted function overrides + acceptance gate |

## Running the Project

The toolchain pins Node `26.14.0` through Volta and pnpm `12.26.0`.

```bash
pnpm install
pnpm db:generate
pnpm db:apply
pnpm run serve
```

Open:

- Full tuning workspace: <http://127.0.0.1:8092/?dev=1>
- Clean product preview: <http://127.0.0.1:8092/>
- Real microphone: <http://127.0.0.1:8092/?dev=1&audio=mic>

Demo audio is used by default, so reviews do not trigger a microphone permission prompt.

## Common Commands

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm render:check
pnpm check
pnpm build
```

Palette library and policy:

```bash
pnpm caijue:generate
pnpm db:generate
pnpm db:diff
pnpm db:apply
pnpm db:status
```

Flutter export example:

```bash
pnpm flutter:get
pnpm flutter:analyze
pnpm flutter:build
```

## Interaction Model

The public interaction model has seven states:

```text
idle
  → holding
  → listening
  → recognizing
  ├─ success → idle
  ├─ failed → idle
  └─ cancelled → idle
```

Voice results only bind to a task draft. Task confirmation and device dispatch belong to the host application's
business domain, not to visual rendering state.

## Tuning Capabilities

The workspace currently provides:

- theme templates;
- color pipelines, eight scheme slots, and historical schemes;
- outline and entry-layout parameters;
- glass refraction, highlights, shadows, and caustics;
- strand count, amplitude, thickness, phase, and audio response;
- seven-state preview;
- typed parameters and shortcut presets;
- preset acceptance, reset actions, and Web/Flutter export.

Scheme slots scroll horizontally and support:

- template selection;
- historical-scheme restore;
- JSON file or text import;
- JSON template download;
- explicit overwrite confirmation;
- Shader scheme autoplay.

## Export Outputs

### Web

The self-contained Web ZIP contains:

- the `<add-ai-voice-visual>` custom element;
- the WebGL runtime;
- the current accepted parameter and palette snapshot;
- a demo and export JSON.

### Flutter

The self-contained Flutter package contains:

- the `AddAiVoiceVisual` widget;
- a FragmentProgram generated by folding the Studio GLSL functions;
- seven states, themes, palette, and parameter policy;
- example, LICENSE, and NOTICE.

Flutter export does not depend on host-page DOM and does not include Studio scheme history or workspace state in
the runtime package.

## Core Directories

```text
src/core/                 General workflow, EffectWorkflow, parameters, and contracts
src/plugins/              AiVisualEntity plugin and catalog
src/app/                  AppShell, runtime hook, and device preview composition
src/features/             Tuning, palettes, history, export, and product-preview UI
src/color-pipeline/       Palette templates, scheme slots, and history contracts
src/caijuehub/            Generated policy and Zod validation
src/engine/               WebGL renderer, uniforms, shaders, and compatibility projection
src/export/               Accepted artifact → Web/Flutter ZIP
server/                   Vite development API and Prisma palette-library boundary
prisma/                   Prisma schema and Atlas migrations
flutter-export/           Flutter package template and example
docs/                     Architecture, contracts, guides, wireframes, and diagrams
```

## Documentation

- [Global documentation index](GUIDE.md)
- [Render source and platform targets](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-render-source-and-platform-targets.md)
- [EffectWorkflow platform architecture](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-effect-workflow-platform.md)
- [Export workflow](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-export-workflow.md)
- [Palette scheme library and history](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-palette-scheme-library.md)
- [Studio UI/UX architecture](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-studio-ui-experience.md)
- [Studio UI/UX guide](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-studio-ui-ux.md)
- [Studio text wireframes](docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-studio-ui-wireframes.md)
- [Pro Shader workspace architecture](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-pro-shader-workspace.md)
- [Pro Shader UI/UX](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-pro-shader-editor-ui.md)

## License and Data Boundaries

Studio source is licensed under **AGPL-3.0-only**. See `LICENSE`.

ADD governance infrastructure, `.add/`, `.codex/`, and generated ADD Prisma assets are not part of the open-source
distribution.

PANTONE color names, codes, and values come from publicly accessible pages and public query results. They are used
only for personal learning, education, interface research, and other non-commercial evaluation. They are not
relicensed by the source-code license. Background demo assets, third-party trademarks, and external data sources
follow their own notices; see `NOTICE.md`, `data/pantone/README.md`, and the related NOTICE files.
