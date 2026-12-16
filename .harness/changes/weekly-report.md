# M10 · weekly-report（每周游玩报告）

日期：2026-12-11
路由：`/weekly`
数据键：`wkly.days`（按本地日期记录每日/每游戏游玩与时长）

## 1. 目标与范围

按周聚合游玩数据：每日游玩时长、次数、活跃天数、Top 游戏、周环比。
图表全部为纯 SVG/CSS（无图表库），支持切换最近 12 周与导出图表图片。
数据只存本机，零外网请求。

不做：自然月/年报告、服务端分析、账号同步、PDF 多页报告、图表库。

## 2. 数据结构

```ts
// wkly.days
interface WeeklyDaysState {
  version: 1;
  startedAt: number;
  days: Record<string /* YYYY-MM-DD local */, {
    plays: number;
    durationMs: number;
    games: Record<string /* gameId */, { plays: number; durationMs: number }>;
  }>;
}
```

- 日期键使用**本地时区**（`getFullYear/getMonth/getDate`），周起点为**周一 00:00 本地时间**。
- 周范围：周一…周日；`getWeekOptions(now, 12)` 生成最近 12 周。
- `aggregateWeek(state, weekStart)` 返回 7 天序列、总时长/次数、活跃天数、Top 游戏。
- `buildWeeklyBarModel` / `buildTopGameModel` 只做比例计算，不依赖 DOM。
- `sanitizeWeeklyState` 丢弃非法日期、负值/非数字、空 gameId；损坏/版本不符回退空状态。

## 3. 数据采集（ProgressContext 钩子）

在既有 `ProgressContext` 的每个时长入账点同步写入 `wkly.days`：

| 时机 | 写入 |
|---|---|
| `recordPlayStart` | 今日 plays +1，对应 gameId plays +1 |
| 上一个 session 结束/切换 | 该 session 的 elapsed 时长 +1 次 |
| 30s interval tick | 本次 elapsed 时长 |
| `flushSession` / `recordPlayEnd` | 本次 elapsed 时长 |
| `flushSync`（beforeunload） | 本次 elapsed 时长 |
| Provider unmount | 本次 elapsed 时长 |

- 每个 elapsed 片段只写一次，周时长与 `lightgame-progress.totalPlayDurationMs` 采用同一批 elapsed。
- 跨午夜 session 的时长记到 flush 发生的本地日期（已知限制）。
- 顺带修复 `recordPlayStart` 在 updater 中读取 `sessionRef` 可能被新 session 覆盖的旧问题（改为捕获 `previous`）。

## 4. 图表与导出

- 主图：`<svg viewBox="0 0 720 260">`，7 根柱（duration）、网格线、轴标签、
  `<title>/<desc>` 可访问描述；颜色用 SVG `linearGradient`，无外部资源。
- Top 游戏：CSS `div` 宽度百分比条形图。
- 摘要卡：周时长、次数、活跃天数、次数环比。
- 周切换：Prev/Next（不能到未来）、最近 12 周 `<select>`。
- 导出图片：
  - `exportSvgAsPng(svg, filename)` 序列化 SVG → Blob → Image → Canvas → PNG → `<a download>`。
  - Canvas/PNG 不可用时回退下载 SVG，并返回 `false`。
  - 文件名 `lightgame-weekly-<weekStart>-YYYY-MM-DD.png`。
  - 无网络请求、无图表库。

## 5. 交互流程

1. Header 柱状图图标 / 移动菜单 / Footer → `/weekly`。
2. 首屏：All-time 总览、Tracking 天数、Since 日期、当前周标签与环比。
3. 周切换后摘要、SVG 柱图、Top 游戏同步更新。
4. `Export image` 触发 PNG 下载，状态提示成功或回退。
5. 本机游玩后（同一标签页或其它标签页）`lightgame:weekly-changed`/`storage`/`focus` 自动刷新。

## 6. 边界情况

- 本周无数据：显示 “No play activity recorded for this week”，图表为零，仍可切周/导出。
- 历史周无数据：0 柱、0 摘要；Prev/Next 边界禁用。
- 旧数据无 `wkly.days`：报告为空；页面说明日历史从本更新首次记录开始，All-time 仍包含旧 session。
- 本地存储损坏/版本不符：回退空状态，不崩溃。
- elapsed ≤0 / NaN：不写周数据。
- 跨午夜：计入 flush 日（文档化）。
- 未来周：Next 禁用；下拉仅最近 12 周。
- 导出环境无 Canvas/PNG：回退 SVG 并提示。
- 导出文件名/日期：安全化前缀 + ISO 日期。

## 7. 已知限制

- 不回溯 M10 之前的历史到日粒度（只有 lifetime 总量）。
- 跨午夜 session 的时长归属是 flush 日，不是精确分割。
- 周起点固定周一；未提供用户配置。
- 导出的是图表 SVG（含标题/轴/柱），不包含整页摘要卡。
- headless 浏览器可能不落地下载文件；PNG 栅格化与状态提示已验证。

## 8. 测试与验证

- `src/services/__tests__/weeklyActivity.test.ts`：17 用例 / 60+ 断言。
- 覆盖：本地日期键/解析、周一起点、7 天序列、12 周选项、每日/每游戏记录、
  非法时长忽略、周聚合与相邻周排除、Top/柱模型、周环比、tracking 天数、
  存储往返、损坏清洗、导出文件名与无 DOM 回退、**不触碰 progress 键回归**。
- 浏览器冒烟（seed 本周 50m/5 plays/3 天 + 上周 10m）：
  - 摘要 50m/5/3-of-7/+400%；3 根柱；Top Aqua 25m(3) / Cratecraft 25m(2)；
  - Prev → 10m/2/1-of-7；空周 → banner + 0 柱；
  - Export → “Weekly chart exported as PNG.”；
  - 真实进入 aqua-conduit → Play → Exit：今日 aqua 记录 0 → 1 play / 720ms，证明 ProgressContext 钩子生效；
  - 控制台 0 error、外网 0。
- 截图：`.scratch/shots/m10-weekly.png`、`.scratch/shots/m10-weekly-mobile.png`。
