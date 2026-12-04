# 开发说明

## 环境

- Node：`26.14.0`，由 Volta 固定。
- pnpm：`12.26.0`，由 `.npmrc` 和 `packageManager` 固定。
- Flutter：`3.50.1`，由 `.fvmrc` 和 FVM 固定。

```bash
pnpm install
pnpm run serve
```

调参工作区：<http://127.0.0.1:8092/?dev=1>

## 目录

```text
src/app/            React 组合和预览宿主
src/core/           通用业务、效果、参数和合同
src/engine/         框架无关 WebGL、状态、音频和 shader
src/plugins/ai-visual-entity/    当前 AiVisualEntity 效果插件
src/theme/          主题 Store 和桥接
src/export/         Web 与 Flutter 导出装配
flutter-export/     Flutter 组件模板
docs/               编号正式文档
```

## 开发边界

- 所有本地 TypeScript import 使用 `@/`、`@scripts/` 或 `@root/`，禁止相对路径。
- 共享类型集中管理；外部输入在 Zod 边界校验。
- React 状态归 React/MobX，WebGL 层不 import React。
- `config.js` 拥有参数默认值，`uniforms.js` 拥有唯一 uniform 映射。
- Shader、WebGL 和 Flutter 实现必须遵守
  [渲染实现契约](docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-render-implementation.md)。
- 不得从第三方或本地参考项目复制、翻译或逐行改写 shader 实现。
- 对外 Web/Flutter 组件统一使用 `add-ai-voice-visual` 和 `add_ai_voice_visual`。

## 检查

```bash
pnpm run check
pnpm run typecheck
pnpm test
pnpm run build
```

Flutter：

```bash
cd flutter-export/example
fvm flutter analyze
fvm flutter test
fvm flutter build web --release
```

## 许可与数据

studio 自有源码采用 `AGPL-3.0-only`。ADD 基建、`.add/`、`.codex/` 和 ADD 派生产物不进入
开源分发。潘通公开信息数据、背景 demo 资产与第三方依赖遵守 `NOTICE.md` 的独立声明。
