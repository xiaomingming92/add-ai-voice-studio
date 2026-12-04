# Studio 全量 UI/UX 架构

状态：`active`

更新日期：`2026-12-04`

所有者：`Studio UI architecture`

## 1. 目标

Studio 是视觉设计工作台，不是“一个参数面板 + 一个电话壳”。

UI 需要同时承载：

- 产品中的真实语音交互预览；
- 主题、配色、轮廓、玻璃、绞丝和状态的常规调参；
- 8 个方案槽、方案历史和 JSON 导入；
- 接受预设、命名方案和 Web/Flutter 导出；
- 任务草稿确认；
- 未来的 Pro Shader 编写工作区。

本文定义这些界面的层级、模式、状态所有权和响应式边界。具体操作说明见
[Studio 全量 UI/UX 指南](../03-指南/guide-studio-ui-ux.md)，线框基准见
[Studio UI 文本线框参考](../05-参考/reference-studio-ui-wireframes.md)。

## 2. UI 分层

```text
Studio Shell
├─ Product Preview Surface
│  ├─ Device Frame
│  ├─ Voice Visual Entity
│  ├─ App Header / Context / Navigation
│  └─ Task Draft Sheet
├─ Studio Workspace
│  ├─ Regular Tuning
│  ├─ Shader Pro
│  └─ Accept / Export Actions
└─ Overlay Surfaces
   ├─ Palette Scheme Library
   ├─ Export Naming Dialog
   ├─ Custom Palette Manager
   └─ Pro Diagnostics / Diff Drawers
```

### 2.1 Product Preview Surface

设备预览是产品事实的可交互投影：

- 主题切换；
- 长按语音；
- 七态视觉；
- 底部导航；
- 任务草稿 Sheet。

它不拥有参数、方案历史、导出或 Shader 编辑状态。

### 2.2 Studio Workspace

工作区是可折叠的设计工具栏：

- 常规调参由 `WorkspaceView.sectionTree` 渲染；
- 参数控件由 registry 决定；
- 搜索、导出和接受动作位于固定标题区；
- Pro Shader 是同级工作区模式，不是普通 section。

### 2.3 Overlay Surfaces

大尺寸、低频、强上下文操作使用覆盖层：

- 历史方案；
- 导出命名；
- 自定义模板管理；
- Pro Diff / 诊断。

覆盖层打开时不能让用户失去当前设备预览上下文。

## 3. Shell 与响应式

### 3.1 桌面

```text
┌──────────────────────── Studio Workspace ────────────────────────┬──── Preview ────┐
│ Title | Mode Switch | Export                                   │ Device Frame    │
│ Accordion / Editor                                               │ Live Shader     │
│ Accept / Diagnostics                                              │ Task Sheet      │
└──────────────────────────────────────────────────────────────────┴─────────────────┘
```

工作区默认宽约 657px，Pro 模式可扩展到约 900–1000px。设备预览不因工作区展开而消失。

### 3.2 窄桌面

- 工作区与设备预览仍为双栏；
- 工作区优先保证控件可读；
- Pro 模式临时占用更多宽度；
- 设备预览按可用空间缩放，不压缩设备内容。

### 3.3 移动端

- 工作区变为全宽主面；
- 设备预览变为收起式浮窗；
- 大弹框变全屏 Sheet；
- 历史方案、导入、接受和导出不能因窄屏消失。

## 4. 工作区模式

工作区顶层固定两种模式：

| 模式 | 内容 | 状态 |
|---|---|---|
| 调参 | 主题、配色、参数、状态、接受、导出 | 已实现 |
| Shader Pro | 模块树、GLSL 编辑器、编译诊断、Diff、接受 Pro revision | 设计完成，待实现 |

模式切换改变工作区内容，不改变产品预览实例。

### 4.1 模式不变量

1. 模式切换不重置当前方案、参数或设备型号。
2. 未接受的 Pro 草稿在返回调参时保留。
3. Pro 草稿存在时，导出按钮必须提示“尚未接受 Shader 修改”。
4. 调参工作区不能直接修改源码。
5. Pro 工作区不能跳过视觉验收接受版本。

## 5. 状态所有权

| 状态 | Owner | 不进入 |
|---|---|---|
| 设备型号、缩放 | AppShell | Shader / PluginBundle |
| 参数、主题、当前方案 | ThemeStore + EffectWorkflow app | DOM / localStorage |
| 当前 8 槽与历史 | PaletteSchemeStore | Shader 参数 |
| 自定义模板草稿 | PalettePipelineStore | 方案历史 |
| Export session | AppShell / export reducer | 配置文件 |
| Task Sheet | voice interaction hook | RenderFrame |
| Pro 草稿、编译结果、诊断 | 待实现 ShaderAuthoringStore | 普通参数 Store |
| accepted artifact | AcceptedArtifactStore | 动画帧状态 |

## 6. 覆盖层层级

建议固定层级：

```text
5 Toast / 全局阻断
4 Pro Diff / 诊断抽屉
3 导出命名 / 历史方案 / 模板管理
2 Task Draft Sheet
1 Workspace sections
0 Device Preview
```

同一时刻最多一个阻塞式主弹框。Toast 不阻塞操作。

## 7. 视觉语言

现有 Studio 采用深色专业工作区与明亮产品预览的双层语调：

- Studio 背景：深绿黑；
- 主强调：柔和黄绿；
- 信息强调：浅蓝；
- 警告：暖橙；
- 危险：珊瑚红；
- 面板：低对比半透明层；
- 产品预览：亮色农业场景与玻璃球。

设计原则：

- 工作区信息密度高，产品预览保持真实、轻量；
- 控件既要有层级，也要避免每条边都使用高对比描边；
- 状态色只表达含义，不承担装饰；
- 颜色、间距和尺寸由 token 管理，不在组件中散落魔法值。

## 8. 可访问性

- 所有图标按钮必须有 `aria-label`。
- 模式切换使用可识别的选中状态。
- 弹框使用 `role="dialog"`、标题焦点和 Esc 关闭。
- 颜色筛选不能只靠色块，必须有文字。
- 滑杆、颜色编辑和代码编辑器必须可键盘操作。
- `aria-live` 用于语音状态、导出状态和持久化结果。
- 动效降级后仍保留状态变化。

## 9. Pro Shader 的架构位置

Pro Shader 只扩展 Studio Workspace：

```text
Regular Tuning ─┐
                ├─ same preview canvas / same accepted artifact pipeline
Shader Pro ─────┘
```

详细边界见
[Pro Shader 工作区架构](architecture-pro-shader-workspace.md)。

## 10. 组件职责

- `AppShell`：组合根，不拥有具体 shader 数学。
- `DevPanel`：工作区路由，不拥有 Pro 编辑器状态。
- `WorkspaceSection`：只表达 section 读模型。
- `PaletteSchemeLibrary`：方案历史与导入，不拥有颜色 uniform。
- `ExportSchemeDialog`：命名与导出确认，不构建 ZIP。
- `PreviewDeviceFrame`：只负责设备外观和缩放。
- 未来 `ShaderProWorkspace`：只负责作者交互；编译、ABI 和导出由独立端口提供。
- Pro 编辑器采用 CodeMirror 6（MIT）并懒加载；普通调参模式不得加载编辑器包。

## 11. 非目标

- 不把 Pro 编辑器做成独立 App 导航。
- 不在普通调参 section 中放原始 GLSL 文本框。
- 不让产品预览直接读取编辑器草稿。
- 不使用 localStorage 保存 UI 偏好或方案。
- 不让代码编辑器与参数 Store 互相修改内部状态。

## 12. 验收

- 调参、语音任务、方案历史和导出四条主线在桌面端可达。
- Pro 模式不破坏现有预览、方案和导出状态。
- 工作区折叠、设备切换和弹框关闭不丢当前参数。
- 所有阻塞动作都有可理解的状态反馈。
- 文档导航、示意图和实现组件保持一一对应。
- 文本线框是 UI 评审的第一基准；SVG 与实现截图只能补充，不得替代线框语义。
