# M6 · recommendation-engine（For You）

日期：2026-12-11
路由：`/recommend`
数据键：`recm.dismissed`
规则文档：`.harness/changes/DESIGN.md`

## 1. 目标与范围

基于本机游玩历史、收藏与评分，用可解释的加权规则给出推荐列表；每条推荐
至少附一句理由，并展示“为什么”规则面板。首页与 Header 均有入口。

不做：协同过滤、机器学习模型、云画像、跨设备推荐、A/B 实验。

## 2. 数据结构

```ts
// recm.dismissed
string[] // 去重、最多 100 个 gameId

interface Recommendation {
  game: Game;
  score: number;
  reasons: string[];        // 1–3 条人类可读理由
  breakdown: { label: string; points: number }[];
  kind: 'replay' | 'discover';
}
interface RecommendationResult {
  recommendations: Recommendation[];
  coldStart: boolean;
  signals: {
    categories: { label: string; weight: number }[];
    tags: { label: string; weight: number }[];
  };
}
```

规则权重、冷启动、排除条件、worked example 全部写在 `DESIGN.md`；
服务实现与文档逐条对应。

## 3. 交互流程

1. 首页 hero `FOR YOU`、Header 魔杖图标、移动菜单 `For You` → `/recommend`。
2. 首屏显示个性化信号 chip（Top 品类/Top 标签）或冷启动提示。
3. 推荐卡：缩略图、`New pick`/`Welcome back`、均分（有评分时）、标题、
   描述、1–3 条理由、`Play`、`Not interested`。
4. `Not interested` 写入 `recm.dismissed` 并立即从列表移除。
5. 已忽略数量 >0 时显示 `Restore n dismissed`，清空后重新参与推荐。
6. 底部 "How these picks are built" 展示规则摘要，并指向 `DESIGN.md`。
7. 页面在 progress/favorites/reviews 变化时自动重算（React 依赖更新）。

## 4. 边界情况

- 冷启动（无游玩/收藏/正评分）：返回热门品类推荐，`coldStart=true`。
- 所有候选被忽略：空态 + `Restore dismissals` + Browse 入口。
- 1–2★ 游戏：永不推荐（直到用户修改/删除评分）。
- 已游玩游戏：`replay` 标签，轻微降权 + 继续玩提示。
- 未游玩游戏：`discover` 标签，+2。
- `recm.dismissed` 损坏/非数组/非字符串：清洗为空或仅保留合法项。
- 输入 progress 含目录外 gameId：忽略该条，不崩溃。
- 相同数据重复计算：顺序完全一致（分数→标题）。
- `limit` 非法/过大：夹在 1–24。

## 5. 已知限制

- 规则基于 metadata，不理解玩法深度/难度/画面质量。
- 冷启动的“热门”是目录品类频次，不是真实玩家热度。
- 忽略记录只存本机；清站点数据后恢复。
- 无“更多类似”解释展开；breakdown 数值在数据结构中保留，UI 只展示理由。
- 推荐列表不包含被用户 1–2★ 评价的游戏。

## 6. 测试与验证

- `src/services/__tests__/recommendationEngine.test.ts`：13 用例 / 45+ 断言。
- 覆盖：亲和度排序、1–2★ 排除、replay/discover、理由非空、信号、limit/去重、
  dismissed 排除、确定性/输入不变、冷启动、空目录、dismissed 存储清洗。
- 浏览器冒烟（seed 游玩/收藏/评分）：
  - 非冷启动、出现品类/标签信号、每卡有理由；
  - `Not interested` 移除并写 `recm.dismissed`，`Restore` 恢复；
  - 首页 `FOR YOU` 入口可达；控制台 0 error、外网 0。
- 截图：`.scratch/shots/m6-recommend.png`、`.scratch/shots/m6-recommend-mobile.png`。
