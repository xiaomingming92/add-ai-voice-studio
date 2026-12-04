# Pantone Public Information Data

## Source / 来源

The reviewed seed file `seed.current.json` was assembled from publicly
accessible Pantone web pages and public search/query results, including annual
color announcements and public palette references.

`seed.current.json` 由潘通网页公开访问的年度色公告、公开色板页面及公开搜索
结果整理形成。

## Purpose and Restrictions / 用途与限制

- Personal study, education, interface research, and non-commercial evaluation
  only.
- Commercial use is prohibited.
- This project itself is not intended for commercial use.
- This is not an official API export, official database, licensed color
  library, or endorsement.
- Authentication and access controls are not bypassed.
- Trademark and color-catalog rights remain with their owners.
- Reusers must independently verify whether their use is permitted.

仅限个人学习、教育、界面研究和其他非商业评估；禁止商业使用。本项目也不用于
商业用途。本数据不代表官方 API、官方数据库、授权色库或官方认可，未绕过鉴权
或访问控制。任何再分发或复用人必须自行确认使用权限。

## Files / 文件

- `seed.current.json`: reviewed source seed tracked by Git.
- `pantone.sqlite`: locally generated SQLite catalog, ignored by Git.
- `../../src/generated/pantone-palettes.json`: browser projection generated
  by `pnpm pantone:sync`.

This notice does not grant commercial rights and does not relicense the data
under the repository's AGPL-3.0-only code license.

本声明不授予商业权利，也不将数据改授为仓库代码的 AGPL-3.0-only 许可。
