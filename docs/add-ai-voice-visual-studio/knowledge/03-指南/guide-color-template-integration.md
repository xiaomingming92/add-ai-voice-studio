# 配色模板与自定义覆盖接入指南

## 1. 目标

配色模板和自定义色槽必须分成两个产品层：

```text
配色模板：选择一套完整的标准色板
高级自定义：在已选模板上覆盖单个色槽
```

模板选择不是高级功能，自定义覆盖也不是模板本身。两者在数据、UI 和导出中必须保持可区分。

## 2. 三层数据模型

### 2.1 ColorTemplate

不可变的基础模板：

```ts
interface ColorTemplate {
  id: string;
  version: number;
  year: number;
  label: string;
  source: string;
  colors: PaletteColor[];
  sourceType: "builtin" | "imported";
}
```

约束：

- 模板颜色不可原地修改。
- 模板 ID 在模板库中唯一。
- 内置模板使用 `builtin.*`，导入模板使用 `user.*`。
- 模板不携带 DOM、组件或函数。

### 2.2 ColorOverrides

用户对当前模板的覆盖：

```ts
interface ColorOverrides {
  templateId: string;
  colors: Array<string | null>;
  revision: number;
}
```

约束：

- 最多 8 个色槽。
- 空值表示继续使用模板颜色。
- 覆盖必须绑定 `templateId`。
- 切换模板时默认清空旧覆盖。

### 2.3 ResolvedPalette

渲染和导出唯一消费的最终色板：

```ts
function resolvePalette(
  template: ColorTemplate,
  overrides: ColorOverrides,
): ResolvedPalette;
```

`ResolvedPalette` 是派生数据，不反向修改模板或覆盖状态。

## 3. ThemeStore API

当前 MobX `ThemeStore` 提供以下语义：

```ts
get basePalette(): VoicePalette;                 // 当前基础模板
get palette(): VoicePalette;                     // 模板 + 覆盖后的结果
get hasCustomColorOverrides(): boolean;

setPalette(templateId: string): void;             // 选择模板并清空覆盖
setAiVisualEntityColor(index: number, hex: string): void;    // 写入单个覆盖
clearCustomColors(): void;                        // 回到模板原色
```

不允许：

- 覆盖直接写入基础模板。
- `basePalette` 与 `palette` 混用。
- 切换模板后继续复用旧模板的覆盖。
- 把最终色板持久化到 `localStorage`。

## 4. UI 分层

### 4.1 配色模板

独立组件：

```text
ColorTemplateSection
  ├─ 年份选择
  ├─ 官方配色选择
  ├─ 模板来源
  └─ 8 色只读预览
```

职责：

- 只负责模板选择和模板预览。
- 不出现推荐色、自由取色器和可编辑色槽。

### 4.2 高级自定义

独立组件：

```text
AdvancedColorSection
  ├─ 是否覆盖模板的状态
  ├─ 官方推荐色
  ├─ 8 个可编辑色槽
  ├─ 系统取色器
  └─ 清除自定义覆盖
```

职责：

- 只负责覆盖当前模板。
- 不负责模板选择和年份分类。
- 默认折叠；存在覆盖时自动展开。

### 4.3 DevPanel

`DevPanel` 只做组装：

```text
Theme mode
→ AiVisualEntity visual parameter shortcuts
→ ColorTemplateSection
→ AdvancedColorSection
→ Export actions
→ State preview
→ Numeric parameter groups
```

## 5. 数据流

```text
选择模板
  → ThemeStore.paletteId
  → 清空 ColorOverrides
  → basePalette
  → resolvePalette()
  → ThemeBridge
  → WebGL / Flutter
```

```text
编辑色槽
  → ThemeStore.setAiVisualEntityColor()
  → ColorOverrides
  → basePalette + overrides
  → ResolvedPalette
  → ThemeBridge
```

## 6. 视觉参数模板关系

配色模板和 [AiVisualEntity 参数模板](./guide-ai-visual-entity-style-preset-api.md) 是两套独立模板：

| 类型 | 控制内容 | 示例 |
|---|---|---|
| 配色模板 | 8 个基础色槽 | Pantone 年度配色 |
| 参数模板 | 外轮廓、绞丝、相位和路径 | 圆形轮廓、四点光谱 |
| 高级自定义 | 单色槽覆盖 | 修改槽 1 为自定义红色 |

组合方式：

```text
配色模板
+ 可选颜色覆盖
+ 参数模板
→ 最终视觉配方
```

不得把配色模板做成参数模板中的颜色 patch。两者版本和导入策略独立。

## 7. 导入契约

配色模板可复用模板导入体系，但使用独立 schema：

```json
{
  "schema": "add-ai-voice-visual-color-templates/v1",
  "templates": [
    {
      "id": "user.agri-morning",
      "version": 1,
      "year": 2026,
      "label": "农田晨雾",
      "source": "project preset",
      "colors": [
        { "name": "Mist", "hex": "#D9E3DA" },
        { "name": "Leaf", "hex": "#6E8F68" }
      ]
    }
  ]
}
```

校验要求：

- 必须提供恰好 8 个有效 `#RRGGBB` 色值。
- 导入 ID 必须使用 `user.*`。
- 不得覆盖 `builtin.*`。
- 颜色名称、来源和 label 均有长度限制。
- 导入模板只进入内存，不写 `localStorage`。

这里的“导入模板”指进入模板草稿体系。若目标是保存一套可直接用于 Shader 和导出的完整方案，
应使用“配色历史方案”导入合同，不要把历史方案伪装成模板草稿。完整方案会持久化到 Prisma
数据库，并支持槽位覆盖归档和恢复。

架构与持久化边界见
[配色方案库与历史版本架构](../01-架构/architecture-palette-scheme-library.md) 和
[渲染真源与平台目标架构](../01-架构/architecture-render-source-and-platform-targets.md)，
导出一致性见 [导出工作流六件套架构](../01-架构/architecture-export-workflow.md)。

## 8. Flutter 导出

Flutter 导出消费 `ResolvedPalette`，因此：

- 基础模板效果可导出。
- 高级自定义覆盖也可导出。
- 模板 ID 和覆盖来源写入 `add-ai-voice-visual-export.json`，方便追踪。
- Shader 只接收最终 8 个 RGB 色值。

## 9. 验收标准

- 配色模板区域不出现可编辑色槽。
- 高级自定义区域不出现年份和模板选择。
- 选择新模板会清空旧的自定义覆盖。
- 修改色槽不会修改 `basePalette`。
- 清除覆盖后恢复当前模板原色。
- 四点光谱和六点思考态在模板切换后读取新色板。
- Web 与 Flutter 导出均使用同一个 `ResolvedPalette`。

## 10. 方案槽、历史方案与轮播

当前 Studio 在模板选择器之外还维护 8 个方案槽。它们不是 64 色数组，而是 8 套独立方案的工作集：

```text
模板 / 历史方案 / 导入 JSON
        -> 目标方案槽
        -> 当前 ResolvedPalette
        -> ThemeBridge
        -> Shader
```

### 10.1 UI 边界

```text
配色方案轮播
  ├─ 8 个方案槽
  ├─ 横向滚动与左右箭头
  ├─ Shader 自动轮播开关
  ├─ 空槽加号
  ├─ 已填充槽切换图标
  └─ 历史方案入口
```

“历史方案”弹框负责：

- 搜索和主题筛选；
- 当前/归档状态；
- 8 色预览；
- 目标槽位选择；
- 覆盖二次确认；
- JSON 文件或文本导入；
- 模板 JSON 下载；
- 历史方案恢复。

### 10.2 历史持久化

- 当前槽位为 `slotIndex = 0..7`。
- 被覆盖或旧命名版本变为 `slotIndex = null`。
- 所有版本通过 Prisma Client 写入 better-sqlite。
- Atlas 负责 schema diff 和版本化迁移。
- 历史恢复会创建新的当前版本，而不是复活并原地修改归档行。

### 10.3 Shader 轮播

- 自动轮播只遍历非空槽；最小槽数和间隔由 Caijuehub `[palette]` 提供。
- 当前方案切换后，uniform 层执行 Caijuehub 配置的色板插值时长。
- Shader 始终接收当前 8 色，不接收历史列表。
- 自动轮播和手动切换复用同一个 `ThemeStore` 和 `ThemeBridge`。

### 10.4 与导出

导出命名会先把当前方案写入历史，再冻结 accepted snapshot。导出包只包含当前 8 色和 theme，
不包含 Studio 历史列表或 8 槽工作集。
