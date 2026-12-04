# 渲染真源与平台目标架构

状态：`active`

冻结日期：`2026-12-04`

合同所有者：`Studio render runtime`

关联文档：

- [渲染实现契约](../02-规范/contract-render-implementation.md)
- [导出工作流六件套架构](architecture-export-workflow.md)

## 1. 架构决策

Studio 当前使用的 shader 函数是视觉效果的唯一真源。

这里的“Studio shader 函数”包括 wave、dots、palette、contour、glass、projection 和 error
反馈等视觉效果数学，不是 React、WebGL 连接代码或导出器。

Web 与 Flutter 都是该真源的目标包装，不拥有独立的视觉效果实现。

```text
Studio shader 函数
        |
        | 机械抽取，不改变公式、常量、循环次数和视觉语义
        v
平台中立 GLSL 函数片段
        |
        +----------------------+
        |                      |
        v                      v
WebGL 包装                 Flutter 包装
保留五 Pass                折叠为单 Pass
        |                      |
        +----------+-----------+
                   |
                   v
              固定输入视觉验收
```

“共享 GLSL 核心”不是第二套实现，也不是与 Studio 函数并列的另一个真源。它只是 Studio 函数
去掉平台入口、Framebuffer、纹理声明和绘制接线后的可复用投影。

视觉验收不是第三种渲染方案，而是两个包装必须通过的验收门禁。

## 2. 职责边界

### 2.1 Studio shader 函数

唯一拥有：

- 波形、点阵、轮廓和错误反馈的数学；
- 调色板选择、色槽顺序、alpha 和亮度压缩；
- 玻璃折射、外投影、焦散和高光；
- 七态在 shader 内的视觉映射。

### 2.2 平台包装

只允许拥有：

- Shader 方言入口和版本声明；
- `gl_FragCoord` 与 `FlutterFragCoord()` 等坐标 API 适配；
- uniform、sampler 和输出变量声明；
- WebGL FBO/Pass 接线；
- Flutter 单 Pass 的合成折叠；
- entity 自身内部体、玻璃表面和透明边缘的组合。

平台包装不得拥有独立的简化版效果函数。

### 2.3 RenderInput

Web 与 Flutter 必须消费同一语义的 `RenderInput`：

- viewport 和 geometry；
- 七态视觉通道；
- 34 个已验收参数；
- dark/light 主题；
- 8 个 RGB 色槽和 8 个 alpha；
- 音频输入；
- 单调时间。

Studio 预览所在的页面背景只是工作台上下文，不属于导出 entity。Flutter/Android 导出物必须
自包含内部体、玻璃、wave、dots 和轮廓；宿主只负责位置、尺寸、主题和摆放，不提供背景纹理。

## 3. 单 Pass 的等价条件

Pass 数量是渲染图实现细节，不是产品能力。

Flutter 可以把 Studio 的多 Pass 语义折叠为一个 FragmentProgram，但必须同时满足：

1. 调用的是 Studio 的完整函数，不是重新概括后的近似函数。
2. wave、dots、palette、contour、glass 和 error 的参数语义保持不变。
3. entity 内部体、玻璃表面和透明边缘由 shader 自己生成，不依赖宿主背景 sampler。
4. 多 Pass 产生中间纹理时，折叠只允许作为量化、过滤和精度差异来源，不得用于改变轮廓、色域顺序、亮度层级、
   波纹数量或点阵结构。
5. 七态、dark/light、透明/不透明和 DPR 上限与 Studio 使用相同输入语义。

允许的机械适配包括：

- 合并 shader 入口；
- 替换坐标和输出内置变量；
- 将 WebGL sampler/Pass 参数改为 Flutter uniform 或 entity 内部纹理；
- 将平台不支持的布尔、无符号或数组写法机械改写为等价表达；
- 通过生成器把多个 GLSL 函数片段拼入一个文件。

禁止的“适配”包括：

- 用手写正弦线替代完整 wave 的 band/glow/falloff；
- 因为宿主没有背景纹理就裁掉完整 wave、dots、glass 或 entity 内部体；
- 减少 dots 的采样贡献或改变点阵结构；
- 删除色槽、alpha、状态或音频响应；
- 把“单 Pass”“性能优化”或“Flutter 平台差异”作为降低视觉语义的理由。

如果完整函数无法在一个 Flutter Pass 内达到性能要求，应升级包装方案，例如拆成 Flutter
多阶段合成或使用原生纹理渲染。升级的是渲染图，不是效果函数。

## 4. 平台目标

### 4.1 Android 原生 Flutter

当前 `robot-control-flutter` 是 Android 首发工程，默认目标为：

```text
Flutter Widget
  -> FragmentProgram
  -> Studio GLSL 函数单 Pass 折叠
  -> 自包含 entity 内部体与玻璃
```

`HtmlElementView` 不适用于 Android 原生 Flutter。

CanvasKit 和 Skwasm 是 Flutter Web 引擎的 Widget 渲染后端，不是可供 Android Flutter Shader
使用的 WebGL API。

### 4.2 Flutter Web

Flutter Web 如需复用 Studio 的原始 WebGL 五 Pass，使用 `HtmlElementView` 承载独立
`<canvas>`，通过 JS Interop 驱动同一 WebGL 包装。

该路径不进入 Android 第一版的默认实现，也不替代原生 Flutter 的 `FragmentProgram`。

### 4.3 原生纹理后备

以下情况才允许使用原生纹理插件或平台渲染器：

- 完整单 Pass 在目标设备持续超过性能预算且无法通过等价拆分解决；
- Flutter Shader API 无法表达必要的跨像素依赖。

触发后备方案时必须保留 Studio 函数和 `RenderInput` 语义。不得切换到低功能版本。

## 5. 真源一致性

- Studio GLSL 函数只维护一份逻辑真源。
- Flutter 文件由该真源生成或由其平台中立片段拼接；不得手工维护第二份效果公式。
- Web 导出继续拥有五 Pass 渲染图，但只能用平台包装和绘制接线，不能更改 Studio 函数。
- Flutter 单 Pass 允许重新组织函数调用顺序和中间结果，但最终输出必须等价。
- 任何新增视觉效果先进入 Studio 函数真源，再由两个目标生成包装；禁止只改 Flutter 端。

## 6. 验收

视觉验收使用冻结输入：

- 固定 mode、theme、palette、size、level、time 和 DPR；
- 七态 × dark/light；
- 至少三套差异明显的调色板；
- 由 Studio、Web 导出和 Flutter 各自实际渲染；
- 按 Rendering Contract 的 Alpha IoU、SSIM 和 ΔE 阈值判断。

验收还要回答：

- Flutter 包装是否调用了全部 Studio 函数；
- entity 内部体、玻璃、wave、dots 和错误反馈是否完整且自包含；
- 是否存在手写的第二套 wave、dots、palette 或 glass 公式；
- 如果未达阈值，失败原因是精度/过滤差异，还是函数、输入或 Pass 折叠语义不同；
- 原生设备的首帧、持续帧和内存是否有真实测量证据。

视觉不通过时导出必须失败，不得以“Flutter 单 Pass 架构不同”放行。

## 7. 当前实现判定

Flutter 导出实现必须自包含 entity 本体，不接收宿主背景。Web 工作台中的页面背景、容器和
设备壳不得被解释为 Flutter 组件的必需输入。

Flutter Shader 是否合规，判定依据是完整 Studio 函数、entity 内部体和透明边缘是否保留，
而不是它是否采样宿主页面。

