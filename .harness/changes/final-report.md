# LightGame 创造工坊 · 八款最终终检报告

日期：2026-12-04。覆盖首轮 6 款、第一批追加（60 关旗舰、2 款新游戏、/workshops、官办关缩略图）及第二批追加（8 款 UTC 每日挑战与打卡）。全程只 commit，未 push。

## 1. 最终结论

- **游戏目录 122，games.json 122，sitemap 123（首页+122），Workshop 8 款。**
- 8 款 public 完整 autotest **每轮 807 条，连续两轮 807/807 全过**。
- 16 个轮次全部 `fail=0`、`boot=[]`、`console errors=[]`、`external=[]`、`netExternal=0`，测完回标题并恢复存储。
- 8 个 `seedFromDate` 纯模块独立验证通过；无 Math.random 调用，同日稳定、跨日不同、非法日期拒绝、闰日 streak 正确。
- **292 张官办关缩略图**全部为 640×360、逐款内容唯一、metadata 路径与 public 哈希一致。
- validate 122/122、lint 0 warning、tsc+Vite production build 成功；`/workshops` 实载显示正确 8 卡。
- 无阻断遗留。

## 2. 各款最终规模与断言

| 游戏 | 官办内容与验证 | 每日/打卡 | 缩略图 | 最终 public 两轮 |
|---|---|---|---:|---:|
| Leapforge Workshop | **60/60** 真实平台物理参考路线；31–60 递进 | 有；5 项每日断言 | 60 | **117/117 ×2** |
| Cratecraft Workshop | **24/24** 推动 BFS+生产 reducer；每日 48 几何可解、72 par 组合可达 | 有；镜像+可达 par | 24 | **95/95 ×2** |
| Marble Relay Workshop | **20/20** 生产仿真+requiredEvents | 有；物理路线不变 | 20 | **90/90 ×2** |
| Pinlight Pinball Workshop | **20/20** 真实发射/挡板输入+requiredEvents | 有；参考物理不变 | 20 | **94/94 ×2** |
| Penta Patch Workshop | **24/24** 穷尽唯一；每日 48/48 原向/镜像唯一 | 有；当前盘实时求解 | 24 | **90/90 ×2** |
| Numa Grid Workshop | **100/100** 穷尽唯一；每日 100/100 数字重标唯一 | 有；givens/solution 同映射 | 100 | **170/170 ×2** |
| Puttforge Workshop | **24/24** 真实击球可达性采样，1–5 杆 | 有；安全洞号/目标/天气修饰 | 24 | **75/75 ×2** |
| Tiltmaze Workshop | **20/20** 生产滚球物理路径，含门/传送/移动障碍 | 有；安全目标/视觉修饰 | 20 | **76/76 ×2** |

合计：**292 官办内容、292 缩略图、807 断言/轮**。

## 3. 全部套件实际输出（public，两轮）

```json
{"id":"leapforge-workshop","round":1,"pass":117,"fail":0,"total":117,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"leapforge-workshop","round":2,"pass":117,"fail":0,"total":117,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"cratecraft-workshop","round":1,"pass":95,"fail":0,"total":95,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"cratecraft-workshop","round":2,"pass":95,"fail":0,"total":95,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"marble-relay-workshop","round":1,"pass":90,"fail":0,"total":90,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"marble-relay-workshop","round":2,"pass":90,"fail":0,"total":90,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"pinlight-workshop","round":1,"pass":94,"fail":0,"total":94,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"pinlight-workshop","round":2,"pass":94,"fail":0,"total":94,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"penta-patch-workshop","round":1,"pass":90,"fail":0,"total":90,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"penta-patch-workshop","round":2,"pass":90,"fail":0,"total":90,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"numa-grid-workshop","round":1,"pass":170,"fail":0,"total":170,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"numa-grid-workshop","round":2,"pass":170,"fail":0,"total":170,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"puttforge-workshop","round":1,"pass":75,"fail":0,"total":75,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"puttforge-workshop","round":2,"pass":75,"fail":0,"total":75,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"tiltmaze-workshop","round":1,"pass":76,"fail":0,"total":76,"boot":[],"netExternal":0,"errors":[],"external":[]}
{"id":"tiltmaze-workshop","round":2,"pass":76,"fail":0,"total":76,"boot":[],"netExternal":0,"errors":[],"external":[]}
```

原始完整 JSON（含 __NET、请求清单和最终状态）：`.scratch/autotest/<id>/round-{1,2}.json`；终端摘录：`.scratch/autotest/final-eight-suites.txt`。静态证据审计：`.scratch/autotest/final-static-audit.txt`，结尾 **AUDIT PASSED**。

## 4. 每日挑战纯函数实际输出

```text
leapforge-workshop: 1995487982 == 1995487982; 1978710363 differs; invalid dates rejected; leap streak=4
cratecraft-workshop: 2176860798 == 2176860798; 2160083179 differs; invalid dates rejected; leap streak=4
marble-relay-workshop: 1939317592 == 1939317592; 1989650449 differs; invalid dates rejected; leap streak=4
pinlight-workshop: 1062329044 == 1062329044; 1112661901 differs; invalid dates rejected; leap streak=4
penta-patch-workshop: 2105186056 == 2105186056; 2155518913 differs; invalid dates rejected; leap streak=4
numa-grid-workshop: 3634782207 == 3634782207; 3651559826 differs; invalid dates rejected; leap streak=4
puttforge-workshop: 2281009795 == 2281009795; 2297787414 differs; invalid dates rejected; leap streak=4
tiltmaze-workshop: 2591483723 == 2591483723; 2608261342 differs; invalid dates rejected; leap streak=4
PASS: 8 pure UTC daily seed modules
```

证据：`.scratch/autotest/daily/seeds.json`、`seed-output.txt`。页面套件另含每款 `daily-seed-pure`、`daily-double-date`、实际变体、日历/streak 和真实完成打卡。

## 5. 292 张官办关图实际输出

```text
leapforge-workshop: 60/60, unique=60, thumbnails=1188047 bytes, assets=1440990 bytes
cratecraft-workshop: 24/24, unique=24, thumbnails=705494 bytes, assets=925149 bytes
marble-relay-workshop: 20/20, unique=20, thumbnails=491296 bytes, assets=744213 bytes
pinlight-workshop: 20/20, unique=20, thumbnails=540781 bytes, assets=785587 bytes
penta-patch-workshop: 24/24, unique=24, thumbnails=531267 bytes, assets=785033 bytes
numa-grid-workshop: 100/100, unique=100, thumbnails=2736902 bytes, assets=3058691 bytes
puttforge-workshop: 24/24, unique=24, thumbnails=811357 bytes, assets=1071880 bytes
tiltmaze-workshop: 20/20, unique=20, thumbnails=712575 bytes, assets=981434 bytes
PASS: 292 official thumbnails, 640x360, metadata paths and public copies verified
```

全部由对应游戏实际 `G.load` 后 Canvas 渲染生成，不是主封面复制。metadata `levelThumbnails` 记录每关 id 和 `/games/<game>/thumbnails/official-NNN.jpg`。证据：`.scratch/autotest/thumbnails/verification.json`、`verification-output.txt`。单款最大资产约 3.06 MB，均远低于 15 MB。

## 6. 全站门禁实际输出

```text
$ npm run validate:games
✅ All games passed validation. Total: 122

$ npm run lint
> eslint . --ext ts,tsx --report-unused-disable-directives --max-warnings 0
(exit 0; no warnings)

$ npm run build
Successfully wrote 122 games to .../packages/app/public/games.json
> tsc && vite build
✓ 155 modules transformed.
dist/index.html                   4.71 kB │ gzip:   1.64 kB
dist/assets/index-DsCPIYql.css   49.57 kB │ gzip:   9.13 kB
dist/assets/index-SzTn1QDv.js   438.70 kB │ gzip: 135.93 kB
✓ built in 4m 42s
```

构建仅出现基线 `caniuse-lite is 19 months old` 提示，非错误，未擅自联网更新依赖。完整输出：`.scratch/autotest/final-{validate,lint,build}.txt`。

## 7. /workshops 专区实载

```json
{
  "title": "Creation Workshops - Build, Play and Share | LightGame",
  "cards": [
  "/game/cratecraft-workshop", "/game/leapforge-workshop",
  "/game/marble-relay-workshop", "/game/numa-grid-workshop",
  "/game/penta-patch-workshop", "/game/pinlight-workshop",
  "/game/puttforge-workshop", "/game/tiltmaze-workshop"
  ],
  "workshopLinks": 2,
  "consoleErrors": []
}
```

路由按 `category` 含 `Workshop` 过滤 games.json，复用 GameCard/SEO/路由模式；桌面、移动菜单/底栏及首页 CTA 均有入口。截图：`.scratch/autotest/site/workshops-final.png`；结果：同名 JSON。

主站基线本就有 Google Analytics、Google Fonts、Font Awesome CDN；这些不是游戏新增请求。**8 款游戏自身的外网审计为 0**，不与主站基线请求混为一谈。

## 8. 产物、提交与一致性

最终机器核验：

```text
sourceDirs=122, gamesJson=122, sitemap=123, workshops=8,
distWorkshopGames=8, distOfficialThumbnails=292
all eight source/public directories identical
all eight dist game index files and 292 dist thumbnails exist
all JavaScript/MJS in eight games passes node --check
```

主要提交：

- 六款原始独立提交：`6e5d3d5`、`8820d1d`、`96e50fb`、`f3408ca`、`7d5785c`、`db1ab39`。
- 旗舰 60 关+每日：`6a09adc`；Puttforge：`95c0330`；Tiltmaze：`c71a745`。
- /workshops：`5a19487`；原六款官办关图：`8e0e594`。
- 每日 A/B：`21a97b9`、`c98c813`。
- 原波次报告：`wave-1-report.md`、`wave-2-report.md`；本文件为最终追加与全量终检报告。

## 9. 实测边界 / 非阻断限制

- 求解器、采样和离散物理的“上限内未找到”均不冒充自定义内容不可解证明。
- 每日时间目标是挑战信息的部分款式不增加新失败期限；倍分不改变官办物理/唯一解。
- Safari、Firefox 和实体移动设备未实测；双端证据来自 Chromium 真实键鼠/触摸事件和响应式截图。
- 合成音频状态机和手势门控已测，未做人耳主观试听；真实系统剪贴板/Web Share 权限未触发。
- 未做低端手机长时性能 profiler。

**最终状态：全部需求完成，全部门禁与全部套件通过，无阻断遗留。**
