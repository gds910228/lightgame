# 玩家中心专项 · 波次二自检报告

日期：2026-12-11
范围：M4 `favorite-collections` + M5 `ratings-reviews` + M6 `recommendation-engine`

## 1. 结论

| 模块 | 独立提交 | 测试（连续两轮） | lint | build | 浏览器冒烟 | 控制台 | 外网 |
|---|---|---|---|---:|---|---:|---:|
| M4 favorite-collections | `6dba951 feat(app): favorite-collections Multi-list favorites with legacy migration` | 20 用例 ×2 全过 | 0 error / 0 warning | ✅ | 迁移/建/改/排序/删/扁平视图 | 0 | 0 |
| M5 ratings-reviews | `c2224b0 feat(app): ratings-reviews Local star ratings and text reviews` | 16 用例 ×2 全过 | 0 error / 0 warning | ✅ | 增/改/删/均分/列表徽标/排序 | 0 | 0 |
| M6 recommendation-engine | `f111d1a feat(app): recommendation-engine Explainable For You picks` | 13 用例 ×2 全过 | 0 error / 0 warning | ✅ | 理由/信号/忽略/恢复/冷启动 | 0 | 0 |

全量测试：**160 tests / 12 files**，连续两轮全过。lint/build 三绿。
游戏数量保持 **games.json 122 / metadata 122 / 目录 123**。`validate:games` 122 passed。
构建产物 `packages/app/dist/index.html` 存在；仅有 Vite >500KB chunk 的体积警告（非错误）。

## 2. M4 favorite-collections

- `favs.lists` 多收藏夹；旧 `lightgame-favorites` 自动迁移到 default，写新键成功后才删旧键。
- 建/删/重命名/拖拽 + ↑↓ 排序；游戏在收藏夹间移动、夹内排序；删除收藏夹游戏并回 default。
- default 与最后一个收藏夹受保护；名称重复自动 `(2)(3)…`；最多 20 个。
- 冒烟：legacy 3 → default 3；创建 Co-op night → 移动 1 → 重命名 Co-op Crew →
  上移 → 删除后 default 回到 3；default 删除被拒；`/?favorites=true` 仍显示 3 张卡。
- `FavoritesContext` 同时保留旧 API（`favorites/add/remove/toggle/isFavorite/count`），
  首页、Header、成就系统不受影响。

## 3. M5 ratings-reviews

- `rate.reviews`；1–5 星 + 可选文字（≤500 字），增/改/删；均分保留 1 位小数。
- 详情页区块：均分、条数、5→1 分布、评分表单、本机评论列表（Edit/Delete）。
- GameCard 显示 `★ 均分 (条数)` 或 “No ratings yet”；`/browse` 新增 `Top rated` 排序。
- `lightgame:reviews-changed` + `storage` 事件同步；`ReviewsProvider` 统一订阅。
- 冒烟：0 条 → 未选星报错 → 4★ 4.0(1) → 2★ 3.0(2) → 编辑 5★ 3.5(2)
  → 删除 2★ 5.0(1)；首页徽标 5.0(1)；Top rated 首位 aqua-conduit。

## 4. M6 recommendation-engine

- `recm.dismissed`；加权规则引擎（品类/标签亲和、收藏、评分、探索、复玩）。
- 每条推荐 1–3 条理由；`New pick` / `Welcome back`；1–2★ 游戏永不推荐。
- 冷启动返回热门品类推荐；`Not interested` 持久化，`Restore n dismissed` 恢复。
- 首页 hero `FOR YOU` + Header 魔杖图标 + 移动菜单入口。
- 规则完整写入 `.harness/changes/DESIGN.md`；页面底部展示规则摘要。
- 冒烟：8 条个性化推荐、首卡理由 3 条、Air Strike（2★）被排除；
  忽略后首卡替换且 `recm.dismissed` 写入；恢复后回到原首卡；冷启动 8 条；
  首页 2 个 /recommend 入口（hero + header）。

## 5. 控制台与外网审计摘录

逐路由 CDP 审计（独立标签、独立加载）：

```text
ok   /                                      errors=0 external=0
ok   /workshops                             errors=0 external=0
ok   /game/aqua-conduit                     errors=0 external=0
ok   /game/duel-tank-arena                  errors=0 external=0
ok   /duels                                 errors=0 external=0
ok   /duels/records                         errors=0 external=0
ok   /achievements                          errors=0 external=0
ok   /about                                 errors=0 external=0
ok   /privacy-policy                        errors=0 external=0
ok   /terms-of-service                      errors=0 external=0
ok   /contact                               errors=0 external=0
ok   /search?q=neon                         errors=0 external=0
ok   /browse                                errors=0 external=0
ok   /browse?sort=rating                    errors=0 external=0
ok   /favorites                             errors=0 external=0
ok   /profile                               errors=0 external=0
ok   /recommend                             errors=0 external=0
ok   /this-route-does-not-exist             errors=0 external=0
ALL_OK
```

证据：`.scratch/audit/wave2-1.json` … `wave2-18.json`、`wave2-regression.jsonl`。
截图：`.scratch/shots/m4-favorites.png`、`m4-favorites-mobile.png`、
`m5-reviews.png`、`m5-reviews-mobile.png`、`m6-recommend.png`。

## 6. 全站既有页面回归

- 首页、Workshops、游戏详情（两个样本）、Duels、Duel Records、Achievements、
  About、Privacy、Terms、Contact、404 全部可达。
- 每页控制台 0 error、外网 0；首页分类栏、收藏入口、成就入口、反馈入口仍在。
- 既有 `/?favorites=true` 扁平视图保留并验证 3 张卡。
- 既有 `/?category=`、`/?search=` 仍可用；新增页面不劫持首页参数。
- 未修改 `packages/games/` 内容，游戏计数不变。

## 7. 遗留问题（非阻断）

- M5 的均分只来自本机评论；M6 的 “Popular” 是目录品类频次，不是真实热度。
- M4 触摸端使用 ↑↓ 按钮替代 HTML5 拖拽。
- 构建 chunk 537KB > 500KB 警告；项目规则禁止 `manualChunks`，未做代码分割。
- React Router v6 Future Flag warning 仍在控制台（warning，不是 error）。

**波次二无阻断遗留，直接进入波次三（M7 + M8 + 全站终检）。**
