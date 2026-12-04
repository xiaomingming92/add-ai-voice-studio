# Pro Shader 工作区架构

状态：`proposed`

更新日期：`2026-12-04`

所有者：`Studio shader authoring`

## 1. 定位

Pro Shader 是 Studio Workspace 的第二种模式，不是独立页面、独立弹框或普通参数 section。

```text
[调参] [Shader Pro]
        |
        v
同一工作区 + 同一产品预览 + 同一 accepted artifact 管线
```

完整 UI/UX 见
[Pro Shader 编辑器 UI/UX 指南](../03-指南/guide-pro-shader-editor-ui.md)。

## 2. 真源与 Override

内置 Shader Project 不可变。用户编辑的是 Fork：

```text
Builtin Shader Project
  + Pro Fork
  + whitelisted function overrides
  -> module graph validation
  -> Studio WebGL / Flutter wrappers
  -> visual acceptance
  -> accepted Pro revision
```

不得直接修改生成文件、canonical shader 文件或导出模板。

### 2.1 可编辑

- palette 函数体；
- wave 贡献函数；
- dots 贡献函数；
- glass 表面/高光函数；
- organic contour 函数；
- compose 函数中的允许子函数。

### 2.2 锁定

- shader 入口和 `main()`；
- uniform/sampler 声明；
- `gl_FragCoord()` / `FlutterFragCoord()` 适配；
- FBO、Pass 和绘制顺序；
- Flutter 单 Pass 折叠代码；
- export wrapper 和 manifest。

### 2.3 开源编辑器选型

编辑器固定使用 **CodeMirror 6（MIT）**。

```text
@codemirror/state
@codemirror/view
@codemirror/language
@codemirror/commands
@codemirror/search
@codemirror/autocomplete
@codemirror/lint
@codemirror/legacy-modes
```

选择理由：

- 模块化，适合 React/Vite 按需加载；
- 比 Monaco worker 体系更适合当前单文件构建和移动端；
- lint/diagnostic/decoration API 足以承载 Shader 行列错误；
- MIT 许可，可完全本地托管；
- 不允许 CDN、遥测或远程代码加载。

GLSL 高亮可使用 CLike/Shader legacy mode 加本地扩展，但高亮不等于真实编译。最终诊断必须由
Studio WebGL compiler 和 Flutter target compiler 产生。

## 3. 状态模型

```text
idle
  -> drafting
      -> compiling
          -> invalid
          -> previewable
              -> accepted
                  -> exported
```

规则：

- `invalid` 不得覆盖最后一次可预览版本。
- `previewable` 只是草稿，不进入导出。
- `accepted` 必须生成不可变 source hash。
- 新的编辑使 accepted 状态变为 `dirty`，导出重新阻断。

## 4. 数据模型

```text
ShaderProject
  id / name / baseRevision
  modules[]
  publicAbiVersion

ShaderModule
  moduleId / stage / functionSignatures[]
  source / sourceHash

ShaderDraft
  projectId / baseRevision
  overrides[] / diagnostics[]

ShaderRevision
  draftHash / compilerVersion
  targetHashes
  acceptanceReport

AcceptedArtifact
  params + palette + shaderRevision
```

## 5. 端口

- `ShaderSourcePort`：读取模块和只读引用。
- `ShaderCompilerPort`：Studio WebGL / Flutter 双目标编译。
- `ShaderDiagnosticsPort`：语法、ABI、性能和视觉诊断。
- `ShaderPreviewPort`：把 draft revision 投影到现有预览面。
- `ShaderAcceptancePort`：生成 accepted revision。
- `ExportPort`：继续消费 accepted artifact。

端口缺失时编辑器可以只读，但不能进入伪编译或伪验收状态。

## 6. Caijuehub 策略

后续应增加 `[shader_authoring]`，至少覆盖：

- 可编辑模块/函数白名单；
- 最大源码字节数；
- 最大 override 数；
- 编译防抖和超时；
- 是否允许自定义循环；
- Web/Flutter 导出开关；
- 视觉验收阈值；
- 是否强制接受后才能导出。

具体值只能在存在消费者时新增。

## 7. 导出阻断

以下任一条件成立时禁止导出：

- 当前 draft 未编译；
- 任一目标编译失败；
- ABI/hash 不一致；
- 修改尚未接受；
- 视觉验收失败；
- 性能预算超限；
- 当前策略不允许对应目标。

## 8. 非目标

- 不把任意 GLSL 文本直接注入运行页面。
- 不允许覆盖平台包装和绘制接线。
- 不把 Pro 草稿写入普通参数预设。
- 不让 Web 和 Flutter 各自维护一套用户函数。
- 不在没有合同与验收的情况下开放接受和导出。

## 9. 实施顺序

1. 补齐作者、ABI、编译目标、验收合同。
2. 增加只读 Shader Explorer。
3. 增加函数级 Override 和热编译。
4. 增加 Diff、历史和重置。
5. 增加视觉验收与 accepted Pro revision。
6. 开放 Web/Flutter 导出。
