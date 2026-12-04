# 色彩供应管线开发指南

配色管道不是直接写进 UI 或 Store。每个外部供应源实现
`ColorSourceAdapter`，然后注册到 `ColorSourceRegistry`。

## 文件职责

```text
src/
├─ color-sources/
│  ├─ types.ts                         Adapter 与拉取上下文契约
│  ├─ registry.ts                      Adapter 注册和调用入口
│  ├─ registerBuiltInColorSources.ts   内置适配器的唯一装配点
│  └─ adapters/                        新增供应商适配器目录
├─ color-pipeline/
│  ├─ contracts.ts                     输入模型与 Zod 校验
│  └─ palette-pipeline-store.ts        生命周期、审核和发布
└─ features/devtools/components/color/ 配色模板与自定义管理界面
```

详细输入输出契约见
[contract-color-pipeline.md](../02-规范/contract-color-pipeline.md)，模板与主题
接入方式见 [guide-color-template-integration.md](./guide-color-template-integration.md)。

## 新增步骤

1. 在 `src/app/types.ts` 的 `ColorSourceId` 增加稳定 id。
2. 在 `src/color-pipeline/contracts.ts` 增加 `ColorSourceDescriptor`。
3. 把同一个 id 加入 `paletteDraftInputSchema.sourceId` 枚举。
4. 新建 `src/color-sources/adapters/<source>.ts`，实现 `ColorSourceAdapter`。
5. 在 `src/color-sources/registerBuiltInColorSources.ts` 中注册真实适配器，替换该来源的
   `UnconfiguredColorSourceAdapter`。
6. 添加契约测试，至少覆盖成功响应、HTTP 失败和 Zod 拒绝。

## 自定义拉取工具

拉取逻辑不限定技术栈。命令、SDK、内部服务或本地脚本都可以，只要把单模板
或 `paletteDraftResponseSchema` 结构写到 stdout：

```json
{
  "contractVersion": 1,
  "pipelines": [
    {
      "name": "acme-brand-colors",
      "sourceId": "brand",
      "scope": {
        "companyId": "acme",
        "projectId": "farm-console"
      },
      "command": ["node", "tools/pull-acme-colors.mjs"],
      "cwd": ".",
      "timeoutMs": 120000
    }
  ]
}
```

运行：

```bash
pnpm color:pull --manifest ./config/color-sources.json
pnpm color:pull --manifest ./config/color-sources.json --pipeline acme-brand-colors
```

`pull-pipelines.ts` 不经过 shell，不自动发布，并为命令设置超时和 4 MiB stdout 上限。
命令失败、输出不符合 Zod 契约或超时都会阻止生成草稿。

## Adapter 契约

```ts
import type { ColorSourceDescriptor } from "@/color-pipeline/contracts";

export interface ColorSourceAdapter {
  readonly descriptor: ColorSourceDescriptor;
  pull(context: ColorSourcePullContext): Promise<unknown>;
}
```

`pull()` 返回原始外部数据。数据不会直接进入模板库，后续必须经过：

```text
adapter.pull()
  -> paletteDraftResponseSchema
  -> PalettePipelineStore
  -> draft
  -> reviewed
  -> published
```

## 注册示例

```ts
import { ColorSourceRegistry } from "@/color-sources/registry";
import { AcmeColorAdapter } from "@/color-sources/adapters/acme";

export function registerAcme(registry: ColorSourceRegistry) {
  registry.register(new AcmeColorAdapter());
}
```

适配器不得直接调用 `ThemeStore.upsertPalette()`，不得自动发布，也不得把外部供应商字段泄漏
到渲染器。

## 环境与安全

- 凭据只从运行环境或服务端注入，不写入前端仓库。
- 正式 PANTONE、Adobe、RAL 或品牌目录必须确认数据与商标使用许可。
- 拉取结果必须经过 Zod；不得使用 `as PaletteDraftInput` 绕过校验。
- 输出先进入 `draft`，必须经过人工审核才能 `published`。
- 仓库内置的潘通公开信息数据只用于学习、教育和非商业界面研究，详见
  [NOTICE.md](../../../../NOTICE.md) 与
  [data/pantone/README.md](../../../../data/pantone/README.md)。

## 公司 / 项目作用域

草稿必须携带：

```json
{
  "scope": {
    "companyId": "acme",
    "projectId": "farm-console",
    "label": "Acme 农场控制台"
  }
}
```

未提供时使用 `demo-company / add-ai-voice-visual-studio` 作为原型默认值。发布后的
`VoicePalette` 会保留同一 scope，模板 id 也包含公司与项目命名空间。

## 本地文件方式

管理页中的“读取草稿文件”读取本地 JSON，预览并点击“校验并生成草稿”。
这一步不会发布，也不会自动修改主题。

## 在线更新方式

在线同步在工作站或服务端执行，不允许浏览器直接绕过 CORS 或泄漏凭据：

```bash
pnpm color:draft \
  --url https://example.com/color-catalog.json \
  --company acme \
  --project farm-console
```

`--company` 和 `--project` 必须同时提供。脚本会覆盖供应商返回中的 scope，经 Zod 校验后
写入：

```text
palette-drafts/acme/farm-console/*.draft.json
```

之后将生成文件导入管理页，完成人工审核和发布。

## 许可与数据边界

studio 自有源码采用 `AGPL-3.0-only`。ADD 治理基建不进入开源分发。仓库内置的潘通公开
信息数据只用于学习、教育和非商业界面研究，详见 [NOTICE.md](../../../../NOTICE.md)、
[data/pantone/README.md](../../../../data/pantone/README.md) 和
[PANTONE_DATA_NOTICE.md](../../../../src/generated/PANTONE_DATA_NOTICE.md)。

