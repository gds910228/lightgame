# M8 · accessibility-pass（无障碍与键盘导航治理）

日期：2026-12-11
范围：首页、游戏详情、三大专区（Duels / Workshops / Duel Records / Achievements）、
全部新增页面（Search / Browse / Profile / Favorites / Recommend / Settings）与 404。
无新路由；工具服务：`src/services/accessibility.ts`。

## 1. 治理目标

- 键盘可达：Tab 顺序合理、焦点可见、无键盘陷阱、弹层可 Esc 关闭。
- 语义化：header/main/footer/nav 地标、单一 h1、标题层级不跳级、表单有 label。
- 对比度：正文/次要文本达到 WCAG AA（普通文本 ≥4.5:1）。
- 跳转链接：首个 Tab 可跳过导航直达主内容。
- 图片替代文本：装饰图 `alt=""`，内容图有可读名称。
- 动效：尊重 `prefers-reduced-motion`（M7 已落地）。

不做：全站 axe 自动化修复、屏幕阅读器实机测试、WCAG AAA 全站认证。

## 2. 治理前后对比清单

| # | 项目 | 治理前 | 治理后 | 证据 |
|---|---|---|---|---|
| 1 | 跳转主内容 | 无 skip link；main 无 id | 首个 Tab 聚焦 “Skip to main content”，Enter 后焦点到 `main#main-content` | M8 audit `firstTab` / `afterSkipEnter` |
| 2 | 地标 | header/footer 有，main 无 id；nav 不完整 | 每页 1 header / 1 main / 1 footer / ≥2 nav；main id=`main-content` | 17 条路由 audit |
| 3 | 页面 h1 | Header logo 使用 `<h1>`，与页面 h1 重复；筛选后的首页无 h1 | logo 改 `<span>`；筛选首页加 sr-only h1；每页唯一 h1 | 17 页 heading audit 0 issue |
| 4 | 标题层级 | 部分页面 h1→h3 跳级（推荐页） | 推荐页加 sr-only h2；所有页面 0 跳级 | heading audit |
| 5 | 焦点可见 | Tailwind `focus:outline-none` 多处无替代 | 全局 `:focus-visible` 2px 霓虹蓝（`!important`），skip-link 高亮 | firstTab `outline: solid 2px` |
| 6 | 图标按钮名称 | Header 图标按钮/链接无 aria-label；Share 无名称 | 全部补 `aria-label`；移动菜单/搜索/分享/退出全屏均有名称 | control-name audit 0 missing |
| 7 | 当前页状态 | 导航无 aria-current | Header / MobileBottomNav 当前项 `aria-current="page"` | audit / code |
| 8 | 收藏按钮 | 无 `aria-pressed` | `aria-pressed` + `role=status` toast | code |
| 9 | 卡片嵌套交互 | GameCard 的 `<button>` 嵌在 `<a>` 内（非法） | 改为 `<article>` + 单个 stretched link，收藏按钮为 sibling，z-index 分层 | code / 冒烟点击 |
| 10 | 移动菜单 | 标题中文“菜单”；无 dialog 语义/焦点管理 | 英文 “Menu”；`role=dialog aria-modal`；打开聚焦关闭键；Esc 关闭；Tab 焦点陷阱 | mobile audit `menu` |
| 11 | 表单 label | 新页面已带 label；旧页部分无 | 17 桌面路由 + 8 移动路由 `unlabeledControls = 0` | audit |
| 12 | 图片 alt | 部分 `<img>` 无 alt | 全站 `imagesWithoutAlt = 0`；卡片装饰图 alt=""，链接有 aria-label | audit |
| 13 | 关键词高亮/评分 | 图形状态只有颜色 | 评分按钮 `aria-pressed` + 星级文本；高亮 `<mark>` 可读 | code |
| 14 | 动效 | 无 reduced-motion 开关 | M7 `data-reduced-motion` + CSS 近零动画 | M7 smoke |
| 15 | 搜索热键 | M1 已有 | `/` 仍聚焦 Header 搜索；不劫持输入框 | keyboard audit |
| 16 | 控制台/外网 | — | 全部审计路由 0 error / 0 external | wave reports |

## 3. 对比度修复表

页面背景：`#0a0e27`（dark-bg），卡片：`#151934`（dark-card）。

| 用途 | 治理前 | 比值 | 治理后 | 比值 | 结论 |
|---|---|---:|---|---:|---|
| 次要正文（页背景） | `#6b7280` (gray-500) | 3.93:1 | `#9ca3af` (gray-400) | 7.49:1 | Fail AA → AAA |
| 次要正文（卡片） | `#6b7280` | 3.56:1 | `#9ca3af` | 6.78:1 | Fail AA → AAA |
| 更弱正文 | `#4b5563` (gray-600) | 2.51:1 | `#9ca3af` | 7.49:1 | Fail → AAA |
| 面包屑当前项 | `#374151` (gray-700) | 1.84:1 | `#d1d5db` (gray-300) | 12.90:1 | Fail → AAA |
| 正文/标题（Privacy/Terms/Contact/404） | `#111827` (gray-900) | ≈1.1:1 | `#ffffff` | 19.00:1 | Fail → AAA |
| 浅色卡片正文（详情/关于/联系） | `#374151` / `#4b5563` on white | 10.3 / 7.6 | 保持不变 | 通过 | 无需改动 |

修复文件：HomePage、GameDetailPage、PrivacyPolicy、TermsOfService、ContactUs、NotFoundPage、
AchievementsPage、DuelRecordsPage、Breadcrumb、Footer、CategoryFilter、MobileMenu、
GameRatingBadge、GameReviewsSection、RatingStars 及 6 个新增页面。

## 4. 键盘走查证据

`m8-keyboard.mjs`（真实 CDP 键盘事件，非 JS 赋值）：

1. `/` → Header 搜索框聚焦（`desktop-header-search`）→ 输入 `sokoban` → Enter
   → `/search?q=sokoban`，1 条结果 Cratecraft Workshop。
2. `/browse` → 聚焦 `Puzzle` 分类按钮 → Enter → `?category=Puzzle`，36 条结果，
   `aria-pressed=true`。
3. `/settings` → 聚焦音量滑块 → 两次 ArrowRight → 滑块 72，`setg.settings.volume=0.72`。
4. `/game/aqua-conduit` → 聚焦 5 星按钮 → Enter → `aria-pressed=true`。
5. 移动端菜单：打开后焦点在 “Close menu”，`role=dialog aria-modal=true`，Esc 关闭。
6. 首个 Tab = skip link，Enter 后焦点 `main-content`。

## 5. 自动化审计结果

- 桌面 17 条路由：heading issues 0、missing control names 0、unlabeled controls 0、
  imagesWithoutAlt 0、console error 0、external 0。
- 移动 8 条路由（375×812）：同上全部 0；移动菜单 dialog/focus/Esc 全部通过。
- 证据：`.scratch/audit/wave3-a11y.jsonl`、`wave3-a11y-mobile.jsonl`、`a11y-*.json`。
- 截图：`.scratch/shots/m8-home.png`、`.scratch/shots/m8-mobile-menu.png`。

## 6. 测试

- `src/services/__tests__/accessibility.test.ts`：12 用例 / 45+ 断言。
- 覆盖：hex 解析、相对亮度、黑白 21:1、灰 500 失败/灰 400 通过、AA/AAA/大文本、
  标题层级审计、roving tabindex、focusable selector、`/` 热键回归。
- 既有功能回归：`isSearchHotkey`/`isEditableTarget` 断言保证 M1 热键未被破坏；
  全站 17 路由回归见波次三报告。

## 7. 已知限制

- 游戏 iframe 内部的无障碍取决于各游戏自身；平台只保证外层 iframe title 与退出按钮。
- 未做 NVDA/JAWS/VoiceOver 实机朗读测试；结论来自语义/键盘/对比度静态与浏览器自动化审计。
- 部分既有小图标按钮的触控目标 <44px（历史样式），新页面统一 ≥36–44px。
- 颜色对比按 sRGB 计算；未覆盖浏览器强制高对比模式。
