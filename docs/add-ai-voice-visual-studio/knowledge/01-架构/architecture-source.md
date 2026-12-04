# 源码架构约定

## 模块解析

- `@/` 映射到 `src/`。
- `@scripts/` 映射到 `scripts/`。
- Vite、Vitest 共用 `vite.shared.ts`，TypeScript 使用 `tsconfig.json` 的
  `compilerOptions.paths`。
- 跨一级模块引用使用别名；同一 feature 内只保留必要的短相对路径。
- `scripts/verify-source-architecture.ts` 会拒绝三层以上的相对跨模块导入。

## 分层

```text
src/core       业务、效果、参数、合同；不得依赖 app/features/plugins/engine
src/plugins    具体插件、插件目录和项目组合；依赖 core 合同
src/app        应用组合、hook 和预览设备壳；不得 import 具体 AiVisualEntity 插件
src/features   可复用 UI feature；通过 props/ports 获取领域数据
src/engine     浏览器兼容运行时；只读 CompatibilitySnapshot
src/export     accepted Artifact 投影和产物封装
src/theme      主题投影端口与 MobX store
src/data       外部数据快照的解析边界
server         Vite 开发 API、Prisma 方案库读写边界
prisma         Prisma schema 与 Atlas 版本化迁移
```

方案库模块的数据边界见
[配色方案库与历史版本架构](architecture-palette-scheme-library.md)。

## 类型与运行时边界

- 公共 props、返回值和跨模块结构使用命名 `interface` / `type`。
- 可变帧数据使用 `RenderFrame<TData>`；运行投影使用
  `RenderFrameProjector<TData>`；accepted Artifact 支持 `TPalette` 泛型。
- 插件运行状态是插件定义的数据，不使用 AiVisualEntity 七态联合强制通用应用层。
- JSON、TOML、SQLite 查询、插件 Bundle、RuntimeCommand、Profile、策略、
  preset payload、palette、色彩管道和导出 Artifact 均先经过 Zod/parse 边界。
- 方案库写入必须经 Prisma Client；Vite API 层不得直接使用 `better-sqlite3` 拼 SQL。
- 表结构变更必须先改 Prisma schema，再由 Atlas diff 生成迁移；禁止 `prisma db push`。

## 集中管理

- 插件目录：`src/plugins/catalog.ts`
- 插件注册与激活：`src/plugins/registry.ts`
- 项目组合：`src/plugins/composition.ts`
- 参数编辑器：`src/features/devtools/parameter-editors.tsx`
- Workspace section 渲染器：`src/features/devtools/components/WorkspaceSectionRenderers.tsx`
- 预览设备：`src/app/preview/PreviewDeviceFrame.tsx`
- 模块别名：`vite.shared.ts` + `tsconfig.json`
- 方案库服务：`server/studio-palette-db.ts` + `server/studio-palette-api.ts`
- 方案库合同：`src/color-pipeline/studio-palette-scheme.ts`
- 方案槽与历史状态：`src/color-pipeline/palette-scheme-store.ts`
- 历史方案 GUI：`src/features/devtools/components/color/PaletteSchemeLibrary.tsx`

## 组件职责

- `AppShell` 只组合应用级 store、活动适配器和 UI，不包含具体插件实现。
- `WorkspaceSectionRenderers` 渲染 section 内容；`DevPanel` 只负责树路由、
  手风琴和导出状态。
- `PreviewDeviceFrame` 只负责设备壳和尺寸，不读取插件参数。
- memo 只用于稳定 props 的叶子和边界组件；派生对象先 `useMemo`，
  回调先 `useCallback`，避免形成“memo 了但仍全量重渲染”的假优化。
