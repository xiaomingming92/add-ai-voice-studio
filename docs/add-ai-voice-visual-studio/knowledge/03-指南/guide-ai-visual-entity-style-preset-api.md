# AI Visual Entity 风格参数模板 API 与接入指南

## 1. 目标

“外轮廓模板”和“绞丝模板”是若干底层视觉参数的快捷值，不是独立渲染策略。

本设计定义：

- 模板的内部 TypeScript API。
- 可导入、导出的 JSON v1 文件契约。
- 模板校验、冲突处理和错误模型。
- React、MobX、WebGL、Flutter 导出的接入边界。
- 文件、URL 和服务端三类模板来源的适配方式。

本设计不引入 Strategy、Command 或 Factory 类。模板解析、校验和应用均由纯函数完成。

## 2. 当前边界

```text
模板 UI
  → applyParamPatch()
  → window.VOICE_PARAMS
  → uniforms.build()
  → WebGL / Flutter shader
```

现有底层控制包括：

```text
contourAmount
contourSpeed
contourAudioBoost
strandLaneCount
strandSpectrumMix
phaseSpread
pathRotation
pathRotationVariance
waveScale
waveAmplitude
waveAberration
```

模板只生成上述参数的 patch。Shader 不知道模板名称、来源或分类。

## 3. 领域模型

```ts
type PresetScope = "outline" | "strand" | "combined";
type PresetSource = "builtin" | "imported";

interface AiVisualEntityParamPreset {
  id: string;
  version: number;
  scope: PresetScope;
  label: string;
  description?: string;
  tags?: string[];
  patch: Partial<VoiceParams>;
  source: PresetSource;
}

interface AiVisualEntityPresetDocument {
  schema: "add-ai-voice-visual-presets/v1";
  presets: AiVisualEntityPresetImport[];
}

interface AiVisualEntityPresetImport {
  id: string;
  version: number;
  scope: PresetScope;
  label: string;
  description?: string;
  tags?: string[];
  patch: Record<string, number>;
}
```

约束：

- `id` 使用 `builtin.*` 或 `user.*` 命名空间。
- 导入文件的 `id` 必须使用 `user.*`。
- `version` 是模板格式版本，初始为 `1`。
- `scope` 只决定模板显示位置，不改变 Shader 路径。
- `patch` 只能包含已知的数值参数。
- 模板不得包含颜色、主题、背景或自定义函数。

## 4. JSON v1 契约

```json
{
  "schema": "add-ai-voice-visual-presets/v1",
  "presets": [
    {
      "id": "user.round-four-spectrum",
      "version": 1,
      "scope": "combined",
      "label": "圆形四点光谱",
      "description": "标准圆形轮廓、四层固定相位、主题色卡光谱混色",
      "tags": ["round", "four-lane", "theme-aware"],
      "patch": {
        "contourAmount": 0,
        "strandLaneCount": 4,
        "strandSpectrumMix": 1,
        "phaseSpread": 0,
        "pathRotation": 0,
        "pathRotationVariance": 0
      }
    }
  ]
}
```

限制：

- 单文件最大 `256 KiB`。
- 单文件最多 `64` 个模板。
- `label` 最大 `80` 字符。
- `description` 最大 `300` 字符。
- `tags` 最多 `12` 个，每个最大 `32` 字符。
- `patch` 最多 `32` 个 key。

## 5. 内部 API

### 5.1 解析与校验

```ts
interface PresetValidationIssue {
  path: string;
  code: PresetErrorCode;
  message: string;
}

interface PresetParseResult {
  ok: boolean;
  document?: AiVisualEntityPresetDocument;
  issues: PresetValidationIssue[];
}

function parsePresetDocument(input: unknown): PresetParseResult;

function validatePresetPatch(
  patch: Record<string, number>,
  scope: PresetScope,
): PresetValidationIssue[];
```

要求：

- 校验过程无副作用。
- 文档中任意模板校验失败时，整个导入默认原子失败。
- 校验器从 `VOICE_PARAM_GROUPS` 读取 key、`min`、`max` 和 `step`，不得另建参数白名单。
- `step` 校验允许浮点误差，建议使用 `1e-9` 容差。

### 5.2 模板应用

```ts
function applyParamPreset(
  current: VoiceParams,
  preset: AiVisualEntityParamPreset,
): VoiceParams;

function applyPresetPatch(
  current: VoiceParams,
  patch: Partial<VoiceParams>,
): VoiceParams;

function isPresetActive(
  current: VoiceParams,
  preset: AiVisualEntityParamPreset,
): boolean;
```

约束：

- 输入对象不可变。
- 返回值是新对象。
- 不写 DOM、window、MobX 或存储。
- 仅实际存在的数值 key 写入结果。

## 6. PresetStore API

模板列表属于可变运行时状态，使用 MobX 内存 Store。

```ts
class PresetStore {
  readonly builtinPresets: AiVisualEntityParamPreset[];
  readonly importedPresets: AiVisualEntityParamPreset[];

  get allPresets(): AiVisualEntityParamPreset[];
  getByScope(scope: PresetScope): AiVisualEntityParamPreset[];

  importDocument(
    input: unknown,
    options?: PresetImportOptions,
  ): PresetImportResult;

  removeImportedPreset(id: string): boolean;
  clearImportedPresets(): void;
  exportImportedDocument(): AiVisualEntityPresetDocument;
  exportCurrentAsPreset(meta: CurrentPresetMetadata): AiVisualEntityPresetDocument;
}

interface PresetImportOptions {
  conflict: "reject" | "skip" | "replace-imported";
}

interface PresetImportResult {
  ok: boolean;
  importedIds: string[];
  skippedIds: string[];
  replacedIds: string[];
  issues: PresetValidationIssue[];
}
```

默认策略：

- `conflict: "reject"`。
- `importedPresets` 只存在于内存，刷新后清空。
- 不使用 `localStorage`。
- 导入成功后才一次性写入 store。

## 7. 参数作用域

`scope` 用于 UI 分组，但同时建议限制主要参数：

| scope | 建议允许的 key |
|---|---|
| `outline` | `contourAmount`, `contourSpeed`, `contourAudioBoost` |
| `strand` | `strandLaneCount`, `strandSpectrumMix`, `phaseSpread`, `pathRotation`, `pathRotationVariance`, `waveScale`, `waveAmplitude`, `waveAberration`, `waveThickness`, `waveIntensity` |
| `combined` | 以上两组 |

实际校验以 `VOICE_PARAM_GROUPS` 和分组归属为准。若后续增加参数，只需加入参数表，不在 Shader 中增加模板分支。

## 8. 错误码

```ts
type PresetErrorCode =
  | "PRESET_SCHEMA_UNSUPPORTED"
  | "PRESET_DOCUMENT_INVALID"
  | "PRESET_LIMIT_EXCEEDED"
  | "PRESET_ID_INVALID"
  | "PRESET_NAMESPACE_INVALID"
  | "PRESET_ID_CONFLICT"
  | "PRESET_SCOPE_INVALID"
  | "PRESET_LABEL_INVALID"
  | "PRESET_PATCH_EMPTY"
  | "PRESET_PATCH_TOO_LARGE"
  | "PRESET_KEY_UNKNOWN"
  | "PRESET_KEY_SCOPE_INVALID"
  | "PRESET_VALUE_NOT_NUMBER"
  | "PRESET_VALUE_OUT_OF_RANGE"
  | "PRESET_VALUE_STEP_INVALID";
```

UI 必须显示首个错误和失败总数；调试日志可保留全部 issue。

## 9. 接入方式

### 9.1 本地文件

```ts
interface PresetSourcePort {
  load(): Promise<unknown>;
}

class FilePresetSource implements PresetSourcePort {
  constructor(file: File);
  load(): Promise<unknown>;
}
```

流程：

```text
选择 JSON 文件
  → File.text()
  → JSON.parse()
  → parsePresetDocument()
  → PresetStore.importDocument()
```

### 9.2 URL

```ts
class UrlPresetSource implements PresetSourcePort {
  constructor(url: URL);
  load(): Promise<unknown>;
}
```

要求：

- 仅允许 `https:` 或同源 `http:` URL。
- 设置超时和 `Content-Type` 校验。
- 响应仍需经过同一套 JSON 校验。

### 9.3 服务端

服务端只负责分发模板文档，不参与模板解释。

建议接口：

```http
GET /api/add-ai-voice-visual/presets/v1
```

响应头和主体：

```http
Content-Type: application/json
Cache-Control: private, max-age=60
```

```json
{
  "schema": "add-ai-voice-visual-presets/v1",
  "presets": []
}
```

可选的导出接口：

```http
POST /api/add-ai-voice-visual/presets/v1
Content-Type: application/json
```

服务端必须执行与前端相同的 schema、权限、大小和参数范围校验。前端校验不能替代服务端校验。

## 10. React 接入

```text
PresetStore
  → observer(DevPanel)
  → 模板按钮
  → onApplyParamPatch(preset.patch)
  → useVoicePrototype.applyParamPatch()
  → window.VOICE_PARAMS
```

UI 分区：

- `外轮廓模板`
- `绞丝模板`
- `组合模板`

建议操作：

- `导入模板…`
- `导出当前参数`
- 用户模板删除
- 导入冲突处理

导入失败不得部分应用。应用模板后，现有参数滑杆和“当前模板”高亮必须立即同步。

## 11. ThemeStore 边界

模板系统不修改：

- App 黑白主题。
- 主题色卡。
- 自定义色槽。
- 背景图。

模板应用后，Shader 仍从当前 ThemeStore 和 palette 读取主题色。尤其 `strandSpectrumMix` 必须从主题色卡采样，不得回退到写死 RGB 光谱。

## 12. Flutter 导出

当前 Flutter 导出只携带应用后的通用参数：

```dart
exportedContourAmount
exportedStrandLaneCount
exportedStrandSpectrumMix
exportedPathRotation
exportedPathRotationVariance
exportedPhaseSpread
exportedWaveAmplitude
```

模板列表不进入 Flutter package v1。后续如需导入模板库，可单独输出：

```text
add-ai-voice-visual-presets.json
```

Flutter 端通过同一 JSON v1 校验器消费，不从 Dart 代码中复制模板定义。

## 13. 版本与兼容

- v1 只接受 `schema: "add-ai-voice-visual-presets/v1"`。
- 新增可选字段不升级 schema。
- 参数 key 删除、重命名或语义改变时升级到 `v2`。
- 未知字段默认拒绝，避免拼写错误被静默忽略。
- 后续迁移必须由显式 `migratePresetDocument()` 完成。

## 14. 安全要求

- 禁止导入 JavaScript、Shader、HTML 或表达式。
- 禁止使用 `eval`、`Function` 或动态模块。
- 禁止通过模板修改网络、设备、权限或业务状态。
- 禁止覆盖内置模板。
- 所有导入内容按不可信数据处理。
- 导入只影响内存，不自动持久化。

## 15. 验收标准

- 合法 JSON 可以原子导入并出现在对应模板组。
- 未知参数 key、非法范围、非法 step、重复 ID 均被拒绝。
- 默认冲突策略为拒绝整个导入。
- 支持 `skip` 和 `replace-imported` 显式策略。
- 应用模板后参数、滑杆、模板高亮和 Shader 同步更新。
- 切换主题色卡后，四点光谱与六点思考态仍使用主题色。
- 导入模板刷新页面后消失，不写 `localStorage`。
- 导出当前参数可再次被同一 v1 校验器导入。
- Web 和 Flutter 使用同一模板 JSON 契约。

## 16. 分阶段实现

1. 统一 `AiVisualEntityParamPreset` 类型和注册表。
2. 实现纯函数 parser、validator、apply。
3. 实现 MobX `PresetStore`。
4. 增加文件导入、导出当前参数和错误 UI。
5. 增加测试：合法导入、原子失败、冲突、范围、未知 key。
6. 再接入 URL 或服务端 provider。
