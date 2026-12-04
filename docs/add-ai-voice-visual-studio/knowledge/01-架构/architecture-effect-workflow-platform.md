# EffectWorkflow 平台架构

## 目标

本项目把单一玻璃语音球原型演进为 AI 语音视觉效果设计工作台。通用
BusinessWorkflow、EffectWorkflow 和 PluginBundle 不得包含 AiVisualEntity、voice、farm
或具体配色领域字段。

工作区、产品预览、覆盖层和 Pro 模式的 UI 分层见
[Studio 全量 UI/UX 架构](architecture-studio-ui-experience.md)，文本线框见
[Studio UI 文本线框参考](../05-参考/reference-studio-ui-wireframes.md)。

## 分层

```text
EffectProjectProfile
  → PluginRegistry
    → PluginFactory
      → ActiveEffectPluginAdapter
        ├─ WorkspaceView / Workspace renderers
        ├─ PreviewRuntime / RenderFrame / renderer
        ├─ Theme projection
        └─ accepted Artifact exporter
```

BusinessWorkflow 内核只拥有 Definition、Instance、Command、Event、Revision、
Artifact、View、Stale 和状态迁移表。EffectWorkflow 在这些合同上增加效果生命周期、
插件运行图、参数覆盖和预设产物。AiVisualEntity 是首个插件，不是通用类型。

## 六件套

| 合同面 | 职责 |
|---|---|
| 业务模型 | 什么事实成立：实例、生命周期、accepted Artifact |
| 交互模型 | 用户怎样操作：动作、UI Session、预览反馈 |
| 数据模型 | 各层怎样表达和转换：业务、交互、执行、产物、投影、传输、审计 |
| 控制函数 | 谁有权改变什么：纯判据、迁移、事务命令、投影、I/O 端口 |
| 策略裁决 | 哪些规则、参数和快捷模板可被选择 |
| 关键算法 | 运行图、参数、失效、视图和导出如何确定性计算 |

数据流连接六个面，但不是第七件套。

策略裁决由 Caijuehub 产线承载：

```text
caijue.toml + voice-visual-rules.toml
  → scripts/caijuehub/generate.ts
  → src/caijuehub/strategies/voice-visual-decisions.ts
  → PolicySource
  → PolicyResolver
```

项目配置只声明策略 namespace/version/source，不复制策略值。

当前 `voice-visual-rules.toml` 的 `[palette]` 段还集中管理方案库策略：

| 策略 | 消费者 |
|---|---|
| 槽位数量、历史读取上限 | 方案 Store、Prisma 历史查询、Zod 槽位范围 |
| 自动轮播最小槽数与间隔 | 方案 Store |
| 色板过渡时长 | ThemeBridge |
| 非空槽覆盖确认 | 历史方案 GUI |
| 导入文件/名称/说明/主题/kind 限制 | 导入合同、文件读取 GUI、导出命名弹框 |

这些值不得在组件、Store 或服务端重新写死。新增字段时仍按
`rules TOML -> generate -> validated policy -> consumer` 链路接入。

## 组合根

```text
src/main.tsx
  → createStudioComposition()
      → parseEffectProjectProfile(config/effect-project.json)
      → STUDIO_PLUGIN_CATALOG
      → ParameterRegistry + PluginRegistry
      → CaijuehubPolicyStore → profile policy validation
      → ActiveEffectPluginAdapter
  → AppShell(themeStore, composition)
      ├─ useEffectWorkflowApp(bundle, activeAdapter)
      ├─ DevPanel(WorkspaceView + section/parameter registries)
      └─ PreviewSurfacePort
```

`App.tsx`、`AppShell.tsx` 和通用 app hook 不 import 具体 AiVisualEntity 模块。只有
`src/plugins/catalog.ts` 负责把具体插件绑定到组合目录，项目配置决定活动插件。

## 扩展入口

- 运行状态和迁移来自 `PluginBundle.workflow`。
- 状态文案、手势命令和时序参数 key 来自 `EffectInteractionPort`。
- 参数编辑按 `ParameterDefinition.kind` 进入
  `ParameterEditorRegistry`；AiVisualEntity 的 `number` 与夹具的 `matrix/gradient`
  共用 `ParameterControl`。
- 插件 section 通过 `parentId/order` 形成读模型树；`depth=1` 是
  “可视化参数模型”根，主题/配色/状态/外观与动态参数位于 `depth=2`，参数子章节
  再展开为 `depth=3/4`。GUI 只消费 `WorkspaceView.sectionTree`，
  不从标题、缩进或 CSS 反推层级。
- section 可声明 `presetIds`，快捷模板只输出 `PresetCommandIntent`。
- 插件 section 可通过 `SectionRendererRegistry` 注册；未注册项只影响自身并显示诊断。
- 画布与音频宿主通过 `PreviewSurfacePort` 隔离，运行时只投影 `RenderFrame`。

## 权威边界

- 业务事实只由命令入口写实例、修订和 accepted Artifact。
- WorkspaceUiSession 只保存展开、滚动和临时输入。
- RuntimeSnapshot 只表示高频执行观测，不推进生命周期。
- Accepted Artifact 是预览恢复和导出的唯一输入。
- CompatibilitySnapshot 是现有全局 shader/export 运行时的唯一兼容注入面。
- PluginBundle 必须先通过 Zod parse 和跨引用校验。
- section、action、参数 kind 和 RenderFrame 通过 registry 扩展。

## AiVisualEntity 七态

AiVisualEntity 插件声明七个一等状态：

```text
idle → holding → listening → recognizing → success → idle
                                  ├──────→ failed → idle
                                  └──────→ cancelled → idle
```

`shaderMode` 和 `overlay` 是 AiVisualEntity 插件内部的视觉组合，不是对外状态降级。

## 非目标

- 不复制 farm-agent PlanWorkflow 的作物、计划阶段和审批领域。
- 不把动画帧写入业务持久层。
- 不让工作区读取预览 DOM、尺寸或运行状态。
- 不保留帧内全局参数第二真源。
