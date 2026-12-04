# Agent 执行规则

本文件约束在本仓库工作的 AI Agent。更细的代码地图见 `CLAUDE.md`。

## 启动顺序

1. 阅读 `README.md`、`GUIDE.md`、`DEVELOPMENT.md` 和 `CLAUDE.md`。
2. 涉及渲染修改时先阅读
   `docs/add-ai-voice-visual-studio/knowledge/02-规范/contract-render-implementation.md`。
3. 涉及业务、效果、参数或导出时阅读
   `docs/add-ai-voice-visual-studio/knowledge/` 下对应编号目录。

## 硬约束

- 不读取、引用或移植第三方 shader、JavaScript、Dart、导出模板实现。
- 不把 `glass-voice-orb-study`、旧原型或单文件构建产物作为代码底座。
- 不公开 `.add/`、`.codex/`、ADD Prisma 生成物、添加治理规则或本地记忆。
- 不保留已废弃的 `robot_voice_orb`、`RobotVoiceOrb`、`farm-voice-orb` 公共 API。
- 不新增品牌模式分支；快捷模板只生成参数 patch。
- 不使用 `localStorage` 保存主题；主题真源是 MobX Store。
- 不使用相对本地 import、行内对象类型、`as any` 或 `@ts-ignore`。
- 不把潘通公开信息数据描述为官方 API、授权色库或可商用数据。

## 完成条件

- `pnpm run check`、`pnpm run typecheck`、`pnpm test` 通过。
- 涉及构建或导出时执行 `pnpm run build`。
- 涉及 Flutter 时执行 `fvm flutter analyze`、测试和目标平台构建。
- 涉及渲染时提供真实 WebGL2 编译与七态运行证据，不能只检查字符串。
- 修改契约语义时同步 Zod 合同、GUIDE/DEVELOPMENT、实现和测试。
