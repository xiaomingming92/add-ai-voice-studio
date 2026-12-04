# 全局指南

本文件是项目唯一的全局文档入口。详细说明放在
`docs/add-ai-voice-visual-studio/knowledge/` 下的连续编号目录中。

## 架构与工作流

- [architecture-source.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-source.md)：源码分层、别名、模块边界和架构门禁。
- [architecture-effect-workflow-platform.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-effect-workflow-platform.md)：
  业务工作流到效果工作流的适配、
  状态机、参数模型和扩展契约。
- [architecture-export-workflow.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-export-workflow.md)：
  导出业务、交互、数据、控制、策略和关键算法六件套。
- [architecture-render-source-and-platform-targets.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-render-source-and-platform-targets.md)：
  Studio GLSL 函数真源、Web/Flutter 平台包装和视觉验收边界。
- [architecture-palette-scheme-library.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-palette-scheme-library.md)：
  8 个方案槽、历史版本、JSON 导入、Prisma/Atlas 持久化和 Shader 方案轮播。
- [architecture-studio-ui-experience.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-studio-ui-experience.md)：
  Studio 全量 UI 分层、工作区模式、覆盖层、响应式和可访问性边界。
- [architecture-pro-shader-workspace.md](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-pro-shader-workspace.md)：
  Pro Shader Fork、Override、编译、验收和导出门禁。

## 模板与主题

- [contract-render-implementation.md](docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-render-implementation.md)：WebGL 与 Flutter
  渲染的 clean-room 来源边界、Pass 契约、状态语义、性能和验收标准。
- [guide-ai-visual-entity-style-preset-api.md](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-ai-visual-entity-style-preset-api.md)：外轮廓、绞丝和效果参数
  模板的 JSON、
  校验、导入与接入契约。
- [guide-color-template-integration.md](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-template-integration.md)：配色模板、
  覆盖色、主题
  Store、ThemeBridge、WebGL 和导出的接入路径。
- [guide-studio-ui-ux.md](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-studio-ui-ux.md)：Studio 全量 UX 流程、组件规范和响应式。
- [guide-pro-shader-editor-ui.md](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-pro-shader-editor-ui.md)：Pro Shader 编辑器交付态设计。

## 色彩供应管线

- [guide-color-source-pipeline.md](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-source-pipeline.md)：新增供应源、Adapter
  注册、自定义拉取工具、本地文件与在线更新、人工审核和发布步骤。
- [contract-color-pipeline.md](docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-color-pipeline.md)：草稿、审核、发布和运行时色板
  的
  Zod 输入输出及生命周期契约。

## Web 与迁移

- [migration-web-react.md](docs/add-ai-voice-visual-studio/knowledge/04-迁移/migration-web-react.md)：Web 平台目录、React 迁移和构建边界。
- [reference-ports.md](docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-ports.md)：本项目的端口契约登记。
- [reference-studio-ui-wireframes.md](docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-studio-ui-wireframes.md)：Studio 全量文本线框与评审基准。

## 项目检查

```bash
pnpm run check
pnpm run typecheck
pnpm test
pnpm run build
```

## 许可与数据边界

studio 自有源码采用 `AGPL-3.0-only`。ADD 治理基建、`.add/`、`.codex/` 和生成的 ADD
Prisma 资产不进入开源分发。潘通公开信息数据、背景 demo 资产和外部 shader 来源分别遵守
[NOTICE.md](NOTICE.md) 中的独立声明，不被源码许可自动重新授权。
