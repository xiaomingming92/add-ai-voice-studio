# Pro Shader 编辑器 UI/UX 指南

状态：`proposed`

对应架构：
[Pro Shader 工作区架构](../01-架构/architecture-pro-shader-workspace.md)

文本线框基准：
[Shader Pro 桌面布局](../05-参考/reference-studio-ui-wireframes.md#2-shader-pro-桌面布局)。

## 1. 入口

入口固定在 Studio 工作区标题栏：

```text
[调参] [Shader Pro]
```

不在 App 顶部导航增加 Pro 入口，不使用独立浏览器页面。

## 2. 桌面布局

![Pro Shader 桌面布局](assets/pro-shader-workspace-desktop.svg)

### 2.1 左侧模块树

默认宽度约 190px：

- Palette；
- Wave；
- Dots；
- Glass；
- Compose；
- Projection；
- Error。

模块显示三类状态：

- 可编辑；
- 有 Override；
- 锁定/只读。

`main()`、uniform ABI、平台包装和 sampler 声明放在只读区。

### 2.2 中央编辑器

- CodeMirror 6（MIT）开源编辑器；
- 只在进入 Pro 模式时动态加载；
- GLSL 语法高亮；
- 只读区域有明显背景和锁标记；
- 行列诊断；
- 函数跳转；
- 保存状态点；
- 最佳代码宽度 80–110 字符。

建议扩展：

- `@codemirror/language`：语言和折叠；
- `@codemirror/lint`：诊断 marker；
- `@codemirror/search`：查找替换；
- `@codemirror/autocomplete`：函数/ABI 补全；
- `@codemirror/legacy-modes`：GLSL/CLike 基础语法；
- 本地主题扩展：匹配 Studio 深色工作区。

禁止从 CDN 加载编辑器或模式资源。

### 2.3 右侧检查器

固定宽度约 240–280px：

- Studio WebGL 编译状态；
- Flutter FragmentProgram 编译状态；
- 编译耗时；
- ABI 指纹；
- 视觉验收状态；
- 导出门禁。

## 3. 编辑交互

### 3.1 进入 Pro

首次进入显示：

```text
当前 Shader Project：studio-render@v1
可编辑函数：12
锁定模块：platform-wrapper

[以当前版本创建 Pro Fork]
```

没有 Fork 前只能浏览，不能编辑。

### 3.2 热编译

- 停止输入 300–400ms 后编译；
- 编译期间保留上一版可用预览；
- 新编译成功后再替换；
- 新编译失败时不闪白、不清空预览。

### 3.3 诊断

诊断分四个来源：

- GLSL 语法；
- ABI/合同；
- Studio WebGL；
- Flutter 目标编译。

诊断条目应包含：

- target；
- 文件/函数；
- 行/列；
- 错误码；
- 可执行修复建议。

### 3.4 Diff

默认对比：

```text
Base revision ↔ Current draft
```

可按模块筛选。Diff 面板为底部抽屉，不替换中央编辑器。

### 3.5 重置

- 重置当前函数；
- 重置当前模块；
- 重置整个 Pro Fork。

重置破坏性操作必须二次确认。

## 4. 编译与验收状态

![Shader Pro 工作流](assets/pro-shader-workflow.svg)

状态：

| 状态 | 中央编辑器 | 预览 | 接受按钮 | 导出 |
|---|---|---|---|---|
| browsing | 只读 | base | 禁用 | 按旧 accepted |
| drafting | 可编辑 | 最近成功版本 | 禁用 | 阻断 |
| compiling | 可编辑 | 上一成功版本 | 禁用 | 阻断 |
| invalid | 可编辑 | 上一成功版本 | 禁用 | 阻断 |
| previewable | 可编辑 | draft | 可用 | 阻断 |
| validating | 可编辑 | draft | 处理中 | 阻断 |
| accepted | 可编辑 | accepted | “已接受” | 可用 |
| dirty | 可编辑 | draft | 重新可用 | 再次阻断 |

## 5. 接受 Pro Revision

点击“接受 Pro 版本”后显示确认摘要：

- Override 文件/函数数；
- source hash；
- Web/Flutter target hash；
- 编译耗时；
- 视觉验收指标；
- 与 base 的差异行数。

接受成功后：

- 生成不可变 ShaderRevision；
- 当前 accepted artifact 增加 shaderRevision；
- 导出重新可用；
- 历史面板出现该 Pro version。

## 6. 视觉验收反馈

失败时不能只说“效果不对”。

至少显示：

- 失败状态；
- 失败主题；
- 失败 palette；
- 预览截图；
- α IoU、SSIM、ΔE；
- 最优/最差帧；
- 与上次 accepted 的对比。

## 7. 小屏 Pro

- 中央编辑器全宽；
- 模块树变为左侧抽屉；
- 检查器变为底部抽屉；
- 设备预览变为右上角浮窗；
- 编译错误可以跳到对应行；
- 接受与导出固定在底部操作区。

## 8. 键盘

建议快捷键：

```text
Ctrl/Cmd + S      创建本地 draft checkpoint
Ctrl/Cmd + Enter  立即编译
Alt + ↑/↓         上一个/下一个诊断
F12               转到定义
Shift + Alt + F   格式化允许格式化的区域
Esc               关闭抽屉/诊断
```

## 9. 安全与约束提示

禁止操作应给出原因：

- “函数签名由 ABI 锁定”
- “uniform 声明由 RenderInput 合同管理”
- “Flutter 包装由生成器维护”
- “当前策略不允许自定义循环”
- “未通过视觉验收，不能接受”

## 10. 验收

- 入口位置和模式切换符合全局工作区架构；
- 只读区不可被编辑；
- 草稿、编译失败和未接受状态均阻断导出；
- Web 与 Flutter 使用同一 override 真源；
- accepted Pro revision 可追踪 source hash；
- 小屏仍能编译、定位错误和接受；
- 所有状态在 UI 上有文字，不只依赖颜色。
