# M2 · facet-browse（多维筛选）

日期：2026-12-11
路由：`/browse`
数据键：`brws.saved`（本机保存的筛选视图，最多 12 条）

## 1. 目标与范围

给 122 款游戏提供可分享的多维筛选页：品类/专区、标签、单人/双人/多人。
筛选状态完全参数化到 URL，复制地址即可复现同一结果。与首页顶部标签栏
（`/?category=`）互不干涉：首页仍走原有 CategoryFilter，新页面只读 `/browse` 参数。

不做：服务端筛选、全文索引、跨设备同步、标签同义词合并。

## 2. URL 契约

```text
/browse?q=<keyword>&category=<A,B>&tag=<x,y>&players=single,two-player&sort=title
```

| 参数 | 含义 | 规则 |
|---|---|---|
| `q` | 页内关键词 | 复用 M1 `searchGameCatalog`，按相关度排序 |
| `category` | 品类/专区，多选 | 逗号分隔；维度内 OR |
| `tag` | 标签，多选 | 逗号分隔；维度内 OR |
| `players` | 单人/双人/多人，多选 | 维度内 AND（同时勾选=必须都支持） |
| `sort` | `relevance` / `title` / `category` / `rating` | 非法值回退 `relevance` |

- 空值不写入 URL；`sort=relevance` 省略，保证同一状态的 URL 唯一。
- 解析时去重（大小写不敏感）、过滤未知 player/sort、忽略 `?search=`（不劫持首页旧参数）。
- `buildBrowseHref` / `serializeBrowseState` 用于分享与保存。

## 3. 数据与推断

`Game` 没有 players 字段，`playerModesForGame` 从类别/标签/文本保守推断：

- **two-player**：类别含 `Duel`/`Local Multiplayer`，或标签含
  `1v1`/`local-multiplayer`/`two-player`/`2-player`/`versus`/`pvp`，或文本出现 duel/1v1/local multiplayer。
- **multiplayer**：类别含 `Multiplayer`，或标签含 `multiplayer`/`online`/`io`/`mmo`，或文本出现 `.io`/online。
- **single**：显式 `single-player`/`solo`/`ai` 信号，`Duel` 类别（AI 对手），或完全没有对战信号。
- 至少返回一个模式；Duel 游戏同时是 single + two-player。

标签/品类拆分：字符串 `"Action,Roguelite"` 与数组元素都按逗号拆成单标签，复用
`splitGameCategories`，保持与既有 CategoryFilter 一致。

保存的筛选视图：

```ts
// brws.saved
interface SavedBrowseFilter {
  id: string;          // filter-<timestamp>[-n]
  name: string;        // 去空格、最长 40
  query: string;       // 不含 "?" 的 URL 参数串
  createdAt: number;
}
```

最多 12 条；损坏/非数组数据回退空数组；同毫秒保存通过后缀避免 id 冲突。

## 4. 交互流程

1. Header / 移动菜单进入 `/browse`。
2. 左侧（桌面）或结果下方（移动）是筛选面板：关键词、品类、Players、标签、Saved filters。
3. 任意筛选变更立即写回 URL（`replace`），结果与 facet 计数同步更新。
4. “Active” 行展示当前条件 chip，可单个移除；`Clear all` 清空全部。
5. `Share view` 复制当前完整 URL；剪贴板不可用时提示从地址栏复制。
6. 保存筛选：输入名称 → 写入 `brws.saved`；点击已保存项应用，× 删除。
7. 移动端结果优先展示，顶部 “Filters (n)” 锚点跳到筛选面板，面板顶部 “Back to results” 返回。

## 5. 边界情况

- 0 结果：显示 “No games match this combination.” + Reset filters。
- 未知 player/sort/重复 CSV：解析时静默清洗。
- 标签超过 18 个：默认收起，`Show all 320 tags` 展开。
- localStorage 损坏/不可用：Saved filters 为空，不阻塞筛选。
- 分享 URL 含空格/逗号：`URLSearchParams` 编码；解析可逆。
- `rating` 排序在 M5 前无评分数据时回退标题序（M5 接入后按均分）。

## 6. 已知限制

- 玩家模式是 metadata 推断，不是游戏运行时能力探测；个别游戏可能被归类到多个模式。
- 维度内 OR / Players 维度内 AND 是产品选择，未提供“全部满足（AND）”标签模式。
- facet 计数基于全目录（不随已选条件收窄），便于发现其他组合。
- 不检测游戏实际在线/离线能力。

## 7. 测试与验证

- `src/services/__tests__/browseFilters.test.ts`：24 个用例 / 60+ 断言。
- 覆盖：URL 往返、非法参数、OR/AND 组合、关键词+筛选、三种排序、facet 计数、
  Saved filters 增删/上限/损坏/同毫秒 id、旧 `?search=` 不劫持、逗号分类回归。
- 浏览器冒烟：122→Duel 5→+Two Player 5→+tag duel 5；深链
  `/browse?category=Duel&players=two-player&sort=title` 5 条；Clear all 回到 122；
  控制台 0 error、外网 0。
- 截图：`.scratch/shots/m2-browse.png`、`.scratch/shots/m2-browse-mobile.png`。
