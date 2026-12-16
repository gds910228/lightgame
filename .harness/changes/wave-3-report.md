# 玩家中心专项 · 波次三与全站终检报告

日期：2026-12-11
范围：M7 `settings-center` + M8 `accessibility-pass` + 8 模块全量终检

## 1. 结论

| 模块 | 独立提交 | 测试（连续两轮） | lint | build | 浏览器冒烟 | 控制台 | 外网 |
|---|---|---|---|---:|---|---:|---:|
| M7 settings-center | `2e21e25 feat(app): settings-center Volume, motion and validated data backup` | 8+11 用例 ×2 全过 | 0/0 | ✅ | 音量/静音/动效/导出/篡改/清空导入 | 0 | 0 |
| M8 accessibility-pass | `3d396c2 feat(app): accessibility-pass Keyboard, semantics and contrast governance` | 12 用例 ×2 全过 | 0/0 | ✅ | 17 桌面 + 8 移动路由审计 / 键盘流程 | 0 | 0 |

最终全量：**191 tests / 15 files**，连续两轮全过（含 8 模块全部 140 条新断言 + 既有 51 条）。
`npm run lint` 0 error / 0 warning；`npm run validate:games` 122 passed。
`npm run build` 绿；最终产物 `index-0H4TTwU0.js` / `index-C0EJIsy7.css`（与 M8 root build 一致）。

## 2. 8 模块测试矩阵

| 模块 | 测试文件 | 用例 | 断言计划 | 连续两轮 |
|---|---|---:|---|---|
| M1 global-search | `searchService.test.ts` | 18 | 40+ | ✅ |
| M2 facet-browse | `browseFilters.test.ts` | 24 | 60+ | ✅ |
| M3 player-hub | `playerProfile.test.ts` + `workshopRecords.test.ts` | 9+9 | 45+ | ✅ |
| M4 favorite-collections | `favoriteLists.test.ts` | 20 | 70+ | ✅ |
| M5 ratings-reviews | `reviewStorage.test.ts` | 16 | 50+ | ✅ |
| M6 recommendation-engine | `recommendationEngine.test.ts` | 13 | 45+ | ✅ |
| M7 settings-center | `settingsStorage.test.ts` + `backupService.test.ts` | 8+11 | 45+ | ✅ |
| M8 accessibility-pass | `accessibility.test.ts` | 12 | 45+ | ✅ |

每个模块均含至少 1 条回归断言：
- M1 旧 `?search=` 参数兼容；M2 旧 `?search=` 不劫持、逗号分类拆分；
- M3 与 `summarizeDuelRecords` 一致；M4 legacy 收藏迁移/不复活已删、save/load 往返；
- M5 不触碰 progress/favorites 键；M6 输入不变/确定性；M7 不删除其它键、merge 保留；
- M8 `/` 热键与可编辑目标判定回归。

## 3. M7 关键证据

- 初始 40% → 滑块 30%：`setg.settings.volume=0.3`，CSS `--lg-volume=0.3`。
- Mute：Effective 0、`--lg-volume=0`；取消静音恢复 30%。
- Reduce motion：`data-reduced-motion=true`；Allow full motion：`false`；system 模式随 `matchMedia`。
- Export：12 条 seed 键、schema/version/entryCount/checksum 完整、seed 键全部包含。
- 篡改任一 value：`Checksum mismatch — the backup may be corrupted or edited.`，原 progress 未变。
- `localStorage.clear()` → 导入 → **12/12 键完全一致，0 多余键**；settings 恢复；Reload 后 30% / off / false。
- 截图：`.scratch/shots/m7-settings.png`、`m7-settings-mobile.png`。

## 4. M8 关键证据

- 桌面 17 路由：heading issues 0、missing control names 0、unlabeled controls 0、
  imagesWithoutAlt 0、console error 0、external 0。
- 移动 375px 8 路由：同上全部 0；移动菜单 `role=dialog aria-modal`、打开聚焦 Close、
  Esc 关闭、Tab 焦点陷阱全部通过。
- 首个 Tab = “Skip to main content”，Enter 后焦点 `main#main-content`；焦点 outline solid 2px。
- 键盘流程：
  - `/` → 输入 `sokoban` → Enter → `/search?q=sokoban`（1 条，Cratecraft）；
  - `/browse` → Puzzle 按钮 Enter → `?category=Puzzle`（36 条）；
  - `/settings` → 滑块两次 ArrowRight → 72%；
  - `/game/aqua-conduit` → 5 星按钮 Enter → `aria-pressed=true`。
- 对比度：gray-500 3.93:1 → gray-400 7.49:1（页背景）；gray-600 2.51:1 → 7.49:1；
  面包屑 gray-700 1.84:1 → gray-300 12.90:1；Privacy/Terms/Contact/404 深色标题 → 白 19.00:1。
- GameCard 修复 `<button>` 嵌套 `<a>`：改为 article + stretched link + sibling 收藏按钮。
- 截图：`.scratch/shots/m8-home.png`、`m8-mobile-menu.png`。

## 5. 全站终检回归（生产构建 4173）

```text
ok   /                                      errors=0 external=0
ok   /search?q=neon                           errors=0 external=0
ok   /browse                                  errors=0 external=0
ok   /browse?sort=rating                      errors=0 external=0
ok   /profile                                 errors=0 external=0
ok   /favorites                               errors=0 external=0
ok   /recommend                               errors=0 external=0
ok   /settings                                errors=0 external=0
ok   /workshops                               errors=0 external=0
ok   /duels                                   errors=0 external=0
ok   /duels/records                           errors=0 external=0
ok   /achievements                            errors=0 external=0
ok   /about                                   errors=0 external=0
ok   /game/aqua-conduit                       errors=0 external=0
ok   /privacy-policy                          errors=0 external=0
ok   /terms-of-service                        errors=0 external=0
ok   /contact                                 errors=0 external=0
ok   /this-route-does-not-exist               errors=0 external=0
ALL_OK
```

证据：`.scratch/audit/final-regression.jsonl`、`final-*.json`。

## 6. 计数、依赖与产物

- games.json **122** / metadata **122** / 源目录 **123**（含 README.md）/ dist/games **122**。
- `packages/games/` 与 `packages/app/package.json` 未改动；`dependencies` 仍为
  react / react-dom / react-helmet-async / react-hook-form / react-router-dom / react-select。
- 未新增运行时依赖；未新增 devDependencies（测试继续使用既有 vitest，纯服务层测试）。
- 构建产物包含 `dist/vendor/fonts`（8 woff2 + CSS）与 `dist/vendor/fontawesome`（4 woff2 + CSS）；
  bundle 含 Player Hub / For You / Settings / Ratings & Reviews / backup 等路由字符串。
- 全部页面运行时外网请求 **0**（平台层；游戏 iframe 内容不在本审计范围）。

## 7. 交付物清单

- 设计说明：`.harness/changes/{global-search,facet-browse,player-hub,favorite-collections,
  ratings-reviews,recommendation-engine,settings-center,accessibility-pass}.md`
- 推荐规则：`.harness/changes/DESIGN.md`
- 波次报告：`wave-1-report.md`、`wave-2-report.md`、`wave-3-report.md`
- 独立 commit：`e25f51f`、`ee9b390`、`f7fa3e9`、`6dba951`、`c2224b0`、`f111d1a`、
  `2e21e25`、`3d396c2`（另有基线/资产自托管/波次报告 commit）
- 截图：M1–M8 桌面 + 375px 移动端，见 `.scratch/shots/`
- 审计：`.scratch/audit/`

## 8. 遗留问题（非阻断）

- Vite 构建 chunk 560KB > 500KB 警告；项目规则禁止 `manualChunks`，未做代码分割。
- React Router v6 Future Flag warning 仍在控制台（warning，不是 error）。
- 全局音量对游戏自建 WebAudio 图不强制生效；平台通过 `lightgame:settings`
  广播，游戏可选择接入。
- 未做 NVDA/JAWS/VoiceOver 实机朗读、Safari/Firefox 与实体移动设备测试；
  结论来自 Chromium 自动化、对比度计算与语义审计。
- 最终 root `npm run build` 在停止 dev/preview 服务器后 4m12s 通过，产物 hash 与 M8 build 完全一致
  （`index-0H4TTwU0.js` / `index-C0EJIsy7.css`）。此前一次重复 root build 在 dev server
  占用 `public/games` 时 sync 删除 132MB 异常缓慢；停止服务器后恢复正常，`sync-games` 未修改。
- 导出下载在 headless 标签页中未落地为文件（浏览器下载策略）；导出 payload 已通过
  页面 “Show backup JSON”、checksum 校验与“清空→导入无损”完整验证，真实用户点击
  下载使用标准 Blob + `<a download>`。

**玩家中心 8 模块与全站终检完成。**
