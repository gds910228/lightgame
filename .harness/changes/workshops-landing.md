# /workshops 创造工坊专区

## 实现

- 新增 `WorkshopsPage.tsx` 与 `/workshops` 路由；通过现有 `getGamesByCategory('Workshop')` 从 games.json 过滤，复用 GameCard、SEO、加载/错误/空状态和响应式网格。
- 页面说明编辑器、可解性验证、LGW1 分享和 UTC 每日挑战；数量随清单自动增长，不写死 6 或 8。
- Header 桌面导航、MobileMenu、MobileBottomNav 和首页 Hero 添加入口；CategoryFilter 增加 Workshop 图标。
- 不改 games.json 手工内容，不新增外域，不引入依赖。

## 实测

- `npm run lint`：0 warning。
- `npm run build --workspace=packages/app`：tsc + Vite 成功，155 modules，dist 产出存在。现有 Browserslist 数据过期提示不影响构建。
- Chromium 访问构建后的 `/workshops`：成功显示 6 张当前 Workshop 卡，id 为 cratecraft/leapforge/marble/numa/penta/pinlight；最终新增两款会自动加入。
- 路由 console error 0；截图与结果在 `.scratch/autotest/site/workshops.{png,json}`。
- 主站现有 Google Analytics、Google Fonts 和 Font Awesome CDN 请求属于基线主应用依赖，并非本页面新增请求；八款游戏自身的零外网审计独立进行，不混淆两者。

## 最终 8 款复核

- 最终 build/lint 已重跑成功；`/workshops` 实载显示 8 张卡，新增 puttforge 与 tiltmaze 自动进入过滤结果。
- 最终证据：`.scratch/autotest/site/workshops-final.{png,json}`，路由 console error 0；完整输出见 `final-report.md`。
