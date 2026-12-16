# M1 · global-search（全站搜索）

日期：2026-12-11
路由：`/search`
数据键：`srch.recent`（最近搜索，最多 8 条）

## 1. 目标与范围

为 122 款游戏提供统一搜索入口：Header 搜索框、`/` 全局热键、独立 `/search` 页面。
搜索字段覆盖标题、描述、标签、分类；支持大小写/标点/重音归一化、子串匹配、
有序子序列匹配和 1–2 个字符的拼写容错。结果按相关度排序并高亮命中词。

不做：后端搜索、拼音搜索、图片/语义搜索、跨语言翻译。

## 2. 数据结构

```ts
// srch.recent
interface RecentSearchesV1 {
  version: 1;
  queries: string[]; // 去重、最新在前、最多 8 条
}
```

页面状态只来自 URL：`/search?q=<query>`。`?search=<query>` 作为旧首页搜索链接的
兼容输入保留（`readSearchQuery` 优先读 `q`，其次读 `search`）。

搜索结果不持久化，全部由 `searchGameCatalog(games, query)` 纯函数派生。

## 3. 搜索算法

1. **归一化**：小写、NFKD 去重音、非字母数字转空格、压缩空白。
2. **分词**：最多 6 个 token；token 之间是 AND 语义，每个 token 必须命中至少一个字段。
3. **字段权重**（每 token）：
   - 标题全等 +18 / 词全等 +13 / 子串 +9 / 模糊 +4.5
   - 标签全等 +6 / 子串 +4 / 模糊 +2
   - 分类全等 +5 / 子串 +3.5 / 模糊 +1.5
   - 描述子串 +2 / 模糊 +0.5
4. **额外加权**：所有 token 都在标题中 +6；多 token 连续出现在标题中 +8。
5. **模糊匹配**：子串优先；长度 ≥3 时接受词内有序子序列；长度 ≥6 接受编辑距离 ≤2，
   否则 ≤1。
6. **排序**：总分降序，同分按标题字母序，保证确定性。

无结果时从真实标签/分类/标题中挑选相近候选（前缀、包含、子序列、编辑距离），
按相关度与目录频次排序，最多 8 条。空查询空态展示目录中频次最高的标签/分类。

## 4. 交互流程

1. Header 搜索框（桌面常驻；移动端点击图标展开）提交后跳转 `/search?q=...`。
2. 任意页面按下 `/`（焦点不在输入框/可编辑区域）聚焦 Header 搜索框；移动端自动展开。
3. `/search` 页面包含大搜索框、最近搜索、热门词、结果列表。
4. 结果卡片显示缩略图、标题/描述高亮、分类与标签 chip、收藏按钮；点击进入详情页。
5. 无结果时展示“No games matched …”、相关建议 chip 和 Browse 入口。
6. 最近搜索可点击复搜、可一键清空。

## 5. 边界情况

- 空查询：不返回结果，展示热门词与搜索提示。
- 纯标点/超长查询：归一化后为空；查询截断到 80 字符。
- localStorage 不可用/损坏：最近搜索返回空数组，不阻塞搜索。
- 图片加载失败：隐藏图片，露出底层游戏手柄图标，不产生控制台未捕获异常。
- 同分结果：按标题字母序稳定排序。
- 旧链接 `/?search=x`：首页仍支持；Header 新搜索统一走 `/search?q=x`。

## 6. 已知限制

- 模糊匹配是启发式，不做真正的拼写模型；极短查询（1–2 字符）只做子串匹配。
- 不索引游戏内文本/关卡名，仅索引 metadata（标题/描述/标签/分类）。
- 不记录搜索分析；`srch.recent` 仅保存在本机。
- 高亮只覆盖精确子串；拼写容错命中的词不会高亮。

## 7. 测试与验证

- `src/services/__tests__/searchService.test.ts`：18 个用例 / 40+ 断言。
- 浏览器冒烟：`/search?q=neon` 4 条结果、`sokoban` 命中 Cratecraft、无结果建议、
  `/` 热键聚焦 Header 输入框、控制台 0 error、外网请求 0。
- 截图：`.scratch/shots/m1-search.png`、`.scratch/shots/m1-search-mobile.png`。

## 8. 运行时外网治理（本模块连带修复）

原站点 `index.html` 引用 Google Fonts、FontAwesome CDN 与 Google Analytics。
为满足“运行时零外部请求”，本次已：
- 将 FontAwesome 6.4.0 CSS 与 4 个 woff2 自托管到 `public/vendor/fontawesome/`；
- 将 Press Start 2P / Space Grotesk 的 8 个 woff2 自托管到 `public/vendor/fonts/`；
- 移除 Google Analytics 脚本与外部 preconnect/dns-prefetch。

审计结果：平台页面加载产生的 external requests = 0。游戏 iframe 内容不在本次平台
模块审计范围内；本地游戏全部使用站内资源。
