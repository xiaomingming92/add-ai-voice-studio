# 配色方案库与历史版本架构

状态：`active`

冻结日期：`2026-12-04`

合同所有者：`Studio color pipeline`

## 1. 范围

本文只定义 Studio 的 8 个方案槽、方案历史、方案 JSON 导入和导出命名之间的数据边界。

```text
方案槽位 = 一个工作位置
一套方案 = 8 个 RGB 色槽 + 8 个 alpha
8 个槽位 = 8 套独立方案的轮播工作集
历史版本 = 被覆盖或重新命名后保留的不可变方案
Shader = 只接收当前一套 8 色
```

模板草稿、方案槽和历史版本不是同一概念：

| 概念 | 生命周期 | 用途 |
|---|---|---|
| 模板草稿 | `draft -> reviewed -> published` | 引入标准模板 |
| 当前方案槽 | `slotIndex = 0..7` | Studio 工作集与 Shader 轮播 |
| 历史版本 | 不可变，可恢复 | 回滚、重新命名和文件导入 |

## 2. 不变量

1. 当前方案和归档方案使用同一快照结构。
2. 一个槽位最多有一个当前版本。
3. 覆盖槽位必须先把旧版本归档，再创建新版本。
4. 历史版本不得原地修改颜色。
5. Shader 不读取历史列表，只读取当前方案的 8 色。
6. 历史方案恢复必须由用户明确选择目标槽位。
7. 覆盖非空槽位必须二次确认。
8. 文件导入必须先经过 Zod 校验。
9. 方案库不使用 `localStorage`。
10. 导出包不包含 Studio 历史列表和槽位 UI 状态。

## 3. 数据模型

### 3.1 Prisma 模型

`StudioPaletteScheme`：

- `id`：版本唯一 id；
- `schemeKey`：稳定方案谱系；
- `slotIndex`：`0..7` 表示当前槽，`null` 表示归档；
- `name`、`description`、`sourcePaletteId`、`year`、`theme`；
- `createdAt`、`updatedAt`；
- 关联 8 条 `StudioPaletteSchemeColor`。

SQLite 唯一索引允许槽位 id 为空的多条历史记录并存，同时保证当前槽位唯一。

### 3.2 覆盖事务

```text
transaction:
  archive current revision (slotIndex = null)
  create new revision
  insert exactly 8 color rows
```

事务失败时旧当前版本必须仍然可读。

### 3.3 ORM 与迁移

```text
Prisma schema
  -> Atlas migrate diff
  -> prisma/atlas-migrations/*.sql
  -> Prisma Client + better-sqlite3 adapter
  -> data/pantone/pantone.sqlite
```

- 禁止 `prisma db push`。
- Prisma schema 是期望状态。
- Atlas migration 是唯一表结构变更入口。
- 当前与历史查询必须读取完整 8 色。

### 3.4 Caijuehub 策略来源

方案库运行参数来自 `src/caijuehub/voice-visual-rules.toml` 的 `[palette]`：

```text
voice-visual-rules.toml
  -> pnpm caijue:generate
  -> voice-visual-decisions.ts
  -> palette-policy.ts Zod 校验
  -> Store / API / ThemeBridge / GUI
```

当前策略包括：

- 槽位数量；
- 历史读取上限；
- 自动轮播最小槽数和间隔；
- 色板过渡时长；
- 覆盖是否二次确认；
- 导入最大文件、名称、说明、主题和 kind。

代码不得重新定义第二套常量。策略字段只有在存在真实消费者时才能新增。

## 4. 服务端与 GUI 边界

### 4.1 API

```text
GET    /api/studio-palettes
POST   /api/studio-palettes
PUT    /api/studio-palettes/:id
DELETE /api/studio-palettes/:id
```

`GET` 返回：

```json
{
  "schemes": ["当前槽位版本"],
  "history": ["当前与归档版本，按时间倒序"]
}
```

`POST` 和 `PUT` 都产生新 revision，不原地改写历史。

### 4.2 GUI

“配色模板”区域提供独立“历史方案”入口。历史弹框负责：

- 搜索与主题筛选；
- 当前/归档状态；
- 8 色预览；
- 目标槽位选择；
- 覆盖二次确认；
- JSON 文件或文本导入；
- JSON 模板下载；
- 历史方案恢复。

模板选择器只处理标准模板，历史 GUI 只处理完整方案，两者不共享队列语义。

## 5. 导入与 Shader

### 5.1 导入合同

首选合同：

```json
{
  "contractVersion": 1,
  "kind": "add-ai-voice-visual.palette-scheme",
  "schemeKey": "optional",
  "name": "方案名",
  "description": "方案说明",
  "sourcePaletteId": "基础模板 id",
  "theme": "light",
  "palette": {
    "colors": ["恰好 8 项"],
    "dark": ["8 RGB"],
    "light": ["8 RGB"],
    "darkAlpha": ["8 alpha"],
    "lightAlpha": ["8 alpha"]
  }
}
```

兼容 Studio 历史项 JSON、Studio 导出快照和裸 `VoicePalette`。文件上限为 256 KB。

### 5.2 Shader 轮播

- 少于 2 个非空槽时禁用自动轮播。
- 默认轮播间隔为 6500 ms。
- 方案切换时在 uniform 层做 1450 ms smoothstep 插值。
- 不新增第二套轮播 Shader。
- `engine/compat.ts` 保存上一套色板，`engine/uniforms.js` 输出过渡色值。

### 5.3 导出

导出命名先写入方案库，再冻结 accepted palette 快照。导出包只携带当前 8 色、alpha、theme 和
palette 元数据，不携带历史列表。

## 6. 代码归属

```text
server/studio-palette-db.ts                         Prisma 事务与版本查询
server/studio-palette-api.ts                        HTTP/Zod 边界
src/color-pipeline/studio-palette-scheme.ts         合同与导入解析
src/color-pipeline/palette-scheme-store.ts          当前槽、历史、轮播、导入
src/features/.../PaletteSchemeLibrary.tsx           历史/导入 GUI
src/engine/compat.ts + src/engine/uniforms.js       色板过渡
prisma/schema.prisma                                schema 真源
atlas.hcl                                           Atlas external schema
```

## 7. 验收

- `pnpm db:diff` 无漂移。
- `pnpm db:status` 为 `OK`。
- 覆盖槽位后旧方案变为 `slotIndex = null`。
- 历史恢复后旧归档仍可再次选择。
- JSON 模板下载后能原样上传并通过校验。
- 非空槽覆盖必须二次确认。
- 方案切换能让 Shader 使用新 8 色并平滑过渡。
