# I18N · 站点国际化骨架（zh/en）

日期：2026-12-11
范围：全站语言上下文 + 设置中心切换 + 新增 10 个模块页面文案迁移
数据键：复用 `setg.settings`，新增字段 `language: 'en' | 'zh'`

## 1. 目标与范围

- 文案抽取为语言包：`src/i18n/en.ts`（源语言，默认）与 `src/i18n/zh.ts`。
- 默认语言 English；设置中心新增 Language 区块，可即时切换并持久化。
- 本期至少完成新增 10 个模块页面及共享壳层（Header/Footer/移动导航/通用组件）迁移：
  M1 搜索、M2 筛选浏览、M3 玩家中心、M4 收藏夹、M5 评分评论、M6 推荐、
  M7 设置中心、M8 无障碍治理文案、M9 游戏对比、M10 每周报告。
- 切换语言后同步 `<html lang>`、日期 locale、`aria-*` 与页面标题/描述。

不做：路由级 SSR i18n、按 URL 前缀分语言、游戏内容（标题/分类/描述）翻译、
第三方页面（About/Privacy/Terms/Contact 等既有静态页）全量迁移、RTL。

## 2. 数据结构

```ts
// setg.settings（向后兼容扩展）
interface LightGameSettings {
  version: 1;
  volume: number;
  mute: boolean;
  reduceMotion: 'system' | 'on' | 'off';
  language: 'en' | 'zh'; // 新增，默认 'en'
}

// en.ts：扁平键字典，作为 TranslationKey 的唯一来源
export const en = { 'nav.search': 'Search', ... } as const;
export type TranslationKey = keyof typeof en;

// zh.ts：类型为 Record<TranslationKey, string>，缺键会在 tsc 阶段报错
```

- 键命名：`<domain>.<camelCase>`，域包括 common/nav/a11y/search/browse/profile/
  favorites/reviews/rating/gameCard/recommend/settings/compare/weekly/footer/
  gameDetail/gameProgress。
- 插值：`{name}`；复数：最小 ICU 子集
  `{count, plural, one {…} other {…}}`（英文 one/other；中文两分支同义）。
- 缺失键顺序：目标语言 → 英文 → 键名本身；未知占位符保留 `{name}` 而不是 undefined。
- `sanitizeLanguage`：仅接受 `en`/`zh`，其他值（含旧版本无 language 字段）回退 `en`。
- `htmlLanguage`：en→`en`，zh→`zh-CN`；`localeFor`：en→`en-US`，zh→`zh-CN`。

## 3. 架构

```
SettingsContext (localStorage: setg.settings)
        │ settings.language
        ▼
I18nProvider ── t(key, params) / language / locale / setLanguage
        │
        ├── useEffect: document.documentElement.lang = htmlLanguage(language)
        └── useMemo: 稳定 context value，语言变化时只重算一次
```

- `I18nProvider` 位于 `SettingsProvider` 内、其余 Provider 外，保证所有页面/组件可用。
- `setLanguage` 调用 `updateSettings({ language })`，沿用设置中心既有的持久化与广播。
- 组件只依赖 `useI18n()`；服务层不依赖 React，日期/周标签通过 locale 参数注入。
- 推荐理由由 `reasonCodes`（code + params）驱动翻译，服务层保留英文 `reasons` 作为
  非 React/测试场景的后备。

## 4. 迁移覆盖

| 模块 | 路由 | 迁移内容 |
| --- | --- | --- |
| M1 搜索 | `/search` | 标题、搜索框、最近搜索、结果计数/空态、提示、Compare 入口 |
| M2 浏览 | `/browse` | 筛选器分组、排序、已选条件、结果计数、空态、分享视图 |
| M3 玩家中心 | `/profile` | 统计卡、最近游玩、对战、工坊、置顶、日期 locale |
| M4 收藏夹 | `/favorites` | 列表管理、重命名/删除确认、空态、批量操作、状态播报 |
| M5 评分评论 | 游戏详情 | 星级 aria、评论表单/排序/空态、错误映射、日期 locale |
| M6 推荐 | `/recommend` | 规则说明、理由（reasonCodes）、冷却/恢复、空态 |
| M7 设置 | `/settings` | 音量/静音/测试音、动画三态、语言切换、备份导入导出 |
| M8 无障碍 | 全局 | skip link、导航 aria、焦点可见、移动搜索按钮、Modal 标签 |
| M9 对比 | `/compare` | 表头/行标签、玩家模式、最近对比、空态、日期 locale |
| M10 周报 | `/weekly` | 周切换、汇总、图表 title/desc、Top 游戏、导出状态、周/日 locale |

共享壳层：Header、MobileMenu、MobileBottomNav、Footer、Breadcrumb、SearchBar、
CategoryFilter、GameCard、RatingStars、GameRatingBadge、CompareToggle、CompareBar、
GameProgressCard、ShareButton、GameReviewsSection、Layout。

## 5. 交互流程

1. `/settings` → Language → English / 简体中文。
2. 点击后立即写 `setg.settings.language`，`I18nProvider` 重渲染，当前页文案即时更新。
3. `<html lang>` 同步；日期（最近游玩、评论、周报、备份时间）随 locale 变化。
4. 刷新页面后从 localStorage 恢复；损坏/未知值回退英文。
5. 移动端底部导航的搜索按钮通过 `data-search-toggle` + `#mobile-header-search`
   定位，不再依赖英文 aria/placeholder。

## 6. 边界情况

- 旧设置 payload 无 `language` → `sanitizeSettings` 补 `'en'`，不丢其他字段。
- 非法语言（`'fr'`、数字、null）→ 回退 `'en'`。
- 语言包缺键 → 英文回退；英文也缺 → 显示键名，不抛异常。
- 复数 count 缺失 → 走 other 分支并保留占位符行为一致。
- localStorage 不可用/写入失败 → 当前会话仍可切换（内存状态），刷新回默认。
- 游戏数据本身为英文（标题/分类/标签/描述），本期不翻译；界面框架文案全部可切换。
- 用户生成内容（收藏夹名、评论正文）原样保留，不做机器翻译。

## 7. 已知限制

- 仅覆盖新增 10 个模块及其共享组件；About/Privacy/Terms/Contact/Workshops 等
  既有页面仍为英文，后续按同一 `t()` 模式渐进迁移。
- 游戏分类/标签来自数据文件，中文界面下仍显示英文分类名。
- 复数规则仅实现 one/other，不覆盖 zero/few/many 等完整 ICU。
- 语言偏好保存在本机 localStorage，不跨设备同步。
- 无语言自动探测（不读取 `navigator.language`），默认始终英文，避免首屏闪烁。

## 8. 测试与验证

- `src/i18n/__tests__/i18n.test.ts`：10 用例 / 30+ 断言
  - zh 与 en 键集合完全一致（无缺失、无多余）、无空文案；
  - 默认语言 en；en/zh 同键不同值；
  - `{name}` 插值、未知占位符保留、one/other 复数（en 1/0/12，zh 1/12）；
  - 缺失键回退键名；`isLanguage`/`htmlLanguage`/`localeFor`；
  - `sanitizeLanguage` 与 `setg.settings` 持久化回归。
- `settingsStorage.test.ts`：新增 language 默认值、非法值回退、zh 持久化断言。
- 既有 17 个测试文件全部保持通过；新增后共 18 文件 / 232 用例。
- 浏览器冒烟：切换 zh 后逐页检查 10 个模块文案、`html lang`、刷新持久化、
  控制台零报错、零外部请求、375px 无横向溢出。
