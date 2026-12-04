# AI 语音助手可视化设计工作台

项目名：`add-ai-voice-visual-studio`

这是一个面向 AI 语音交互的视觉设计工作台，不只是 Shader 演示页。

它将产品预览、七态语音交互、主题与配色方案、视觉参数调校、方案历史、Web/Flutter 导出放在同一
工程中，并用契约和运行时边界保证这些能力可以持续迭代。

当前首个效果插件是 `AI Visual Entity`：由玻璃球、流动绞丝、识别点阵和宿主背景折射组成。

## 这个项目为什么不一样

ADD 范式在这里不只是文档目录或开发流程，而是直接约束代码、数据、渲染和导出的工程方法。

### 1. 契约先于实现

视觉、参数、状态、方案库和导出都先定义边界：

- 什么事实成立；
- 用户怎样操作；
- 数据如何表达和转换；
- 谁可以改变状态；
- 哪些策略可以配置；
- 关键算法如何确定性执行；
- 数据如何穿过六件套形成完整闭环。

对应文档入口是 [GUIDE.md](GUIDE.md) 和
[`docs/add-ai-voice-visual-studio/knowledge/`](docs/add-ai-voice-visual-studio/knowledge/)。

### 2. Studio Shader 是唯一视觉真源

WebGL 和 Flutter 不是两套效果实现：

```text
Studio GLSL 函数
  ├─ WebGL 五 Pass 包装
  └─ Flutter FragmentProgram 单 Pass 折叠
```

Flutter 可以折叠 Pass、替换坐标 API、调整纹理入口，但不能重写一套简化版 wave、dots、glass 或
palette 数学。

### 3. Accepted Artifact 是导出唯一输入

调参结果不能直接“点按钮打包”。导出前必须接受当前预设，形成不可变的 accepted artifact：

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

没有 accepted artifact、能力不被策略允许或文件校验失败时，不生成半成品下载。

### 4. Caijuehub 集中管理策略

状态上限、导出目标、动画参数和方案库限制不散落在组件里。当前
[`voice-visual-rules.toml`](src/caijuehub/voice-visual-rules.toml) 管理：

- 七态规范；
- 参数和动画策略；
- Web/Flutter 导出能力；
- 方案槽数量和历史上限；
- Shader 方案轮播的间隔和过渡；
- 导入文件、名称、说明和主题限制。

`pnpm caijue:generate` 生成策略常量，运行时再通过 Zod 校验。

### 5. 插件式 EffectWorkflow：ADD 范式 BusinessWorkflow 的公开样例

这是本项目最重要的架构信号之一。

它不是“等以后再接入 BusinessWorkflow”的预留，也不是一套普通的效果插件机制。
它是在本项目里提前把 ADD 范式的 BusinessWorkflow 思想做成可运行、可评审的公开样例：

- 什么叫做 BusinessWorkflow；
- 怎么玩 BusinessWorkflow；
- EffectWorkflow 如何搭在 BusinessWorkflow 上继续玩。

```text
BusinessWorkflow Kernel
  Definition / Instance
  Command / Event / Revision / Artifact
  WorkspaceView / Readback / Stale / Projection
                │
                ▼
        EffectWorkflow 适配
  Effect lifecycle + runtime state graph
  typed parameters + accepted artifact
  PluginBundle + active adapter
  preview execution + workspace projection
                │
                ▼
        具体效果插件
  AiVisualEntity / future effect plugins
```

#### 5.1 什么叫做 BusinessWorkflow

BusinessWorkflow 不是某个农场计划、语音状态或玻璃球动画。它只拥有通用业务骨架：

```text
Definition + Instance
Command + Event + Revision
Artifact + WorkspaceView + Readback + Stale + Projection
```

内核不出现 voice、glass、farm 或具体配色字段。任何领域都通过同一套方式表达：

- 什么对象有生命周期；
- 什么命令可以修改它；
- 哪些变化形成 Revision；
- 什么结果可以成为 Accepted Artifact；
- UI 应该读取什么 View；
- 哪些读模型已经 stale；
- 高频运行观测如何与业务事实分开。

对照 farm-agent 的完整实现，可以更准确地区分四层：

| 层 | farm-agent | 本项目 |
|---|---|---|
| BusinessWorkflowInstance | 跨多次 Agent Run、人工决策和外部事件的生产计划过程 | 跨命令、Revision、预览和导出的效果工作流实例 |
| 领域执行子图 | `plan_workflow`，每次 Run 只执行一个计划阶段 | EffectWorkflow，插件运行图负责效果状态与预览 |
| 候选执行结果 | `PlanActivityResult`、执行回执 | RuntimeSnapshot、参数草稿、预览投影 |
| 正式业务产物 | 经 Application Acceptance 生成的 ArtifactRevision | 经接受流程生成的 Accepted Effect Artifact |
| 工作区读模型 | BusinessWorkspaceView 呈现阶段、结果、证据和可执行动作 | WorkspaceView 呈现参数 section、状态、可用动作和 stale |

`PlanWorkflow` 不是 BusinessWorkflow 本体，而是生产计划领域的一张执行子图。
本项目没有复制生产计划的作物、阶段、审批或人工任务模型，而是把同一思想落到
EffectWorkflow：插件运行图负责“执行效果”，不等于“业务已经接受这个效果”。

farm-agent 中有一句关键边界：

```text
Agent Run 负责“执行了”
BusinessWorkflowInstance 负责“业务推进了”
```

在本项目中对应为：

```text
Preview Runtime 负责“这一帧执行了”
EffectWorkflow + Accepted Artifact 负责“这个效果结果被正式接受”
```

因此：

- 动态预览成功不等于参数已经 accepted；
- RuntimeSnapshot 变化不等于业务 Revision 已推进；
- 页面看到动画不等于工作区状态已经持久化。

当前项目公开的是 BusinessWorkflow 思想的一条完整切片：Definition、Instance、Command、Event、
Revision、Artifact、Readback、Stale、Projection 和导出闭环。它没有冒充 farm-agent 的完整
多阶段、HumanTask、ExecutionLink 和 EventOutbox 运行时；这些能力是可扩展方向，不应从
EffectWorkflow 或 GUI 偷渡进来。

#### 5.2 怎么玩 BusinessWorkflow

本项目把玩法直接展示为一条可执行链路：

```text
用户意图
  → 类型化 BusinessCommand
  → Revision / idempotency 校验
  → BusinessWorkflowInstance
  → 领域子图执行候选结果
  → Application Acceptance
  → Accepted Artifact + Revision
  → WorkspaceView / Preview Projection
  → Web / Flutter Export
```

具体规则：

- 用户操作通过命令入口改变实例，不直接写 UI 或 Shader 全局变量；
- 命令必须携带 `expectedRevision` 和幂等键，不能重复推进；
- 领域子图只产出候选结果，不能自行宣布 accepted；
- 只有正式 Revision 和验收结果可以成为 accepted artifact；
- 工作区只消费 `WorkspaceView`，不能从 DOM、标题或 CSS 反推业务状态；
- 预览只消费 `RenderFrame`，不拥有业务生命周期；
- `RuntimeSnapshot` 表示高频运行观测，不能反向推进状态；
- stale、readback 和 projection 明确说明“数据是否仍然有效”；
- accepted artifact 是预览恢复和导出的唯一输入。

因此 BusinessWorkflow 在这里不是概念图，而是一条已经贯穿操作、状态、视图、产物和导出的真实路径。

#### 5.3 怎么玩 EffectWorkflow

EffectWorkflow 是 BusinessWorkflow 在本项目中的领域执行子图，地位类似 farm-agent 的
`plan_workflow`，但领域对象换成效果生命周期：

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

它与完整 PlanWorkflow 的相似点是“每次执行只负责产生候选结果”；区别是本项目不包含
生产计划的阶段、人工审核、任务派生和面积/成本等领域语义。

插件需要提供完整能力包，包括：

- workflow state graph；
- parameter definitions 和 codecs；
- workspace sections 与 actions；
- preview runtime 和 RenderFrame projector；
- interaction port；
- policy publications 与 preset intent；
- export capability。

新增效果应提供完整 `PluginBundle`，而不是修改 `AppShell`、参数表单和导出器内部。
AI Visual Entity 只是第一个完整插件，不是写死在应用里的唯一效果。

这条链路已经把四个容易混淆的层面分开：

| 层面 | 代表对象 | 职责 |
|---|---|---|
| 业务事实 | Instance、Command、Revision、Accepted Artifact | 什么状态变化可以成为正式结果 |
| 工作区读模型 | WorkspaceView、section tree、stale | UI 应该呈现什么，不从 DOM 反推 |
| 高频运行观测 | RuntimeSnapshot、RenderFrame、state channels | 当前帧如何执行，不推进业务生命周期 |
| 平台投影 | ThemeBridge、CompatibilitySnapshot、exporter | 如何进入 WebGL、Flutter 和导出文件 |

这也是 README 把它称为 **BusinessWorkflow 的提前公示** 的原因：项目首先服务 AI 语音视觉，
却用这个具体领域演示 ADD 范式如何定义业务事实、如何接收命令、如何执行领域子图、如何验收
Artifact、如何生成工作区读模型，以及如何把 accepted artifact 送进导出。后续 Shader Pro
Draft / Revision / Acceptance、任务草稿、人工确认和更多效果，都可以沿用这套已经可见、可运行的
业务事实、命令、投影和 Artifact 边界，而不是重新发明页面状态机。

完整设计见
[EffectWorkflow 平台架构](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-effect-workflow-platform.md)
和
[导出工作流六件套](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-export-workflow.md)。

### 6. 配色方案有当前槽，也有不可变历史

一个方案槽保存一套 8 色方案，8 个槽位代表 8 套可轮播方案，不是 64 色混合数组。

覆盖槽位时：

```text
旧版本 slotIndex = NULL 归档
        +
新版本 slotIndex = N 成为当前
```

历史方案可以搜索、预览、恢复和从 JSON 导入。持久化使用：

- Prisma Client；
- better-sqlite3 adapter；
- Atlas 版本化迁移；
- 禁止 `prisma db push`。

### 7. UI/UE 也是工程产物

界面不是实现完成后再补的截图。当前已有：

- 全量 Studio UI 架构；
- UX guide；
- 文本线框；
- 信息架构、用户流程、响应式和 Pro 工作区示意图；
- 可访问性、错误、加载和导出门禁规则。

![Studio 信息架构](docs/add-ai-voice-visual-studio/knowledge/03-指南/assets/studio-information-architecture.svg)

### 8. Pro Shader 从一开始按可升级体系设计

Pro Shader 编辑器不会直接修改内置 canonical 文件，而是：

```text
Builtin Shader Project
  + Pro Fork
  + 白名单函数 Override
  → WebGL / Flutter 双目标编译
  → 视觉验收
  → Accepted Shader Revision
  → Web / Flutter 导出
```

编辑器选择开源 CodeMirror 6（MIT），计划懒加载，不使用 CDN 或遥测。

Pro Shader 当前处于设计阶段，尚未实现。设计稿：

![Pro Shader 工作区设计](docs/add-ai-voice-visual-studio/knowledge/03-指南/assets/pro-shader-workspace-desktop.svg)

## 和常见 Shader Playground 的区别

| 常见原型 | 本项目 |
|---|---|
| React 状态直接控制 Shader | EffectWorkflow + RuntimeSnapshot + RenderFrame |
| 参数散落在组件和配置 | PluginBundle + typed parameter registry |
| 直接下载当前截图或代码 | accepted artifact + preflight + ZIP 校验 |
| Web 和原生各写一套效果 | 同一 Studio GLSL 真源，双平台包装 |
| 配色刷新即丢失 | Prisma 方案历史 + Atlas 迁移 |
| 策略值写死在 Store/组件 | Caijuehub 生成策略 + Zod 校验 |
| UI 与实现各自演进 | 架构、UX guide 和文本线框共同约束 |
| 用户直接改源码 | Fork + 白名单函数 Override + 验收门禁 |

## 运行项目

工具链通过 Volta 固定 Node `26.14.0`，包管理器固定 pnpm `12.26.0`。

```bash
pnpm install
pnpm db:generate
pnpm db:apply
pnpm run serve
```

浏览器打开：

- 完整调参工作区：<http://127.0.0.1:8092/?dev=1>
- 纯净产品预览：<http://127.0.0.1:8092/>
- 真实麦克风：<http://127.0.0.1:8092/?dev=1&audio=mic>

默认使用演示音量，评审时不会主动请求麦克风权限。

## 常用命令

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm render:check
pnpm check
pnpm build
```

方案库和策略：

```bash
pnpm caijue:generate
pnpm db:generate
pnpm db:diff
pnpm db:apply
pnpm db:status
```

Flutter 导出示例：

```bash
pnpm flutter:get
pnpm flutter:analyze
pnpm flutter:build
```

## 交互模型

当前公开七态：

```text
idle
  → holding
  → listening
  → recognizing
  ├─ success → idle
  ├─ failed → idle
  └─ cancelled → idle
```

语音结果只装订任务草稿。任务确认和真实设备下发属于宿主业务，不是视觉渲染状态。

## 调参能力

工作区当前包括：

- 主题模板；
- 配色管道、8 个方案槽和历史方案；
- 外轮廓与入口布局；
- 玻璃折射、高光、外投影和焦散；
- 绞丝层数、振幅、线宽、相位和音频响应；
- 七态预览；
- 类型化参数和快捷模板；
- 接受预设、重置和 Web/Flutter 导出。

配色槽横向滚动，支持：

- 模板选择；
- 历史方案恢复；
- JSON 文件或文本导入；
- JSON 模板下载；
- 覆盖二次确认；
- Shader 方案自动轮播。

## 导出物

### Web

生成自包含 Web ZIP，包含：

- `<add-ai-voice-visual>` 自定义元素；
- WebGL 运行时；
- 当前 accepted 参数和配色快照；
- demo 与 export JSON。

### Flutter

生成自包含 Flutter package，包含：

- `AddAiVoiceVisual` Widget；
- Studio GLSL 函数折叠后的 FragmentProgram；
- 七态、主题、palette 和参数策略；
- example、LICENSE 和 NOTICE。

Flutter 导出不依赖宿主页面 DOM，也不把 Studio 的历史方案或工作区状态打进运行时包。

## 核心目录

```text
src/core/                 通用 workflow、EffectWorkflow、参数和合同
src/plugins/              AiVisualEntity 插件与目录
src/app/                  AppShell、运行时 hook、设备预览组合
src/features/             调参、配色、历史方案、导出和产品预览 UI
src/color-pipeline/       配色模板、方案槽和历史合同
src/caijuehub/            生成式策略与 Zod 校验
src/engine/               WebGL renderer、uniform、shader 和兼容投影
src/export/               accepted artifact → Web/Flutter ZIP
server/                   Vite 开发 API 与 Prisma 方案库边界
prisma/                   Prisma schema 与 Atlas migrations
flutter-export/           Flutter package 模板与示例
docs/                     架构、合同、guide、线框和示意图
```

## 文档

- [全局文档导航](GUIDE.md)
- [渲染真源与平台目标](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-render-source-and-platform-targets.md)
- [EffectWorkflow 平台架构](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-effect-workflow-platform.md)
- [导出工作流六件套](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-export-workflow.md)
- [配色方案库与历史版本](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-palette-scheme-library.md)
- [Studio 全量 UI/UX 架构](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-studio-ui-experience.md)
- [Studio UI/UX Guide](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-studio-ui-ux.md)
- [Studio 文本线框](docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-studio-ui-wireframes.md)
- [Pro Shader 工作区架构](docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-pro-shader-workspace.md)
- [Pro Shader UI/UX](docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-pro-shader-editor-ui.md)

## 许可与数据边界

Studio 自有源码采用 **AGPL-3.0-only**，详见 `LICENSE`。

ADD 治理基建、`.add/`、`.codex/` 和生成的 ADD Prisma 资产不进入开源分发。

潘通颜色名称、编号和色值来自公开页面与公开查询结果，仅用于个人学习、教育、界面研究和
非商业评估，不因源码许可重新授权。背景 demo 资产、第三方商标和外部数据来源按各自声明处理，
详见 `NOTICE.md`、`data/pantone/README.md` 和相关 NOTICE 文件。
