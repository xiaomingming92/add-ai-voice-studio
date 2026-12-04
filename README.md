# 智慧农机任务语音入口原型

这是一个独立的 React + TypeScript + WebGL2 原型，用玻璃语音球源码作为渲染基础，研究农机任务语音入口、
参数调校，以及 Web / Flutter 组件导出。项目不依赖主 App，也不修改
`glass-voice-orb-study` 参考仓库。

## 运行项目

Web 界面使用 React + TypeScript，构建工具为 Vite；玻璃球、shader、uniform、音频和弹簧
状态机保持为框架无关运行时。

工具链通过 Volta 固定 Node `26.14.0`，包管理器固定 pnpm `12.26.0`，安装和脚本运行版本由
`.npmrc` 约束。

### 启动语音球调参设计器

```bash
cd voice-orb-prototype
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

构建产物：`voice-orb-standalone.html`，可以直接打开。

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

只有四个稳定状态：待机、聆听、理解、失败。参考项目里的 Ask/Reply 对话态和玻璃球拉伸成
对话容器的状态不再保留。

## 参数职责

`src/engine/config.js` 是 App 自己的参数表，分为：

- 入口布局：玻璃球直径、距底部距离、玻璃边距、呼吸、按压回弹
- 玻璃质感：折射、折射深度、边缘高光、外投影、底部焦散、光影边界、外轮廓起伏、流动与音量联动
- 语音绞丝：层数、光谱混色、尺度、振幅、线宽、亮度、相位错位、分布范围、路径转向、路径随机差异、点辉光、麦克风驱动
- 交互时序：长按阈值、理解最短时长、失败停留时长、失败抖动

这些默认值已按底部凸起入口重新设定，不是参考仓库的 Siri 参数表。外轮廓用多个低频连续曲线
叠加成随机近圆，不做花瓣或固定几何形状；待机呼吸直接改变整体轮廓直径。`src/engine/uniforms.js`
只负责把 App 参数映射到 shader uniform。

内部绞丝恢复参考源码的原始波场：基础正弦曲线、色带填充、7 个黄金角离散相位层和 FFT 频段
驱动共用同一套动态范围；每层再使用低相关 lane 展开在圆内。App 只额外增加了失败态着色，
不再自行改写基础波形与动态模型。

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

- Web ZIP：自包含 `farm-voice-orb.js`、`demo.html` 和当前调参快照，注册
  `<farm-voice-orb theme mode size interactive>`。
- Flutter ZIP：自包含原生 FragmentProgram 包、Dart 控件、示例和当前参数快照。

Web 导出保留完整多通道玻璃渲染。Flutter 导出是原生单通道适配，接口、状态、黑白主题、色卡和
音频强度保持一致，但渲染结果不是 WebGL 多通道的逐像素复制。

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
- `src/features/voice/orb-param-presets.ts`：纯函数参数模板，不持有状态
- `docs/orb-style-preset-api.md`：模板 JSON v1、校验、导入和接入契约
- `docs/color-template-integration.md`：配色模板、覆盖色与最终色板的接入契约
- `src/export/exporter.ts`：Web Component ZIP 与 Flutter package ZIP
- `src/engine/state.js`：四态状态机与弹簧动画通道
- `src/engine/config.js`：App 参数表
- `src/engine/renderer.js`：底部玻璃球的 WebGL 渲染与布局
- `src/engine/shaders/`：带来源说明的玻璃、光谱、点阵和合成 shader
- `src/styles/app.css`：页面与调参面板样式
- `assets/field-canvas.svg`：本项目自有地块底图纹理
- `flutter-export/`：可直接作为 Flutter package 使用的导出模板与示例
- `voice-orb-standalone.html`：构建生成的单文件调参原型

玻璃球使用独立前景画布叠在底栏之上；地块背景仍是普通页面图层，底栏按钮保持可点击。

运行完整性检查：

```bash
pnpm run check
```

## 许可边界

渲染源码沿用 `LICENSE` 与 `NOTICE.md` 的非商业学习许可。当前原型可用于个人学习、研究和
非商业评审；不能直接作为商业 Flutter 产品的授权来源。正式商用前需要自行实现或取得授权，
并继续保留相关来源声明。
