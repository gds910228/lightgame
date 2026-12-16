# M5 · ratings-reviews（评分与评论）

日期：2026-12-11
路由：无新页面（`/game/:gameId` 详情页内新增区块）
数据键：`rate.reviews`

## 1. 目标与范围

在游戏详情页提供 1–5 星评分 + 文字评论；支持新增、编辑、删除；
列表页（GameCard）与详情页显示均分与评论条数。数据仅存本机。

不做：账号身份、跨设备同步、点赞/回复、敏感词审核、服务端聚合。

## 2. 数据结构

```ts
// rate.reviews
interface GameReview {
  id: string;        // review-<timestamp>[-n]
  gameId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  text: string;      // 去空白、最长 500，可为空（纯评分）
  createdAt: number;
  updatedAt: number;
}
interface ReviewsState { version: 1; reviews: GameReview[] }
interface RatingSummary { average: number | null; count: number }
```

- 同一游戏可有多条本机评论（匿名，展示为 “You”）。
- 均分保留 1 位小数：`Math.round(sum / count * 10) / 10`。
- `getAllRatingSummaries()` 供 M2 的 `sort=rating` 与列表徽标复用。

## 3. 交互流程

1. 详情页 `Ratings & Reviews` 区块：
   - 左：大号均分、星级、条数、5★→1★ 分布条。
   - 右：评分星（按钮）+ 评论 textarea（500 字计数）+ `Post review`。
   - 下：本机评论列表，含星级、时间、正文、`Edit`/`Delete`。
2. 提交前校验：未选星级 → “Choose a star rating from 1 to 5.”；
   超过 500 字 → 错误提示；纯评分允许。
3. 编辑：点击 `Edit` 回填星级/文本，按钮变 `Save changes`，可 `Cancel`。
4. 删除：立即从列表移除并重新计算均分（无二次确认，数据仅本机）。
5. 评论写入后通过 `lightgame:reviews-changed` 自定义事件 + `storage` 事件同步；
   `ReviewsProvider` 统一订阅，所有 GameCard 徽标即时更新。
6. 首页/搜索/浏览/专区列表的 GameCard 显示 `★ 4.5 (2)`；无评分显示 “No ratings yet”。
7. `/browse` 新增 `Top rated` 排序，按均分、条数、标题排序。

## 4. 边界情况

- 空评论：允许，列表显示 “Rating only.”。
- 非法评分（0/6/小数/字符串）：拒绝且不写 storage。
- 同一毫秒多条评论：id 自动追加 `-1/-2`。
- localStorage 损坏/版本不符：回退空状态，不阻塞页面。
- 非本机/未知 reviewId 的编辑/删除：返回错误或原状态。
- 评分写入失败（quota/隐私模式）：内存 UI 仍更新，服务返回 false；下一次加载回退已存数据。
- 评论正文含换行：保留换行，空白压缩为单空格，`break-words` 防溢出。
- 删除正在编辑的评论：表单重置。

## 5. 已知限制

- 所有评论都是匿名本机数据，不存在“其他玩家评分”；均分只反映本浏览器的评论。
- 无敏感词/垃圾内容审核；无防刷机制。
- 编辑不改变创建时间排序；评论按 `createdAt` 倒序。
- 删除不可撤销（设置中心备份可恢复）。
- `id` 以时间戳为主，跨设备合并可能冲突（本机场景可接受）。

## 6. 测试与验证

- `src/services/__tests__/reviewStorage.test.ts`：16 用例 / 50+ 断言。
- 覆盖：评分/文本校验、增改删、均分四舍五入、分布、批量汇总、id 唯一、
  迁移清洗、save/load、无 window 订阅、以及“不触碰 progress/favorites 键”的回归断言。
- 浏览器冒烟（aqua-conduit）：
  - 空态 0 条 → 未选星报错 → 4★ 得 4.0(1) → 2★ 得 3.0(2) → 编辑 5★ 得 3.5(2)
    → 删除 2★ 得 5.0(1)；
  - 首页 GameCard 显示 `5.0 (1)`；`/browse?sort=rating` 首位为 aqua-conduit；
  - 控制台 0 error、外网 0。
- 截图：`.scratch/shots/m5-reviews.png`、`.scratch/shots/m5-reviews-mobile.png`。
