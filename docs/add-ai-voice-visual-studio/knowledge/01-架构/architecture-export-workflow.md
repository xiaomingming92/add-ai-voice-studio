# 导出工作流六件套架构

## 目标

导出不是“点击按钮生成 ZIP”，而是一条以 accepted artifact 为唯一输入、经过策略裁决和预检后，
生成可验证 Web/Flutter 包的完整工作流。

导出命名、方案快照和历史版本的边界见
[配色方案库与历史版本架构](architecture-palette-scheme-library.md)。

## 业务模型

### 事实

- `AcceptedArtifactRevision`：唯一允许导出的业务事实。
- `ExportRequest`：对某个 accepted revision 和目标平台的不可变导出请求。
- `ExportPlan`：预检后确定的 manifest、文件树和 builder。
- `ExportPackage`：已构建的 archive entries、ZIP bytes 和 receipt。
- `ExportReceipt`：目标、文件名、artifact revision、entry 数、ZIP 字节数和 manifest 摘要。

### 生命周期

```text
idle
  -> preflight
      -> blocked
      -> planned
          -> building
              -> ready
              -> failed
```

`blocked`、`failed` 不生成可下载文件。只有 `ready` 可以触发下载。

### 不变量

- 没有 accepted artifact 不得预检或导出。
- target 必须同时被插件 capability 和 Caijuehub 策略允许。
- 导出 snapshot 必须包含契约要求的全部 34 个参数和 dark/light 两套 RGBA。
- Studio 专属能力不得进入包 manifest 的 runtime capability。
- 同一输入和目标生成相同 entry 顺序、manifest 内容和文件名。
- 部分构建失败时不得下载半成品。

## 交互模型

1. 用户先接受当前预设，产生 accepted artifact。
2. 点击导出目标时，必须先通过命名弹框保存当前方案名称和说明。
3. 方案命名写入 Studio 方案历史，并生成新的命名 palette 快照。
4. 命名快照重新发布 accepted artifact，随后执行 preflight。
5. 工作区展示 Web/Flutter 两个目标；不可用目标显示原因。
6. 构建期间显示 `building`，按钮不可重复触发。
7. 成功后下载一次并显示 receipt；失败显示稳定错误码，不下载空包。
8. 导出状态只保存在内存，不写 localStorage。

## 数据模型

```text
AcceptedArtifactRevision
  -> artifactToExportSnapshot()
  -> ExportSnapshot
      -> ExportPackageManifest
      -> ExportArchiveEntry[]
      -> ExportArchive
      -> ZIP bytes
      -> ExportReceipt
```

外部文件 `add-ai-voice-visual-export.json` 必须包含：

- manifest format/version、target、runtime architecture。
- public API。
- supported capabilities。
- excluded Studio capabilities。
- 34 个参数 key。
- theme、palette id 和完整 snapshot。

所有外部边界由 Zod 校验。

方案槽、历史版本和导出命名的数据边界见
[渲染真源与平台目标架构](architecture-render-source-and-platform-targets.md)，操作步骤见
[配色模板与自定义覆盖接入指南](../03-指南/guide-color-template-integration.md)。导出只冻结
当前命名快照，不把历史列表、槽位 UI 或其他 Studio-only 方案元数据写入运行时包。

## 控制函数

| 控制函数 | 类型 | 输入 | 输出 |
|---|---|---|---|
| `resolveExportPolicy` | pure-decision | Caijuehub policy + plugin capabilities | allowed targets |
| `artifactToExportSnapshot` | pure-decision | accepted artifact | snapshot 或错误码 |
| `preflightExport` | pure-decision | snapshot + target + policy | plan、blocked、invalid |
| `buildExportArchive` | key-algorithm | plan + snapshot | archive |
| `verifyExportArchive` | pure-decision | archive + plan | verified 或错误 |
| `downloadExportArchive` | IO-port | verified archive | browser download |

## 策略裁决

Caijuehub 负责：

- `allowed_targets = ["web", "flutter"]`
- export capability 集合
- Studio-only capability 排除项
- parameter key 覆盖要求
- 公共包身份与 runtime architecture

具体文件生成不在 Caijuehub。策略决定“允许什么”，算法决定“怎样生成”。

## 关键算法

### Manifest

由公共合同、target 和 snapshot 计算。不使用 UI 文案或 DOM 状态。

### Web bundle

- 先注入背景、animation policy、compatibility snapshot，再装载各 IIFE。
- 注册 `<add-ai-voice-visual>`。
- 文件固定为四个：JS、demo、README、export JSON。

### Flutter package

- 固定 package id、library、Widget、enum 和 shader 路径。
- Flutter shader 必须由 [Studio GLSL 真源](architecture-render-source-and-platform-targets.md)
  的平台中立函数片段生成，或由同一批函数折叠为单 Pass；不得维护简化版第二套效果公式。
- 单 Pass 是渲染图折叠，不是功能降级。背景、wave、dots、palette、contour、glass 和 error
  语义必须与 Studio 一致。
- 生成 34 参数 style 与 dark/light 两套 RGBA。
- 包含 LICENSE、NOTICE、example 和图标；排除 ADD 基建。

### ZIP

- entry 顺序稳定。
- 拒绝空路径、绝对路径、`..` 和重复 entry。
- 使用固定 ZIP timestamp，避免同一输入产生无意义字节差异。

## 代码职责

```text
src/export/
├─ export-model.ts       业务对象、生命周期和状态转移
├─ export-schema.ts      Zod 边界
├─ export-policy.ts      Caijuehub + plugin capability 裁决
├─ export-preflight.ts   artifact -> snapshot -> plan
├─ export-session.ts     UI 交互状态
├─ archive.ts            ZIP 编解码
├─ exporter.ts           组合根：preflight -> build -> verify -> download
└─ targets/
   ├─ web.ts             Web manifest 和 bundle algorithm
   └─ flutter.ts         Flutter manifest 和 package algorithm
```

`exporter.ts` 只能编排，不拥有参数表、manifest 规则、颜色算法或文件内容。

## 验收

- 未接受 artifact 时两个目标都不能产生下载。
- 策略不允许的 target 在 preflight 阻断。
- 缺少任一参数或 palette 通道时导出失败。
- 真实 ZIP 文件树与 manifest 一致。
- Web ZIP 可在浏览器运行七态。
- Flutter ZIP 可从解压目录完成 pub get、analyze、test、Web/Android build。
- `robot-control-flutter` 通过 path dependency 成功使用导出包。
- ZIP 内不包含 `.add/`、`.codex/`、本地凭据、构建缓存或旧 Orb 命名。
