# 创造工坊 · 波次一自检报告

日期：2026-12-04。范围：F `leapforge-workshop` + L1 `cratecraft-workshop`。两款均按独立闭环完成，未 push。

## 1. 结论与交付

| 游戏 | 独立提交 | 页面 autotest 连续两轮 | 官办关可解性 | 控制台 | 外网 | 结束状态 |
|---|---|---:|---|---|---|---|
| 跃铸工坊 / Leapforge | `6e5d3d5 feat(game): leapforge-workshop Leapforge Workshop` | **82/82 ×2** | 30/30 真实物理参考路线 + 聚合 `official-all` | error/warning 0，BOOTERR 0 | CDP 0，`__NET.external=0` | title |
| 箱造工坊 / Cratecraft | 本款提交 `feat(game): cratecraft-workshop Cratecraft Workshop` | **90/90 ×2** | 24/24 运行时求解器 + 生产 reducer 回放 + 聚合 `official-all` | error/warning 0，BOOTERR 0 | CDP 0，`__NET.external=0` | title |

两款的强制前 8 项、输入模拟、分享合法往返、payload/checksum 篡改拒绝、namespace/canonical 拒绝、best 恢复、两条上报帧序均在套件内。每款测试结束恢复全部 localStorage 原值并回标题。

证据目录：
- `.scratch/autotest/leapforge-workshop/round-{1,2}.json`、同名 PNG、`editor.png`、`play.png`、`flow.json`、`flow-win.png`、`mobile-play.png`。
- `.scratch/autotest/cratecraft-workshop/round-{1,2}.json`、同名 PNG、`editor.png`、`play.png`、`flow.json`、`flow-win.png`、`mobile-play.png`。

## 2. 可解性与真实全流程

### F · Leapforge

- 30 张官办关都有静态嵌入的输入 RLE；每关逐帧调用生产 `PlatformWorld`，相同碰撞/弹簧/敌人/传送门逻辑真正到 `complete`，不是布尔标记。
- 自定义搜索有节点与帧数上限；6 帧粗搜索失败后以 2 帧量子重试，候选解必须重新从出生点完整回放。第 13 关去掉 ref 后实测找到 293 帧路线。
- **完整实测闭环**：真实画布放块和重命名 → 导出 1659 字符分享码 → UI 导入后编码逐字段一致 → 搜索 262 帧路线 → 试玩到终点，1557 分；未使用 `forceWin`。
- CDP 真实 `ArrowRight` 与 430×820 移动 touchStart 分别打通第 1 关，均 270 帧、1855 分。

### L1 · Cratecraft

- 24 关每关现场调用推动 BFS 求解器，返回完整 UDLR，再由生产 reducer 逐步重放到 `won`；par 等于 BFS 最少推动数，24 条返回路线均可获三星。
- 最终独立 Node 复核约 0.81 s；第 24 关已重写为综合终稿，42 步、11 推、34728 状态，低于默认 50000 上限。
- 24/24 官办关分享码完整逐字段往返。
- **完整实测闭环**：真实画布加墙和重命名 → 导出 355 字符分享码 → UI 导入一致 → 求解 4 步/3 推 → 真实排队移动到 `won`，1340 分、三星。
- CDP 真实方向键与 430×820 移动 touchStart 分别完成第 1 关，均 1 步/1 推。

## 3. 控制台与外网审计摘录

```json
{"leapforge-round-1":{"pass":82,"fail":0,"console":[],"boot":[],"external":[],"netExternal":0,"mode":"title"}}
{"leapforge-round-2":{"pass":82,"fail":0,"console":[],"boot":[],"external":[],"netExternal":0,"mode":"title"}}
{"cratecraft-round-1":{"pass":90,"fail":0,"console":[],"boot":[],"external":[],"netExternal":0,"mode":"title"}}
{"cratecraft-round-2":{"pass":90,"fail":0,"console":[],"boot":[],"external":[],"netExternal":0,"mode":"title"}}
```

所有贴图为 Canvas 程序化绘制，音效为 WebAudio 合成；未询问或调用任何外部素材生成服务。两张 640×360 JPEG 均为实机游玩画面，另保留编辑器实机截图；无纯色占位图。

## 4. 评审与修复记录

- F 独立复审确认 3 个 Important 全部修复：去 ref 的第 13 关搜索粒度、空操作清空 redo、画布外释放残留笔画。另有左升坡 HTML 属性、调试失败事件重复、base64url 测试错误切分等均已修复并回归。
- L1 独立复审确认 2 个 Important 全部修复：六关三星移动预算不可达、可变对象陈旧 modelCache。第 24 关难度倒退的 Minor 也已重写。修复后 24/24 求解见证三星，最大 moves/par=6.25。
- 首轮失败均如实保留在开发过程记录中；本报告只将最终连续两轮全绿记为达标。

## 5. 集成管线与数量

每款均执行：

```text
npm run sync-games && npm run build:games:list   # 第一遍
npm run sync-games && npm run build:games:list   # 第二遍，归一化缩略图
npm run validate:games
从 games.json 拼接再生 packages/app/public/sitemap.xml
```

- 波次一结束：`games.json=116`，sitemap=117（首页+116）。
- 两款 id、metadata、Workshop 分类、英文 description/controls、games.json 条目、sitemap 条目和 public 副本均核验。
- 两款源码目录与 public 对应目录 `diff -qr` 一致；单款资产均约 0.2 MB，远低于 15 MB。
- 未改主应用业务代码，未 push。

### 基线决策记录

上传基线的 `snake-arena/` 缺少 metadata，未改动代码时 validate 已失败；现有 games.json 又有 `snake-arena-multiplayer` 条目。为保持既有 114 款规模和路由，在独立基线提交 `3f68c66` 恢复该元数据。原 1games.io 预检在本环境返回 403，因此按源码现状使用本地接入元数据，不新增任何外域。该修复不属于六款 Workshop，也没有增加游戏目录数。

## 6. 遗留问题（非阻断）

- F 的连续物理搜索、L1 的节点截断都不是“不可解”数学证明；UI 和 DESIGN 均明确说明。L1 死锁剪枝只覆盖安全角落与简单 2×2 freeze，不声称覆盖所有模式。
- Safari/Firefox、实体 iOS/Android、真实系统剪贴板/Web Share 权限及扬声器主观听感未实测；双端结论来自本机 Chromium 的真实键鼠/触摸事件与响应式截图。
- 未做低端手机长时间性能 profiler；当前场景规模小且固定实体池，无已知 NaN 或控制台问题。

**波次一无阻断遗留，直接进入波次二。**
