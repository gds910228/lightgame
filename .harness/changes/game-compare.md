# M9 · game-compare（游戏对比页）

日期：2026-12-11
路由：`/compare`
数据键：`cmp.pick`（当前选择，最多 3 个）、`cmp.recent`（最近对比，最多 6 组）

## 1. 目标与范围

选择 2–3 款游戏并排对比：品类、标签、玩家模式、均分/我的评分、收藏状态与收藏夹、
游玩进度、对战战绩、工坊记录、操作说明与描述。支持从搜索/筛选结果发起对比，
对比状态可分享（URL），并保留最近对比历史。

不做：超过 3 款、导出对比图片、跨设备同步、服务端对比。

## 2. 数据结构

```ts
// cmp.pick
{ version: 1, gameIds: string[] }        // 去重，最多 3

// cmp.recent
{ version: 1, sets: Array<{ id, gameIds: string[2|3], createdAt }> } // 最多 6

// URL
/compare?games=<id1>,<id2>[,<id3>]
```

- URL 是分享真相源；无 URL 时使用 `cmp.pick` 并在进入页面后回填 URL。
- `parseCompareIds` 接受 `games`/`ids`，去重、截断到 3；不足 2 款显示引导空态。
- 对比列由 `buildComparison` 纯函数拼装：
  - 目录：`splitGameCategories`、`tags`、`playerModesForGame`
  - 评分：`getGameRatingSummary` + 最新一条本人评分
  - 收藏：`listsForGame`（收藏夹名称）
  - 进度：`lightgame-progress`
  - 对战：`loadDuelRecords`
  - 工坊：`loadWorkshopRecords`
- `getCompareHighlights` 计算 Best rated、Most played、共享品类/标签。

## 3. 交互流程

1. 首页/搜索/筛选结果卡片上的“Compare”按钮（`aria-pressed`）加入选择。
2. 选择 1 款时底部 CompareBar 提示 “Select one more”；2–3 款时出现 `Compare now`。
3. 第 4 款：CompareToggle 变为 disabled，`aria-label="Comparison is full (3 games)"`。
4. `/compare` 读取 URL，渲染语义化 `<table>`：属性为首列，游戏为列；
   移动端表格横向滚动，提示 “Swipe sideways…”。
5. 表头可 Remove；移除后 URL/选择同步；少于 2 款回到引导空态。
6. `Share comparison` 复制当前 URL。
7. 每次打开有效的 2–3 款对比，写入 `cmp.recent`；最近对比 chip 可一键重开，支持 Clear history。

## 4. 边界情况

- URL 含重复/未知/空 id：去重、过滤未加载游戏；不足 2 个有效游戏 → 空态。
- 选择超过 3 个：拒绝新增（不替换），UI 明确提示已满。
- `cmp.pick`/`cmp.recent` 损坏/版本不符：回退空状态。
- 最近对比少于 2 款：不写入历史；相同组合再次打开会更新时间而不是重复插入。
- 游戏无评分/无进度/非对战/非工坊：对应单元格显示 “—/Not played yet/Not a duel game/Not a workshop game”。
- 收藏夹 0 个或多个：显示 “Not favorited” 或全部收藏夹 chip。
- 移动端宽表：只让表格容器滚动，`main` 加 `min-w-0` 防止整页被撑宽。
- 无 URL 但上下文已有选择：进入 `/compare` 后 `replace` 回填 URL。

## 5. 已知限制

- 对比字段来自 metadata 与本地记录，不探测运行时能力。
- 最多 3 款为产品约束；不支持任意数量。
- 最近对比仅本机保存；清除站点数据后丢失。
- 对比表格在 375px 需要横向滑动；未做卡片式重排。

## 6. 测试与验证

- `src/services/__tests__/compareService.test.ts`：13 用例 / 55+ 断言。
- 覆盖：URL 解析/序列化/上限/去重、2–3 款守卫、选择增删/满员拒绝、
  `cmp.pick`/`cmp.recent` 读写/清洗/去重/上限、对比列拼接（评分/收藏/进度/对战/工坊）、
  空数据、Best/Most/Shared 高亮、输入不变性回归。
- 浏览器冒烟：
  - 首页依次选择 Aqua/Cratecraft/Duel Tank → 2/3 → 3/3；
  - 第 4 款 disabled，选择数保持 3；
  - Compare now → `/compare?games=…`，3 列、10 行属性、评分 5.0/4.0/3.0、
    My Favorites/Co-op、游玩进度、Duel/Workshop 记录均出现；
  - Remove 后 URL 与列数变 2；`cmp.recent` 写入 2 组；最近对比区可见；
  - 375px 页面 `innerWidth=375`、`bodyScrollWidth=375`，无整页横向溢出；
  - 控制台 0 error、外网 0。
- 截图：`.scratch/shots/m9-compare.png`、`.scratch/shots/m9-compare-mobile.png`。
