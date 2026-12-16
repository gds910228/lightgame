# M3 · player-hub（玩家中心）

日期：2026-12-11
路由：`/profile`
数据键：`prof.pinned`（置顶游戏，最多 6 个）

## 1. 目标与范围

把散落在各专区的本地数据聚合为一个玩家主页：游玩统计、最近游玩、收藏、
成就进度、对战战绩、工坊记录。每个区块都有进入对应专区的链接。
所有数据只读现有 localStorage，玩家中心本身只新增“置顶游戏”偏好。

不做：账号、云同步、跨设备合并、社交分享、排行榜。

## 2. 数据来源与一致性

| 区块 | 来源 | 与专区一致性 |
|---|---|---|
| 总游玩次数 / 游戏数 / 时长 | `ProgressContext.totalStats`（`lightgame-progress`） | 与成就页同一 `getTotalStats` |
| 最近游玩 | `ProgressContext.getRecent` + `games.json` 元数据 | 与首页 RecentlyPlayed 同源 |
| 收藏 | `FavoritesContext.favorites`（旧键迁移后的并集） | 与 Header 收藏计数一致 |
| 成就 | `AchievementsContext`（`lightgame-achievements` + 引擎评估） | 与 `/achievements` 的 `unlockedCount/totalCount` 一致 |
| 对战战绩 | `loadDuelRecords()` + `summarizeDuelRecords()` | 与 `/duels/records` 同一服务 |
| 工坊记录 | `loadWorkshopRecords()` + `summarizeWorkshopRecords()` | 读取 8 款 Workshop 游戏的 `*.best/.completed/.daily` |
| 置顶 | `prof.pinned` | 仅本页 |

`computeProfileSummary` 是纯函数，输入上面这些已归一化的数据；浏览器冒烟中
逐项对比了 `/duels/records`（16 场）与 `/achievements`（3/12），结果一致。

## 3. 数据结构

```ts
// prof.pinned
string[] // 去重、最多 6 个 gameId；满 6 个时淘汰最旧的

interface ProfileSummary {
  totalPlays; distinctGamesPlayed; totalPlayDurationMs;
  favoritesCount;
  achievementUnlocked; achievementTotal; achievementPercent; // 0–100 四舍五入
  duelMatches; duelSideAWins; duelSideBWins; duelActiveGames;
  workshopActiveGames; workshopCompletedTotal; workshopTopBest;
  topDuelGame: DuelRecordView | null; // 场次最多的对战游戏
}
```

工坊记录解析是容错的：数字字符串、`{key:{score}}`、`{key:true}`、
`{dates:[...]}`、数组等形态都能读出 best/completed/dailyDays；损坏 JSON → 0/null。

## 4. 交互流程

1. Header 头像图标 / 移动菜单 / 底部 Player → `/profile`。
2. 首屏：身份标签、统计卡（总场次、游戏数、时长、收藏、成就、对战）。
3. Pinned：置顶游戏快捷键（最多 6 个）。
4. Recent activity：最近 6 款，显示次数/时长/最近日期/最高分，可置顶/取消置顶。
5. Favorites：收藏前 6 款，`View all` 回收藏视图。
6. Achievements：进度条、最近解锁、`View all` → `/achievements`。
7. Duel Arena：总场次/A/B 胜场 + 5 款明细 + `/duels`、`/duels/records`。
8. Workshops：3 个汇总数 + 8 款明细 + `/workshops`。
9. 页面监听 `storage` / `focus`，从游戏页返回或其它标签页写入后自动刷新。

## 5. 边界情况

- 完全没有游玩数据：统计为 0，Recent/Favorites 显示空态与去游戏库的链接。
- localStorage 损坏：各服务回退空数据；置顶值非法项被丢弃。
- 置顶已满：新置顶进入，最旧的一个被淘汰。
- 游戏元数据缺失：最近记录仍显示 gameId，不崩溃。
- 成就页/战绩页数据在其它标签页变化：`storage`/`focus` 事件刷新。
- 旧收藏键被 StrictMode 双 effect 覆盖：已在 `FavoritesContext` 改为同步惰性初始化，
  修复后 3 条旧收藏在刷新后仍存在（回归验证通过）。

## 6. 已知限制

- 只展示本机数据；清除站点数据后不可恢复（设置中心可导出备份）。
- “工坊记录”只覆盖 8 款 Workshop 分类游戏，不含 Bridgewright 等非 Workshop 工坊类游戏。
- 工坊 best 解析对未知格式做启发式最大值提取，极端自定义结构可能低估。
- 对战 Side A/B 语义沿用各游戏原有定义（P1/P2、黑/白、你/AI）。

## 7. 测试与验证

- `workshopRecords.test.ts`：9 个用例；`playerProfile.test.ts`：9 个用例。
- 覆盖：数值/JSON/数组/日期解析、损坏数据、汇总、置顶增删/上限/清洗、
  最近排序、成就百分比、与 `summarizeDuelRecords` 的回归一致性。
- 浏览器冒烟（seed 4 款游戏 / 3 收藏 / 战绩 / 工坊）：
  - 统计 11 plays、4 games、18m、3 favorites、3/12 achievements、16 duel matches；
  - Recent 4 张、Favorites 3 款、Pinned 1→2（点击后写入 `prof.pinned`）；
  - `/duels/records` 同为 16 场；`/achievements` 同为 3/12；
  - 控制台 0 error、外网 0。
- 截图：`.scratch/shots/m3-profile.png`、`.scratch/shots/m3-profile-mobile.png`。
