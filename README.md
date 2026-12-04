# AI 语音助手可视化原型设计工作台

项目名：`add-ai-voice-visual-studio`

这是一个独立的 AI 语音视觉原型设计工作台，用 React + TypeScript + WebGL2 承载语音交互入口、
工作流状态、视觉参数调校，以及 Web / Flutter 组件导出。AI Visual Entity 是当前首个效果实现，首页保留
农机巡检作为演示场景。项目不依赖主 App，也不修改先前的 shader 学习原型。

## 运行项目

Web 界面使用 React + TypeScript，构建工具为 Vite；玻璃球、shader、uniform、音频和弹簧
状态机保持为框架无关运行时。

工具链通过 Volta 固定 Node `26.14.0`，包管理器固定 pnpm `12.26.0`，安装和脚本运行版本由
`.npmrc` 约束。

设备外框使用 MIT 许可的 `react-mockframe`，采用 iPhone 17 标准屏幕比例和 Dynamic Island 模板。

### 启动视觉实体调参设计器

```bash
cd add-ai-voice-visual-studio
pnpm install
pnpm run serve
```

浏览器打开：

- 调参页：<http://127.0.0.1:8092/?dev=1>
- 纯净预览：<http://127.0.0.1:8092/>
- 真实麦克风：<http://127.0.0.1:8092/?dev=1&audio=mic>

默认使用演示音量，评审时不会主动弹麦克风权限。终端按 `Ctrl+C` 停止服务；若 `8092` 已占用，
替换为任意空闲端口，例如 `8093`。

### 构建和直接打开单文件

修改调参项目源码后重新构建：

```bash
pnpm run build
```

构建产物：`ai-voice-visual-studio.html`，可以直接打开。

类型检查与测试：

```bash
pnpm run typecheck
pnpm run lint
pnpm test
```

ESLint 禁止内联对象类型和未命名联合类型，共享类型统一放在 `src/app/types.ts`。

主题状态由 MobX `ThemeStore` 管理，`ThemeBridge` 分别投影到页面和玻璃球；不使用
`localStorage`，刷新后回到 URL 参数或系统主题默认值。

### 运行 Flutter 导出示例

项目通过 `.fvmrc` 固定 Flutter `3.50.1`，与当前主 App 项目一致。

```bash
cd flutter-export/example
fvm flutter pub get
fvm flutter run
```

构建 Flutter Web 示例：

```bash
pnpm run flutter:build
```

标准构建输出目录为 `flutter-export/example/build/web/`。

## 我们的状态机

```text
idle
└─ 长按达到 holdMs → listening
   ├─ 松开 → thinking
   │  ├─ thinkingMs 后 → idle + 打开任务草稿
   │  └─ 识别失败 → error
   └─ 取消/切后台 → idle

error
└─ errorMs 后 → idle
```

只有四个稳定状态：待机、聆听、理解、失败；不使用 Ask/Reply 对话态，也不把玻璃球拉伸成
对话容器。

## 参数职责

`src/engine/config.js` 是 App 自己的参数表，分为：

- 入口布局：玻璃球直径、距底部距离、玻璃边距、呼吸、按压回弹
- 玻璃质感：折射、折射深度、边缘高光、外投影、底部焦散、光影边界、外轮廓起伏、流动与音量联动
- 语音绞丝：层数、光谱混色、尺度、振幅、线宽、亮度、相位错位、分布范围、路径转向、路径随机差异、点辉光、麦克风驱动
- 交互时序：长按阈值、理解最短时长、失败停留时长、失败抖动

这些默认值已按底部凸起入口重新设定，不是参考仓库的 Siri 参数表。外轮廓用多个低频连续曲线
叠加成随机近圆，不做花瓣或固定几何形状；待机呼吸直接改变整体轮廓直径。`src/engine/uniforms.js`
只负责把 App 参数映射到 shader uniform。

内部绞丝使用本项目独立实现的连续波场：基础正弦曲线、色带填充、7 个黄金角离散相位层和
FFT 频段驱动共用同一套动态范围；每层再使用低相关 lane 展开在圆内，并接入失败态着色。

色域不由上下波层直接决定，而由圆内低频扭曲流场的等值区决定；色区边界沿曲线弯折，只在相邻
两张色卡之间过渡。波形只负责亮度、辉光和色带填充。

正弦路径整体会在有限角度内慢速转向，让左右端点沿近圆移动到不同位置；默认不使用 360° 全段
旋转。

每条正弦线在同一个总转向范围内使用独立随机范围、转速和起始相位，避免所有线同步转向。

调参面板中的“外轮廓模板”和“绞丝模板”只是参数快捷入口，不是独立风格策略。点击模板会通过
纯函数生成一组参数 patch，底层 Shader 始终消费同一组连续控制。

“视觉与交互参数”区提供全部参数重置，以及入口布局、玻璃质感、语音绞丝、交互时序四个分组的
独立重置。

光谱混色同样从当前主题色卡采样，不会绕过黑白主题或修改后的 8 个色槽。

外轮廓相位由状态机按帧积分。基础 `contourSpeed` 决定安静时的流速，`contourAudioBoost` 决定
麦克风能量对流速的放大倍数；发言结束后随音频包络平滑减速。

玻璃球内部暗部使用以球心为基准的径向衰减，不再沿用灵动岛的顶部黑色容器，因此不会出现固定
的上深下浅灰阶分层。

黑白主题使用两套独立对比色域：黑色主题使用高亮青/橙、紫/青绿等撞色，白色主题使用深蓝/朱红、
紫/青绿等深色颜料。色域中心会移动、改变尺寸并切换主导区域；页面右上角和 `?dev=1` 面板都可
手动切换主题。

`?dev=1` 面板包含 Pantone 2022–2026 色域选择器，共 22 套官方年度色配色和 150 多个去重推荐
色块。年份与配色分两个下拉框联动；下方 8 个色槽可逐个使用系统全色域取色器自由编辑，也可
点击推荐色写入当前槽。

调参页同时提供“导出 Web”和“导出 Flutter”：

- Web ZIP：自包含 `add-ai-voice-visual.js`、`demo.html` 和当前调参快照，注册
  `<add-ai-voice-visual theme mode size interactive>`。
- Flutter ZIP：自包含原生 FragmentProgram 包、Dart 控件、示例和当前参数快照。

Web 导出保留完整多通道玻璃渲染。Flutter 导出把同一组 Studio GLSL 函数折叠为原生单 Pass，
不允许用简化效果替代；接口、状态、黑白主题、色卡、音频和视觉语义必须一致。导出物是
自包含 entity 本体，不读取或折射宿主页面背景。
两者允许因纹理精度、过滤和 GPU 产生逐像素差异，但必须通过统一视觉容差。

## 项目结构

- `src/main.tsx`：React 启动入口、引擎装载和静态资源注入
- `src/app/App.tsx`：React 页面组合
- `src/app/useVoicePrototype.ts`：React 状态层与四态交互控制
- `src/theme/theme-store.ts`：MobX 主题、色卡和内存自定义颜色
- `src/theme/theme-bridge.ts`：主题 Store 到 DOM / WebGL 的桥接
- `src/features/devtools/components/DevPanel.tsx`：仅 `?dev=1` 显示的参数、色域、状态和导出面板
- `src/features/home/components/`：首页头部与任务摘要
- `src/features/navigation/components/`：底栏
- `src/features/task-draft/components/`：任务草稿 Sheet
- `src/features/voice/components/`：语音画布、状态和长按区域
- `src/features/voice/ai-visual-entity-param-presets.ts`：纯函数参数模板，不持有状态
- `GUIDE.md`：全局文档导航，直接链接 `/docs` 编号目录中的子文档
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-source-pipeline.md`：色彩供应管线的 Adapter、拉取、审核和发布指南
- `docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-color-pipeline.md`：色彩供应管线的 Zod 输入输出与生命周期契约
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-ai-visual-entity-style-preset-api.md`：模板 JSON v1、校验、导入和接入契约
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-color-template-integration.md`：配色模板、覆盖色与最终色板的接入契约
- `docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-palette-scheme-library.md`：方案槽、历史版本、导入和 Prisma/Atlas 持久化边界
- `docs/add-ai-voice-visual-studio/knowledge/01-架构/architecture-studio-ui-experience.md`：Studio 全量 UI 分层、模式和响应式架构
- `docs/add-ai-voice-visual-studio/knowledge/03-指南/guide-studio-ui-ux.md`：Studio 全量 UX 流程、组件和视觉规范
- `docs/add-ai-voice-visual-studio/knowledge/05-参考/reference-studio-ui-wireframes.md`：Studio 全量文本线框基准
- `src/export/exporter.ts`：Web Component ZIP 与 Flutter package ZIP
- `src/engine/state.js`：四态状态机与弹簧动画通道
- `src/engine/config.js`：App 参数表
- `src/engine/renderer.js`：底部玻璃球的 WebGL 渲染与布局
- `src/engine/shaders/`：带来源说明的玻璃、光谱、点阵和合成 shader
- `src/styles/app.css`：页面与调参面板样式
- `assets/field-canvas.svg`：无地理语义的田块与作物行场景纹理
- `flutter-export/`：可直接作为 Flutter package 使用的导出模板与示例
- `ai-voice-visual-studio.html`：构建生成的单文件可视化原型设计工作台

玻璃球使用独立前景画布叠在底栏之上；地块背景仍是普通页面图层，底栏按钮保持可点击。

运行完整性检查：

```bash
pnpm run check
```

## 许可边界

studio 自有源码采用 **AGPL-3.0-only** 开源许可，详见 `LICENSE`。ADD 治理基建、
`.add/`、`.codex/` 和生成的 ADD Prisma 资产不进入开源分发。

潘通颜色名称、编号和色值来自潘通网页可公开访问的信息与公开查询结果，仅用于个人学习、
教育、界面研究和其他非商业评估，禁止商业使用；本项目本身也不用于商业用途。该数据不受
AGPL 源码许可重新授权，详见 `NOTICE.md` 与 `data/pantone/README.md`。

背景 demo 资产、外部 shader 来源和第三方商标按各自声明处理，详见 `NOTICE.md`。
全局文档入口是 `GUIDE.md`；开发环境和执行规则分别见 `DEVELOPMENT.md`、`AGENT.md`。
