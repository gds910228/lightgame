# LightGame 全站终检报告（含 i18n 骨架）

日期：2026-12-11
环境：Linux / Node v22.22.3 / npm 10.9.8
范围：既有 8 个玩家中心模块 + M9 `game-compare` + M10 `weekly-report` + 站点 i18n 骨架 + 全站既有页面

## 1. 结论

| 门禁 | 命令 | 结果 |
|---|---|---|
| Lint | `npm run lint` | ✅ exit 0（0 error / 0 warning） |
| TypeScript | `npx tsc --noEmit` | ✅ exit 0 |
| Unit tests round 1 | `npm run test` | ✅ 18 files / **232 tests** passed |
| Unit tests round 2 | `npm run test` | ✅ 18 files / **232 tests** passed |
| Game validation | `npm run validate:games` | ✅ All games passed. Total: 122 |
| Build | `npm run build` | ✅ exit 0；`index-l7ePAOFH.js` / `index-B1l56Urz.css` |
| Desktop full regression | 20 routes CDP audit | ✅ 0 console error / 0 external / a11y 0 issues |
| Mobile full regression | 10 routes @375px | ✅ 0 console error / 0 external / a11y 0 issues |
| i18n desktop smoke | en→zh→reload→en | ✅ lang / 持久化 / 8 页面中文标题全部通过 |
| i18n mobile smoke | 375px，同上 | ✅ 0 横向溢出，语言按钮完整可见 |

数量：games.json **122** / public games **122** / dist games **122** / metadata **122** /
源目录 **123**（含 README.md）。`dependencies` 未新增（仍为 react、react-dom、
react-helmet-async、react-hook-form、react-router-dom、react-select）。Git 工作区干净，
未 push。i18n 独立提交：`f0abbc3 feat(app): i18n-skeleton bilingual language packs and settings switch`。

## 2. Lint 与类型检查

```text
$ npm run lint
> lightgame-monorepo@1.1.0 lint
> npm run lint --workspace=packages/app

> lightgame@0.1.0 lint
> eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0
EXIT:0

$ npx tsc --noEmit
TSC_EXIT=0
```

## 3. 单元测试（连续两轮）

```text
$ npm run test
RUN  v1.6.1 /mnt/tos/workspace/packages/app

 ✓ src/services/__tests__/compareService.test.ts        (13 tests)
 ✓ src/services/__tests__/favoriteLists.test.ts         (20 tests)
 ✓ src/services/__tests__/browseFilters.test.ts         (24 tests)
 ✓ src/services/__tests__/weeklyActivity.test.ts        (17 tests)
 ✓ src/services/__tests__/reviewStorage.test.ts         (16 tests)
 ✓ src/services/__tests__/recommendationEngine.test.ts  (13 tests)
 ✓ src/services/__tests__/progressStorage.test.ts       (18 tests)
 ✓ src/services/__tests__/searchService.test.ts         (18 tests)
 ✓ src/services/__tests__/playerProfile.test.ts         (9 tests)
 ✓ src/services/__tests__/backupService.test.ts         (11 tests)
 ✓ src/services/__tests__/achievementEngine.test.ts     (11 tests)
 ✓ src/services/__tests__/workshopRecords.test.ts       (9 tests)
 ✓ src/services/__tests__/accessibility.test.ts         (12 tests)
 ✓ src/i18n/__tests__/i18n.test.ts                      (10 tests)
 ✓ src/services/__tests__/settingsStorage.test.ts       (9 tests)
 ✓ src/services/__tests__/gameMessageProtocol.test.ts   (9 tests)
 ✓ src/services/__tests__/duelRecords.test.ts           (4 tests)
 ✓ src/services/__tests__/format.test.ts                (9 tests)

 Test Files  18 passed (18)
      Tests  232 passed (232)
   Duration  49.82s
EXIT:0
```

第二轮输出相同：

```text
 Test Files  18 passed (18)
      Tests  232 passed (232)
   Duration  52.81s
EXIT:0
```

> 说明：`progressStorage.test.ts` 的 stderr 是测试用例**故意**验证“损坏 JSON 回退”和
> “quota 写失败不抛出”，属于预期日志，不是失败。

新增 i18n 测试覆盖：zh/en 键集合完全一致（无缺失/无多余）、无空文案、默认 en、
中英同键差异、`{name}` 插值、未知占位符保留、one/other 复数（en 1/0/12、zh 1/12）、
缺失键回退、`isLanguage`/`htmlLanguage`/`localeFor`、`sanitizeLanguage` 与
`setg.settings.language` 持久化回归。

## 4. 游戏校验与构建

```text
$ npm run validate:games
> lightgame-monorepo@1.1.0 validate:games
> node scripts/validate-games.js
✅ All games passed validation. Total: 122
EXIT:0
```

```text
$ npm run build
> lightgame-monorepo@1.1.0 build
> npm run sync-games && npm run build --workspace=packages/app
...
Successfully wrote 122 games to packages/app/public/games.json
Games list built from metadata source successfully!

> lightgame@0.1.0 build
> tsc && vite build
✓ 193 modules transformed.
dist/index.html                   4.26 kB │ gzip:   1.45 kB
dist/assets/index-B1l56Urz.css   60.34 kB │ gzip:  11.06 kB
dist/assets/index-l7ePAOFH.js   647.58 kB │ gzip: 190.47 kB

(!) Some chunks are larger than 500 kB after minification.
✓ built in 3m 48s
EXIT:0
```

> Chunk >500KB 是 warning，不是 error；项目规则禁止 `manualChunks`，未做代码分割。

## 5. 全站桌面路由回归（生产构建 4173）

每条路由独立新标签、启用 Runtime/Log/Network，检查 heading 顺序、控件可访问名称、
表单 label、图片 alt、skip link、console error、external requests、横向溢出。

```text
ok   /                                                heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /search?q=neon                                   heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /browse                                          heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /browse?sort=rating                              heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /profile                                         heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /favorites                                       heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /recommend                                       heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /compare?games=aqua-conduit,cratecraft-workshop,duel-tank-arena heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /weekly                                          heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /settings                                        heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /workshops                                       heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /duels                                           heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /duels/records                                   heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /achievements                                    heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /about                                           heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /game/aqua-conduit                               heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /privacy-policy                                  heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /terms-of-service                                heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /contact                                         heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=-10
ok   /this-route-does-not-exist                       heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True main=main-content overflow=0
ALL_OK
```

> `overflow=-10` 是桌面滚动条宽度（`innerWidth - scrollWidth`），不是溢出；
> 判定条件为 `overflow <= 0`。

## 6. 移动端 375px 全站回归

```text
ok   /                                                heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /search?q=neon                                   heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /browse                                          heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /browse?sort=rating                              heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /profile                                         heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /favorites                                       heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /recommend                                       heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /compare?games=aqua-conduit,cratecraft-workshop,duel-tank-arena heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /weekly                                          heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ok   /settings                                        heading=0 names=0 labels=0 noalt=0 errors=0 ext=0 skip=True overflow=0
ALL_OK
```

## 7. i18n 骨架验收

设置中心：Language 区块两个按钮 `English` / `简体中文`，`aria-pressed` 正确切换。
默认（旧 payload 无 `language`）为 English；切换后写入 `setg.settings.language`，
`<html lang>` 同步，刷新后保持；切回 English 立即恢复。

桌面（1440px）：

```text
englishDefault: lang=en stored=en pressed=English
chinese:        lang=zh-CN stored=zh pressed=简体中文
/ search?q=neon    zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ browse           zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ profile          zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ favorites        zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ recommend        zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ compare          zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ weekly           zh-CN zhTitle=True enTitleAbsent=True unrendered=False
/ game/aqua-conduit zh-CN zhTitle=True enTitleAbsent=True unrendered=False
persistedAfterReload: zh-CN / zh
backToEnglish: en / en
errors=[] external=[] warnings=[]
```

移动端（375×812）：

```text
englishDefault: lang=en stored=en
chinese:        lang=zh-CN stored=zh
8 个模块页面：zhTitle=True / enTitleAbsent=True / unrendered=False / overflow=0
persistedAfterReload: zh-CN
width=375 scrollWidth=375
languageButtons: English(37–141) / 简体中文(149–261)
errors=[] external=[] warnings=[]
```

移动底栏搜索在中文下仍可用：`data-search-toggle` 展开后出现
`#mobile-header-search`，placeholder 为“搜索游戏”；不再依赖英文 aria/placeholder 定位。

覆盖页面：`/search`、`/browse`、`/profile`、`/favorites`、`/recommend`、
`/settings`、`/compare`、`/weekly`、`/game/:id`（含 M5 评分评论）与全局壳层。

## 8. 数量、产物与依赖

```text
{
  "gamesJson": 122,
  "publicGames": 122,
  "distGames": 122,
  "metadata": 122,
  "sourceDirs": 123
}
```

- 新增运行时依赖：无。
- 新增 localStorage 键：无（语言复用 `setg.settings.language`）。
- 外部运行时请求：0（字体/图标均已本地化）。
- Git：`f0abbc3 feat(app): i18n-skeleton bilingual language packs and settings switch`；
  工作区干净，未 push。

## 9. 已知限制

- 本期 i18n 覆盖新增 10 个模块及共享壳层/组件；About/Privacy/Terms/Contact/Workshops
  等既有静态页仍为英文，后续按同一 `t()` 模式渐进迁移。
- 游戏内容（标题/分类/标签/描述）来自数据文件，中文界面下仍保留英文游戏分类名；
  用户生成内容（收藏夹名、评论正文）不做翻译。
- 复数仅实现 ICU `one/other` 子集，不含 zero/few/many。
- 不自动读取 `navigator.language`，默认始终英文，避免首屏语言闪烁。
- 周报图片导出在 headless 环境可能不落盘，以页面内状态与 SVG 模型验证（既有已知限制）。
