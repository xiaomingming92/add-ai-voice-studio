# 渲染实现契约

合同 ID：`add-ai-voice-visual.render/v1`

状态：`active`

冻结日期：`2026-12-04`

合同所有者：`Studio render runtime`

适用范围：WebGL2 多通道渲染、Web 导出运行时、Flutter FragmentProgram 单通道渲染。
Flutter 单通道只允许折叠渲染图，不得简化 Studio GLSL 函数或删除渲染输入；完整决策见
[渲染真源与平台目标架构](../01-架构/architecture-render-source-and-platform-targets.md)。

本契约先于实现。后续 AI Visual Entity shader 重写必须满足本契约；不得从现有参考项目、
本地学习项目或第三方 shader 源码搬运、翻译或逐行改写实现。

## 0. 公开组件命名

对外的视觉组件统一采用 ADD 前缀命名，不在组件名中绑定 Robot、Farm 或当前 AiVisualEntity 效果。
`AiVisualEntity` 只保留为当前效果插件的内部名称。

| 发布面 | 固定名称 |
|---|---|
| Web custom element | `<add-ai-voice-visual>` |
| Web bundle | `add-ai-voice-visual.js` |
| Web demo 数据文件 | `add-ai-voice-visual-export.json` |
| Web ZIP | `add-ai-voice-visual-web.zip` |
| Flutter package | `add_ai_voice_visual` |
| Flutter library | `package:add_ai_voice_visual/add_ai_voice_visual.dart` |
| Flutter widget | `AddAiVoiceVisual` |
| Flutter mode enum | `AddAiVoiceVisualMode` |
| Flutter theme enum | `AddAiVoiceVisualTheme` |
| Flutter shader | `shaders/add_ai_voice_visual.frag` |
| Flutter ZIP | `add-ai-voice-visual-flutter.zip` |
| Web mode event | `add-ai-voice-visual:mode-change` |
| Web theme event | `add-ai-voice-visual:theme-change` |

### 0.1 Web API

| 面 | 契约 |
|---|---|
| attributes | `mode`、`theme`、`size`、`audio`、`interactive`、`dark-background`、`light-background` |
| methods | `setMode(mode)`、`getMode()`、`setTheme(theme)`、`getTheme()` |
| events | `add-ai-voice-visual:mode-change`、`add-ai-voice-visual:theme-change` |
| event detail | mode 事件为 `{mode}`，theme 事件为 `{theme}` |

- `setMode` 和 `setTheme` 返回 element 自身，允许链式调用。
- 未知 mode 归一为 `idle`；未知 theme 归一为 `dark`。
- `size` 接受 `72..1024` 的 CSS 像素值，非有限值使用 `160`。
- `audio` 为 `demo` 或 `mic`，默认 `demo`；只有 listening 期间允许请求麦克风。
- `interactive` 为 presence 属性，存在时启用长按手势。
- 背景属性接受可加载 URL；未提供时使用主题中性表面。

### 0.2 Flutter API

| 面 | 契约 |
|---|---|
| widget | `AddAiVoiceVisual` |
| mode | `AddAiVoiceVisualMode` |
| theme | `AddAiVoiceVisualTheme` |
| palette | `AddAiVoiceVisualPalette` |
| callback | `ValueChanged<AddAiVoiceVisualMode>? onModeChanged` |
| props | `mode`、`theme`、`palette`、`level`、`size`、`interactive`、`onModeChanged` |

- `level` 在进入 shader 前 clamp 到 `0..1`。
- `size` 必须为有限正数；非有限值回退 `132`。
- `interactive = true` 使用长按手势并只在真实状态变化时调用 `onModeChanged`。
- Widget 不读取宿主 App 的 Store、主题或参数。

### 0.3 状态与主题

公开状态固定为：

```text
idle
holding
listening
recognizing
success
failed
cancelled
```

公开主题固定为 `dark` 和 `light`。对外 Web/Flutter 组件名固定为
`add-ai-voice-visual` / `add_ai_voice_visual`；`ai-visual-entity` 只作为内部效果插件 id。
公开组件名、事件名和 schema 名不得再带 `robot` 或 `farm`。

当前项目版本为 `0.1.0`，不提供旧 Robot/Farm 语音组件兼容别名。旧词只允许出现在
来源审计记录中，不得进入导出包、公开 API 或 README。

## 1. 来源与独立性

### 1.1 允许的输入

- 本项目的产品目标、视觉规范、状态机、参数模型和本契约。
- 公开 API 文档、浏览器/Flutter 平台文档和图形学通用知识。
- 对公开效果进行运行观察、截图和交互对照。

### 1.2 禁止的输入

- 复制第三方 shader、JavaScript、Dart 或导出模板的源码片段。
- 对第三方源码逐行换名、改常量、拆函数或调整表达式顺序后冒充独立实现。
- 把先前 Siri-like study、其他本地原型或导出的单文件作为新实现的代码底座。
- 以“没有保留署名”代替来源审计，或以“视觉相似”代替实现相似性检查。

### 1.3 独立实现证据

每次重写或大幅调整 shader 必须记录：

1. 实现的输入只有视觉契约、平台文档和项目自身模型。
2. 六个 WebGL 包装和 Flutter 包装可以使用本项目 Studio GLSL 函数真源；每个目标包装必须
   独立审查平台适配，禁止借“独立实现”维护第二套简化效果。
3. 新旧实现不保留相同的非通用函数组合、变量结构、注释和异常常量序列。
4. 来源扫描不包含第三方项目名、参考源码链接或“adapted/derived/reference source”声明。
5. 如果将来确需引入第三方代码，必须先登记来源、许可证、文件、改动范围和批准记录；
   未登记时默认拒绝进入仓库。

通用图形学模式，例如全屏三角形、纹理采样、距离场、正态衰减和颜色插值，不因形式相近
而被认定为复制；判断重点是非必要的表达式结构、函数组织和实现细节是否来自同一源码。

### 1.4 Clean-room 等价实现

本项目继续开源，但实现验收采用“行为等价、表达独立”标准：

允许：

- 使用正弦、阻尼振子、指数衰减、距离场、平滑阈值、颜色插值和 FFT 频段等公开数学。
- 以截图、交互录像和状态行为作为视觉目标。
- 使用通用的全屏三角形、纹理采样、Framebuffer 和 uniform 上传模式。

不允许：

- 完整文件 hash 或大段连续代码与参考实现相同。
- 对参考代码逐行换名、拆函数、交换表达式顺序或只替换常量。
- 保留参考实现特有的函数组合、无坐标注释、异常常量序列和相同算法控制树。
- 把状态名或策略层改名后，继续运行原动画实现并声称已经独立。

每个重写文件必须满足：

1. 从本项目视觉与交互契约推导函数职责，而不是从参考源码改写。
2. 采用本项目的模块拆分、命名和数值积分/采样组织。
3. 通用数学行可以一致，非通用结构和实现段必须独立。
4. Web 与 Flutter 的视觉 golden 保持契约容差。
5. Review 能指出逐文件来源差异，不只用“数学是公理”作结论。

## 2. 公共输入

渲染器只消费一个不可变帧快照：

```text
RenderInput
├─ viewport: CSS 尺寸、devicePixelRatio、canvas 像素尺寸
├─ geometry: panel/effect 原点与尺寸、圆角、margin
├─ stateChannels: 七态导出的连续视觉通道
├─ parameters: 已解析的数值参数
├─ theme: dark | light
├─ palette: 8 个 RGB 颜色 + 8 个 alpha
├─ audio: low | mid | high，范围 0..1
├─ background: texture、尺寸、ready
└─ time: 单调秒数
```

渲染器不得读取业务 Store、React 状态、DOM 文案或工作区 section 结构。参数到 uniform
的映射只在 `src/engine/uniforms.js` 发生；shader 不拥有第二套默认参数。

## 3. 输出与颜色空间

- CPU 侧坐标单位是设备像素；`devicePixelRatio` 上限为 `2`。
- `uTime` 单位是秒，必须单调递增；单帧 `dt` 上限为 `0.05s`。
- 调色板和主题色范围是 `0..1` 的 sRGB 编码值。
- Shader 内部可以自由选择线性或感知空间计算亮度，但进入最终画布前必须回到 sRGB 编码值。
- Wave、dots 和 compose 中间纹理使用 `RGBA8`、`CLAMP_TO_EDGE`、`LINEAR`。
- Wave 和 dots 在 effect FBO 中使用预乘 alpha 混合：
  `rgb <= alpha`，blend function 为 `ONE, ONE_MINUS_SRC_ALPHA`。
- 最终 canvas 在普通模式下输出不透明画面；组件模式和透明导出模式允许圆外 alpha 为 0，
  输出为直通 alpha。

## 4. WebGL Pass 契约

固定顺序：

```text
background
  → wave ─┐
  → dots ─┴→ compose
               → glass
                 → canvas
```

| Pass | 输出目标 | Alpha | 职责 |
|---|---|---|---|
| `background` | scene | opaque | cover 采样背景，纹理未就绪时使用稳定 fallback |
| `wave` | effect | premultiplied | 最多 7 条连续语音绞丝、音频响应和主题色域 |
| `dots` | effect | premultiplied | 最多 12 个采样贡献构成的六个双点组合 |
| `compose` | scene | premultiplied over | 将 effect 限制在球体区域并合成到 scene |
| `glass` | canvas | straight | 玻璃轮廓、折射、高光、外投影、底部焦散和有机外轮廓 |

Pass 不可自行改变顺序、创建隐藏 Pass 或把某个 Pass 的职责并入 CPU。新增 Pass 必须先升级
本契约版本并更新机器可读合同。

### 4.1 Background

- 将任意纵横比背景按 cover 规则铺满 canvas。
- `uBackgroundReady = 0` 时只使用 fallback，不得出现透明闪烁。
- fallback 必须是暗色渐变，不依赖外部图片成功加载。

### 4.2 Wave

- `uResolved` 表示绞丝收束程度，`uUnresolvedScale` 表示未收束半径。
- `uStrandLaneCount ∈ [1, 7]`；上限恒定，不能按参数动态扩大循环。
- `uStrandSpectrumMix ∈ [0, 1]` 只决定使用共享主题色还是逐层调色板色。
- `uLow/uMid/uHigh` 驱动幅度、错位、填充和转向，不改变状态机。
- `uErrorAmount = 1` 时输出偏暖的错误色，但保留当前几何和音频响应。
- 输出必须随 `uLayerOpacity` 淡出，归零时不得残留可见像素。

### 4.3 Dots

- `uDotsResolved > 0` 时出现六个围绕锚点的双点组合。
- `uProgress0..5` 控制六个组合的径向展开；`uScaleStagger` 决定脉冲错峰。
- `uPairSmoothness` 和 `uSmoothness` 只影响融合软度，不得产生 NaN 或 Inf。
- `uAppear = 0` 时输出全透明。
- thinking/recognizing 视觉结束后，dots 必须能平滑回到 0。

### 4.4 Compose

- 只在 effect 矩形内采样 effect texture。
- 使用稳定的中心径向 mask，不使用灵动岛式顶部黑带。
- effect 以预乘 alpha over scene；球外背景必须保持原值。
- `uContainer = 0` 时只合成 wave/dots，不额外压暗球心。

### 4.5 Glass

- 使用 panel 坐标生成连续圆角外轮廓；`uOrganicAmount = 0` 时退化为规则圆角轮廓。
- 有机外轮廓由低频连续函数构成，不引入帧间跳变、固定花瓣或离散多边形。
- 折射从球边缘向球心连续减弱；`uRefractAmount = 0` 时采样位置不再偏移。
- 高光至少包含主光瓣和补光瓣，强度和角度来自 uniform。
- 外投影位于玻璃轮廓之外；底部焦散位于轮廓下缘，二者不能污染透明组件外部。
- `uTransparentOutside = 1` 时圆外为透明；为 `0` 时圆外显示背景。

## 5. 状态语义

七个业务状态由连续 channels 投影到 shader，不要求 shader 直接理解业务状态名。

| 状态 | wave | dots | 其他语义 |
|---|---:|---:|---|
| `idle` | 显示 | 隐藏 | 稳定呼吸 |
| `holding` | 显示 | 隐藏 | 轻微压缩 |
| `listening` | 显示 | 隐藏 | 音频驱动增强 |
| `recognizing` | 收起 | 显示 | 六点组合展开 |
| `success` | 显示 | 隐藏 | 短暂增强后回落 |
| `failed` | 显示 | 隐藏 | 暖色错误映射，限制抖动 |
| `cancelled` | 减弱 | 隐藏 | 较快淡出 |

同一状态的通道目标由状态机拥有；shader 不得自行计时切换状态。

## 6. 参数映射

- `config.js` 拥有可调参数的默认值、范围和 UI 语义。
- `uniforms.js` 拥有参数 key 到 uniform 的唯一映射。
- 参数模板只能生成参数 patch，不能选择 shader 源码。
- 所有长度参数进入 uniform 前转换为设备像素；所有比例保持在 `0..1` 或文档声明的范围。
- `visualEntityBottom` 表示球心距设备底边的 CSS 像素值，默认 `88`，范围为 `88..190`，且最终位置不超过
  canvas 高度的 `45%`。
- Shader 参数改名属于公共契约变更；必须同步 Web、Flutter、导出快照和参数模板测试。

### 6.1 Uniform 家族

| 家族 | 代表字段 | 约束 |
|---|---|---|
| frame | `uResolution`、`uTime`、`uMouse` | 分辨率必须为正数；时间单调；鼠标分量有限 |
| geometry | `uCanvasSize`、`uPanelSize`、`uPanelOrigin`、`uMarginPx`、`uCornerRadius` | 设备像素；尺寸为正；圆角不超过短边一半 |
| state | `uResolved`、`uLayerOpacity`、`uDotsResolved`、`uDotsAppear`、`uErrorAmount` | 主要连续通道为 `0..1`，状态之间的弹簧值允许短暂越界后收敛 |
| audio | `uLow`、`uMid`、`uHigh`、`uAmplitude` | 音量为 `0..1`；幅度为有限正数 |
| palette | `uPalette0..7`、`uPaletteAlpha0..7` | RGB 与 alpha 均为 `0..1`；始终提供 8 个槽 |
| glass | `uRefractAmount`、`uHeight`、`uHlAmount`、`uShadowAmount`、`uCausticAmount` | 长度为设备像素或有限比例；不得为 NaN/Inf |

`src/engine/uniforms.js` 中每个 Pass 实际提供的 uniform key，必须与该 Pass shader 声明去掉
sampler 后的集合完全一致，不能多也不能少。`pnpm run render:check` 负责执行该对称性检查。

## 7. Web 与 Flutter 一致性

### 7.1 导出的功能范围

导出物是“已验收视觉运行时组件”，不是 Studio 工作台的受限预览版。同一 accepted snapshot
导出的 Web 与 Flutter 组件必须具备相同功能集合：

- 七个公开状态。
- `dark/light` 两套主题。
- 8 个 RGB 色槽和 8 个 alpha。
- 外轮廓、玻璃高光、外投影、底部焦散。
- 1–7 层语音绞丝、主题/光谱混色、路径转向和音频响应。
- recognizing 点阵与 failed 错误反馈。
- `size`、`interactive`、音频输入和状态回调/事件。
- accepted snapshot 的全部 34 个参数。

Studio 专属能力不随组件导出：

- 参数编辑器和手风琴工作区。
- 模板创建、导入、发布和管理。
- 色彩供应管线、草稿审核和年度配色库。
- 设备预览切换、页面导航、任务草稿和导出 UI。

“简化”只允许描述 Studio 与导出组件之间的产品范围差异，不能用于解释 Flutter 少实现状态、
色板、参数、音频响应或视觉函数。Flutter 单 Pass 必须折叠 Studio 的完整 GLSL 函数和
RenderInput；Pass 数量可以不同，玻璃折射、波形、点阵、亮度层级和错误反馈语义不得不同。
如果单 Pass 无法保留必要输入或性能，应升级为多阶段或原生纹理渲染，不得降级效果。

### 7.2 WYSIWYG 一致性

Studio 预览、Web 导出和 Flutter 导出消费同一个 accepted snapshot 时，必须呈现同一个视觉作品，
不能出现“Studio 精修版”和“项目接入简版”两种结果。

硬性一致性：

- 同一主题、调色板、状态、尺寸和音频输入产生同一轮廓、主体构图、色域顺序和动态语义。
- 七态最终投影为同一 wave/dots/error 控制面。
- `level` 与 Web 的 low/mid/high 合成值对应，范围 `0..1`。
- Flutter 在 `recognizing` 时显示六点组合，在 `failed` 时映射暖色，在
  `idle/holding/listening/success/cancelled` 时显示绞丝。
- Flutter 圆外透明，不引入 Web 多通道 Pass 之外的品牌语义。
- 导出包包含 AGPL、NOTICE、Flutter 源码和可离线构建所需文件；ADD 基建不得进入导出包。

Web 导出使用 Studio 相同的五 Pass WebGL2 与状态机。在相同 viewport、DPR、状态、时间和固定
音频输入下，Studio 与 Web 导出的 canvas 必须确定性一致；允许差异仅来自截图合成和浏览器
抗锯齿实现，不允许更换算法。

Flutter 使用单通道 FragmentProgram 折叠 Studio GLSL 函数。中间纹理和 Pass 数量可以不同，
但函数、输入、色域顺序、亮度层级和玻璃语义必须相同，并通过 golden 容差：

| 指标 | Flutter vs Studio/Web |
|---|---|
| Alpha 轮廓 IoU | `>= 0.97` |
| 全图 SSIM | `>= 0.95` |
| 平均 ΔE2000 | `<= 4.0` |
| p95 ΔE2000 | `<= 8.0` |
| 主色域顺序与七态映射 | 完全一致 |

验证矩阵至少覆盖：

- 七态 × `dark/light`。
- 8 个色槽至少使用三套差异明显的调色板。
- `96 × 96`、`180 × 180` 和 `390 × 390` 画布。
- `transparent` 和 opaque 两种外部 Alpha。

抗锯齿、边缘采样和平台 Gamma 可以造成局部像素差，但不能造成轮廓形态、色相顺序、亮度层级、
玻璃特征、波纹数量或点阵结构变化。无法通过容差时，导出必须失败并指出不达标的场景。

### 7.3 参数覆盖

以下 accepted snapshot key 必须进入 Web 和 Flutter 导出：

```text
visualEntityDiameter
visualEntityBottom
margin
breathAmount
breathSpeed
pressScale
glassRefraction
glassHeight
glassOpacity
glassHighlight
glassShadow
glassCaustic
projectionSoftness
contourAmount
contourSpeed
contourAudioBoost
strandLaneCount
strandSpectrumMix
waveScale
waveAmplitude
waveThickness
waveIntensity
waveAberration
phaseSpread
pathRotation
pathRotationVariance
dotGlow
audioGain
holdMs
thinkingMs
successMs
errorMs
cancelMs
errorShake
```

`glassOpacity` 表示玻璃内部折色层的颜色混合强度，不乘最终画布 alpha。透明玻璃的透光由
refracted scene RGB 表达；内部 alpha 由轮廓形状决定，圆外才输出透明。

缺少任一 key 时导出失败，不得静默使用 Studio 默认值。允许替代值的情况只有参数定义明确声明
的 fallback，并且 Web/Flutter 必须使用相同 fallback。

导出包布局固定：

```text
add-ai-voice-visual-web.zip
├─ add-ai-voice-visual.js
├─ demo.html
├─ README.md
└─ add-ai-voice-visual-export.json

add-ai-voice-visual-flutter.zip
├─ LICENSE
├─ NOTICE.md
├─ pubspec.yaml
├─ lib/add_ai_voice_visual.dart
├─ lib/exported_config.dart
├─ shaders/add_ai_voice_visual.frag
├─ add-ai-voice-visual-export.json
├─ README.md
└─ example/
```

ZIP 内不得包含 `.add/`、`.codex/`、`node_modules/`、构建缓存、本地凭据或 ADD 派生产物。

## 8. 失败与降级

- Shader 编译或链接失败时，状态必须进入 `error`，并提供可诊断错误；不得继续以未编译程序绘制。
- WebGL2 不可用时显示明确 fallback，不抛出未处理异常。
- 背景加载失败时使用 fallback 纹理，主球体继续渲染。
- 失去 WebGL context 后必须停止提交 draw call；恢复后重新创建资源。
- NaN、Inf 和越界 uniform 必须在 CPU 边界拒绝或 clamp。

## 9. 性能预算

- 稳定帧最多 5 个 fragment pass、5 次 draw call。
- wave 最多 7 个固定 lane；dots 最多 12 个固定采样贡献和 6 个点组合。
- 禁止全分辨率像素回读、逐帧 shader 重编译和逐帧 FBO 分配。
- resize 后才允许重建 render target；参数变化只更新 uniform。
- DPR 上限 `2`，effect FBO 边长由球直径与 `EFFECT_SCALE_PX = 1.18` 决定。
- 目标设备基线使用浏览器 Performance API 记录；p95 渲染时间回归超过 `10%` 必须附原因。

## 10. 可测试性

实现必须提供以下证据：

- 机器可读合同通过 Zod 校验，Pass 顺序、目标、Alpha 和文件集合不可缺失。
- 六个 WebGL 包装和 Flutter 包装均能实际编译；Flutter shader 必须来自 Studio 函数真源，
  不能只做字符串存在检查，也不能用简化函数单独通过。
- 七态各渲染至少一帧，renderer 状态为 `ready`，无 WebGL error。
- 背景 ready/未 ready、透明/不透明、dark/light、八套调色板至少各冒烟一次。
- 相同输入、时间和尺寸下，连续两次渲染的画面差异不超过截图容差。
- 源码来源扫描不含第三方 shader 链接、项目名、衍生声明或被禁止的参考路径。
- 独立 Review 必须审阅实现来源、视觉结果和跨运行时一致性。

### 10.1 自动门禁

| Gate | 失败语义 |
|---|---|
| `pnpm run render:check` | 合同结构、公开名称、状态集合、Pass 文件、uniform 对称性或预算不一致 |
| `pnpm run architecture:check` | 分层、别名或 Zod 边界不一致 |
| `pnpm test` | 合同、状态机、参数、导出或主题行为回归 |
| `pnpm run build` | Web 单文件、Pantone 投影、Caijuehub 或导出装配失败 |
| WebGL compile smoke | 任一 shader 编译或 link 失败 |
| Flutter analyze/test/build | Dart API、FragmentProgram 资源或导出示例失败 |
| Visual smoke | 七态、明暗主题、透明/不透明或设备尺寸出现不可接受差异 |

前四个 Gate 可以本地自动执行；WebGL compile smoke 必须使用真实 WebGL2 上下文；Flutter
必须使用 FVM 固定版本；Visual smoke 需要在 Chromium/Flutter 实际渲染后截图留证。

## 11. 变更规则

- 修改 Pass 顺序、公共输入、输出 Alpha、状态语义或跨运行时能力时，契约版本递增。
- 只替换内部函数、公式或循环结构且输出语义不变时，不递增版本，但必须重跑视觉和编译测试。
- 新增视觉能力默认作为现有 Pass 的内部实现或新参数，不新增“品牌模式”分支。
- 任何来源不明确的实现不得以“看起来像原创”为由合入。

## 12. v1 验收定义

本轮 clean-room 重写完成后，以下条件同时成立才可替换现有实现：

1. 六个 WebGL shader 和 Flutter shader 均按本契约重新实现。
2. 当前已知外部实现片段不再构成任何 shader 的代码底座。
3. 来源扫描、Zod 合同、GL 编译、七态冒烟和跨运行时导出全部通过。
4. 视觉回归确认待机、聆听、理解、成功、失败、取消和 holding 均可辨识。
5. 独立 Review 明确记录“实现独立”，而不是只审阅 NOTICE 文案。
