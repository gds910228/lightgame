# Wave 5 双语语言包交付报告（Story Arcade v1.2）

- 日期：2026-12-22（UTC）
- 范围：全系列 10 款叙事游戏新增中 / English 语言包、游戏内切换、存档兼容、旗舰结局对照表、双语分享卡片与站点设置联动。
- 结论：10 款 autotest 各连续两轮 **44/44**；语言切换实测、存档兼容、外网审计全部通过；全站 132 款门禁与构建通过。完整证据见各款 `<id>-i18n.md` 与 `final-check-report.md`。

## 1. 提交记录（未 push）

| 游戏 | 提交 | 语言包（节点/选项/结局） | 术语表 | 两轮 autotest |
|---|---|---|---|---|
| `glass-orchard` | `05dc427 feat(game): glass-orchard bilingual language pack` | 378 / 418 / 14 | 26 | 44/44 ×2 |
| `vanta-nine` | `bfe9e5d feat(game): vanta-nine bilingual language pack` | 98 / 100 / 8 | 20 | 44/44 ×2 |
| `mountain-whispers` | `ffb8e68 feat(game): mountain-whispers bilingual language pack` | 98 / 101 / 7 | 20 | 44/44 ×2 |
| `thirty-day-startup` | `53c47ca feat(game): thirty-day-startup bilingual language pack` | 103 / 101 / 7 | 24 | 44/44 ×2 |
| `cat-multiverse` | `2a303f6 feat(game): cat-multiverse bilingual language pack` | 96 / 101 / 7 | 19 | 44/44 ×2 |
| `snowbound-manor` | `96efea5 feat(game): snowbound-manor bilingual language pack` | 100 / 101 / 8 | 18 | 44/44 ×2 |
| `sect-of-blades` | `23fab87 feat(game): sect-of-blades bilingual language pack` | 95 / 101 / 7 | 22 | 44/44 ×2 |
| `day-loop` | `52e6c89 feat(game): day-loop bilingual language pack` | 96 / 101 / 7 | 21 | 44/44 ×2 |
| `last-bus` | `70e3187 feat(game): last-bus bilingual language pack` | 95 / 101 / 7 | 22 | 44/44 ×2 |
| `dark-fairytales` | `5ccdfb9 feat(game): dark-fairytales bilingual language pack` | 98 / 101 / 8 | 26 | 44/44 ×2 |
| 站点 | `c364aa7 feat(app): pass site language to story game iframes` | — | — | — |

## 2. 功能交付摘要

- 每款新增 `js/lang-en.js`（`EN_PACK`）与共享 `js/i18n.js`；中文原稿保留在 `js/data.js`。覆盖全部剧情节点正文/选项、结局标题/副标题/描述/提示、章节、变量、角色、场景、每日挑战修正、作者手记与 UI 词典。
- 标题画面与暂停菜单均新增「中文 / English」按钮；偏好持久化到 `{prefix}lang`；切换即时重绘，保留节点/变量/历史/存档；`html lang`、`document.title`、图谱、图鉴、回溯、菜单、手记、分享卡片与结局对照表同步切换。
- 存档兼容：`v: 1` schema 与语言中立字段保持不变；旧中文存档的 `history[].text/speaker` 作为显示快照在读取时按 `nodeId` 由当前语言重新水合，`daily.label/desc` 按 `modifierId` 重本地化；实测旧中文存档可切 English 继续并无中文残留。
- 术语表写入每款 `DESIGN.md` §v1.2；metadata 版本统一 1.2.0，description/controls 更新并同步进 `games.json`。
- 旗舰/全系列共用「结局对照表 / Endings Guide」面板：中英文结局名与达成条件逐行对照（旗舰 14 行）。
- 分享卡片按当前语言 Canvas 渲染（`G.shareCard()` 返回 `language` 与 `signature`），autotest 验证 zh/en 同尺寸但出图签名不同，可下载保存。
- 站点设置中心语言切换（en / zh，`setg.settings`）通过 iframe `?lang=` 传入游戏；构建产物实测默认 English → 游戏 `GLASS ORCHARD?lang=en`，切简体中文 → `玻璃果园?lang=zh`，再切回 English 正常。

## 3. 验证与证据

- 门禁：sync / build-list×2 / validate（132）/ sitemap（133）/ lint（0 warning）/ test（244 passed）/ build（exit 0）全部通过。
- 10 款 autotest：44 条（新增 37–44 i18n 断言），连续两轮 44/44，控制台与 page errors 为空，`__NET.external=0`，外网资源 0。
- 每款 `<id>-i18n.md` 含两轮 autotest 完整 JSON、语言切换实测完整 JSON、外网审计完整输出与术语表；全站终检报告含 10 款完整摘录与全部门禁完整输出。
