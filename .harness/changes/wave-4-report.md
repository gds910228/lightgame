# 玩家中心追加模块 · 波次四自检报告

日期：2026-12-11
范围：M9 `game-compare` + M10 `weekly-report` + 全站终检

## 1. 结论

| 模块 | 独立提交 | 测试（连续两轮） | lint | build | 浏览器冒烟 | 控制台 | 外网 |
|---|---|---|---|---:|---|---:|---:|
| M9 game-compare | `f1027d8 feat(app): game-compare Side-by-side comparison with local zone records` | 13 用例 ×2 全过 | 0/0 | ✅ | 选择 2/3、满员守卫、对比表、移除、历史 | 0 | 0 |
| M10 weekly-report | `ca1a347 feat(app): weekly-report Local weekly charts and image export` | 17 用例 ×2 全过 | 0/0 | ✅ | 周聚合/切周/空周/导出/真实游玩采集 | 0 | 0 |

最终全量：**221 tests / 17 files**，连续两轮全过。
`npm run lint` 0 error / 0 warning；`npm run build` 绿（`index-CJw7EXxA.js` / `index-DonBDzZQ.css`）。
`npm run validate:games` 122 passed。

## 2. 测试矩阵

| 模块 | 测试文件 | 用例 | 覆盖要点 |
|---|---|---:|---|
| M9 | `compareService.test.ts` | 13 | URL 解析/2–3 守卫/上限、选择/最近存储清洗、评分/收藏/进度/对战/工坊拼接、Best/Most/Shared 高亮、输入不变性 |
| M10 | `weeklyActivity.test.ts` | 17 | 本地日期/周一起点/12 周选项、每日/每游戏记录、周聚合、柱/Top 模型、周环比、存储清洗、导出文件名、不触碰 progress 键回归 |

M10 还覆盖 ProgressContext 钩子的真实浏览器验证：进入 aqua-conduit → Play → Exit
后，今日记录从 `0` 变为 `1 play / 720ms`，证明 M10 采集链路生效。

## 3. M9 关键证据

- 首页 Compare 按钮选择 Aqua/Cratecraft → 2/3；再选 Duel Tank → 3/3。
- 第 4 款：119 个未选按钮变为 `Comparison is full (3 games)`，点击后选择数仍为 3。
- Compare now → `/compare?games=aqua-conduit,cratecraft-workshop,duel-tank-arena`：
  3 列、10 行属性；评分 5.0/4.0/3.0（Best rated）、My Favorites/Co-op、
  Duel 5 场、Workshop 850/3、进度 4 plays。
- Remove 后 URL 与列数变 2；`cmp.recent` 写入 2 组；Recent comparisons 可见。
- 375px：`innerWidth=375`、`bodyScrollWidth=375`，无整页横向溢出；表格容器内部滚动。
- 截图：`.scratch/shots/m9-compare.png`、`m9-compare-mobile.png`。

## 4. M10 关键证据

- Seed 本周：50m / 5 plays / 3-of-7；环比 +400%；3 根 SVG 柱；
  Top 游戏 Aqua Conduit 25m(3) / Cratecraft Workshop 25m(2)。
- Prev → 10m / 2 plays / 1-of-7 / 1 根柱；空周 → banner + 0 柱。
- Export → 状态 “Weekly chart exported as PNG.”（Canvas 栅格化成功；headless 下载文件未落地，
  已用状态与 SVG 模型验证）。
- 真实 Play/Exit 后今日 aqua 记录 0 → 1 play / 720ms。
- 375px 移动端图表、摘要、周切换、导出按钮均可用。
- 截图：`.scratch/shots/m10-weekly.png`、`m10-weekly-mobile.png`。

## 5. 全站回归（生产构建 4173）

```text
ok   /                                      errors=0 external=0
ok   /search?q=neon                           errors=0 external=0
ok   /browse                                  errors=0 external=0
ok   /browse?sort=rating                      errors=0 external=0
ok   /profile                                 errors=0 external=0
ok   /favorites                               errors=0 external=0
ok   /recommend                               errors=0 external=0
ok   /compare?games=...                       errors=0 external=0
ok   /weekly                                  errors=0 external=0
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

证据：`.scratch/audit/final2-regression.jsonl`、`final2-*.json`。

## 6. 无障碍（M9/M10）

| 页面 | 视口 | heading | missing names | unlabeled | no alt | skip link | 控制台 | 外网 |
|---|---|---|---:|---:|---:|---|---:|---:|
| /compare（3 款） | 1440 | 0 | 0 | 0 | 0 | 首 Tab → main | 0 | 0 |
| /compare（3 款） | 375 | 0 | 0 | 0 | 0 | 首 Tab → main | 0 | 0 |
| /weekly | 1440 | 0 | 0 | 0 | 0 | 首 Tab → main | 0 | 0 |
| /weekly | 375 | 0 | 0 | 0 | 0 | 首 Tab → main | 0 | 0 |

Compare 表格使用 `<caption>` + `scope="col/row"`；Weekly SVG 使用 `<title>/<desc>`。

## 7. 计数、依赖与产物

- games.json **122** / public games **122** / dist/games **122** / metadata **122** / 源目录 **123**。
- `packages/games/` 未改动；`packages/app/package.json` 未新增依赖。
- 无图表库；Weekly 图表为纯 SVG + CSS。
- 环境资产自托管继续有效；所有审计路由 external = 0。
- Compare/Weekly 路由字符串均在构建 bundle 中（玩家中心 8 模块 + 2 追加模块）。

## 8. 交付物

- 设计说明：`.harness/changes/game-compare.md`、`.harness/changes/weekly-report.md`
- 波次报告：`wave-1-report.md`、`wave-2-report.md`、`wave-3-report.md`、`wave-4-report.md`
- 截图：`.scratch/shots/m9-compare*.png`、`m10-weekly*.png`
- 独立 commit：`f1027d8`、`ca1a347`

## 9. 遗留问题（非阻断）

- Compare 最多 3 款；375px 宽表需横向滑动。
- Weekly 只从 M10 更新后开始记录日粒度历史；更早只有 lifetime 总量。
- 跨午夜 session 的时长记到 flush 当天。
- 导出 PNG 在 headless 标签页未落地为文件；真实浏览器使用 Canvas + `<a download>`，
  栅格化/状态已验证。
- Vite chunk 600KB > 500KB 警告；项目规则禁止 `manualChunks`，未做代码分割。
- React Router v6 Future Flag warning 仍在控制台（warning，不是 error）。

**追加模块 M9/M10 与全站终检完成。**
