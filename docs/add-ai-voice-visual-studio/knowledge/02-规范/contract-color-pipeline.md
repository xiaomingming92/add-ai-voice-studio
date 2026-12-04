# 配色管道契约

## 边界

PANTONE、Adobe Color、RAL、CSS Color、Brand 与 Custom 都是 `ColorSourceId`，不是渲染器的领域概念。

```text
ColorSourceAdapter
  -> PaletteDraft contract v1
  -> 人工审核
  -> Published PaletteTemplate
  -> ResolvedPalette（8 个 RGBA 槽）
  -> ThemeBridge / WebGL / Flutter
```

## 草稿导入契约

拉取脚本和 UI 导入共用 `paletteDraftInputSchema`，由 Zod 在边界校验。

- `contractVersion`: 固定为 `1`
- `sourceId`: `pantone | adobe | ral | css | brand | custom`
- `scope`: 公司/项目作用域
- `year`: 1990–2100 的整数
- `label`: 模板名称
- `description`: 可选说明
- `colors`: 必须恰好 8 个
- `colors[].rgba`: 四个 0–1 数值，顺序为 R/G/B/A

草稿生成：

```bash
pnpm color:draft --url https://example.com/color-catalog.json
pnpm color:draft --input ./raw-catalog.json
```

脚本只写入 `palette-drafts/*.draft.json`，不能直接修改模板库。

本地与在线两种方式：

```bash
# 本地文件
pnpm color:draft --input ./brand-palette.json

# 在线更新
pnpm color:draft --url https://example.com/catalog.json \
  --company acme --project farm-console
```

在线脚本输出到 `palette-drafts/<companyId>/<projectId>/`，仍须在 GUI 中
人工审核和发布。

每个管道也可以使用自己的拉取工具。在 manifest 中声明命令，工具只需向
stdout 输出单模板或模板集合：

```bash
pnpm color:pull --manifest ./config/color-sources.json
```

命令统一经 Zod 校验，失败时不会生成草稿，更不会发布。

## 生命周期

```text
draft -> reviewed -> published
   ^         |
   └---------┘ 退回修改
```

- `draft`: 脚本或导入生成，可修改。
- `reviewed`: 人工确认颜色、来源、年份和授权信息。
- `published`: 已进入模板库，可被主题选择并进入渲染及导出。

## 运行时边界

渲染器只消费 8 个 RGB 槽及其 alpha 数组，不读取供应商元数据。导出快照保留最终 RGBA 和模板来源，便于复现。

## 模板草稿与方案库分离

本文的 `draft -> reviewed -> published` 只描述“模板草稿进入标准模板库”的生命周期。
Studio 当前 8 个方案槽、覆盖后的历史版本和方案 JSON 导入属于另一条数据链：

```text
Published Template / Imported Scheme / History Revision
                    -> 方案槽位
                    -> ResolvedPalette
                    -> Shader / Export
```

- 方案槽不经过草稿审核生命周期。
- 方案槽覆盖不能原地销毁旧版本，必须归档为历史 revision。
- 方案槽和历史版本由 Prisma Client 持久化，表结构由 Atlas migration 管理。
- 模板草稿管理 GUI 与“配色历史方案”GUI 不共享队列或状态语义。

数据与渲染边界见
[配色方案库与历史版本架构](../01-架构/architecture-palette-scheme-library.md) 和
[渲染真源与平台目标架构](../01-架构/architecture-render-source-and-platform-targets.md)，
UI 操作与导入步骤见
[配色模板与自定义覆盖接入指南](../03-指南/guide-color-template-integration.md)。

## 数据接入约束

- 正式 PANTONE 或其他品牌目录必须来自获得许可的数据源。
- 不得提交完整第三方色卡数据库或凭据。
- `COLOR_SOURCE_TOKEN` 只从运行环境读取。
- 当前内置 PANTONE 数据是静态示例目录，不代表实时官方数据。
