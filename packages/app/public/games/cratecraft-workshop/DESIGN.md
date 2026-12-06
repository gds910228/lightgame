# 箱造工坊 · Cratecraft Workshop

## 1. 产品与文件

无外部素材的 vanilla Canvas / ES-module 推箱子创作工坊。视觉采用暖木箱、深 teal 仓库墙、青色目标环和工程蓝图标尺。内置**严格 24 张官办关**；每一关都由运行时求解器现场求解，再把返回的完整路线送入生产 reducer 回放，不用参考通过标志。

| 文件 | 职责 |
|---|---|
| `index.html` | 中文响应式 UI、早期 `__BOOTERR`、`__NET` fetch/XHR/WS/beacon 审计、data favicon |
| `js/logic.js` | 无 DOM 的规范校验、生产推箱 reducer、计分、死锁、推动数最优 A* 求解与 UDLR 重建 |
| `js/levels.js` | 24 张官办关和逐关运行时求解/回放入口 |
| `js/editor.js` | 绘制、选择拖动、目标层保留、尺寸/参数、独立撤销/重做、指针捕获兜底 |
| `js/share.js` | canonical UTF-8 JSON、base64url、FNV-1a 校验和严格解码 |
| `js/daily.js` | 无 DOM、Node 可导入的严格 UTC 日期、uint32 种子/PRNG、镜像每日关卡与 streak/周历纯函数 |
| `js/game.js` | 固定步长 rAF、渲染、输入、HUD、槽位、best、每日挑战、上报、特效、G 钩子 |
| `js/audio.js` | 首次手势后创建的合成 WebAudio SFX/BGM，M 静音 |
| `js/autotest.js` | MessageChannel 推进的 95 项浏览器断言，含 24 项逐关官方求解与 5 项每日挑战 |
| `static/play68*.js` | 无跟踪器的 parent 分享/home 桥接及旧别名 |
| `thumbnail.jpg` | 从实际第 15 关游玩 Canvas 渲染的 640×360 JPEG |

`logic.js`、`levels.js`、`share.js`、`daily.js` 可由 Node 直接以 ES module 导入；包内 `package.json` 仅声明 `type: module`，没有依赖或构建步骤。

## 2. 规范棋盘与玩法规则

### 2.1 Canonical 字符表示

`level.rows` 是等宽字符串数组；普通地板的 canonical 字符是**空格**，不是句点。JSON 分享码会原样保留每行空格。

| 字符 | 含义 |
|---|---|
| `#` | 墙 |
| 空格 | 普通地板 |
| `.` | 空目标位 |
| `$` | 地板上的箱子 |
| `*` | 目标位上的箱子 |
| `@` | 地板上的玩家 |
| `+` | 目标位上的玩家 |

棋盘为 6–14 列、5–10 行；必须有且仅有一个玩家，箱子与目标数量必须相同且都非零。越界按墙处理，但 schema 不强制四周必须画墙。名称 1–24 字，提示最多 100 字，id 为 1–40 位安全 ASCII，`par` 为 1–9999 的整数。

### 2.2 移动与撤销

- 方向键 / WASD 移动；一次输入只走一格。触屏使用四向 D-pad。
- 玩家走到箱子相邻格且继续朝箱子移动时才推箱；**不能拉箱**。
- 箱后是墙、边界或另一只箱子时，整次输入无效，玩家、箱子、moves、pushes 均不变。
- 箱子经过或停在目标上不会消失；所有目标都有箱子才获胜。
- 有效移动才进入游玩撤销栈。`Z` 撤销、`Y` 重做、`R` 重开；编辑历史与游玩历史完全分离。
- 死锁后出现明确中文面板并上报 `gameOver`，但“撤销一步”和“重新开始”仍可用。
- `P` 暂停，`M` 静音。提示会现场求解当前局面；演示解法把真实 UDLR 路径逐步排队，不直接写胜利状态。

## 3. 编辑器交互

- 工具：选择拖动、删除、墙、地板、箱子、目标、玩家。
- 左键绘制/放置，右键删除；一个连续笔画只产生一条编辑历史。空笔画不会清空 redo。
- 选择工具可拖动箱子和玩家。拖上目标使用 `*` / `+`，拖离后底层目标恢复为 `.`。
- 玩家绘制会移动原有唯一玩家；不能在箱子格上叠加玩家。
- 删除 `*` / `+` 会留下目标；再次删除目标才变地板。
- 可调整列数、行数、名称、提示、par、求解节点上限和动画毫秒数。
- `Ctrl+Z` / `Ctrl+Y`（或 `Ctrl+Shift+Z`）只操作编辑器历史。
- “测试蓝图”保留进入测试前的编辑副本；返回工坊继续编辑原副本。编辑官办关时使用 clone，不改 `OFFICIAL_LEVELS`。
- 导出/导入分享码；三个本地槽位支持保存、载入、覆盖、重命名和删除。
- 指针捕获失败时仍由 window 的 pointerup/pointercancel 兜底；画布外释放不会留下卡住的笔画。

## 4. 求解器、复杂度与死锁

### 4.1 推动数最优 A\*

搜索状态是“箱子集合 + 玩家所在连通区”，连通区取区内下标最小的格子作代表，把等价状态合并（同一连通区内任意站位推动结果相同）。每个节点执行：

1. 以当前箱子为障碍计算玩家连通区（flood-fill，显式接收缓冲区参数）。
2. 枚举每只箱子四个方向的推动：玩家连通区须含箱后格，箱前格可进入且不撞墙。
3. 预计算两张反向拉箱距离表（从目标出发、忽略其它箱子，因此只是下界）：`goalDist`（单箱到各目标的最少推动数）与 `dist`（到最近目标的最少推动数；`-1` 即“死格”，进入就再也到不了任何目标，直接剪枝）。
4. 启发式 `h` 取“箱子 → 目标”最小代价完美匹配的总代价：可采纳且一致（一次推动最多让匹配代价减 1），因此首次生成获胜局面时的推动数就是全局最少推动数。
5. 二叉最小堆按 `f = g + h` 出堆；同一状态被更少推动数再次到达时更新并重新入堆（惰性重开），出堆时 `g` 已过期的条目直接跳过。
6. 获胜时沿 parent 逆序重建，得到包含所有步行和推动的完整 `U/D/L/R` 字符串。
7. 返回前用生产 `replayMoves` 完整回放；回放未获胜按内部失败处理，不返回假解。

暂存缓冲区单一归属：被展开节点独占 `parN/boxN/fifoN`，子节点独占 `parC/boxC/fifoC`，死锁扫描独占 `boxD`；没有任何共享默认缓冲区（历史教训：子节点连通区的 flood-fill 覆盖父节点可达表，会造成错误剪枝与内存爆炸）。

- 返回 `{ ok, moves, pushCount, nodes, expanded, reason, state }`：`nodes` = 堆插入次数，`expanded` = 实际展开数。
- 默认 `nodeCap=50000`（schema 允许 100–200000，UI 滑杆 1000–100000）；官办关另有 `nodes ≤ 40000` 的生成硬门禁。
- 达上限返回“未找到解不代表关卡不可解”；队列真正耗尽才报告无解；提示/演示可从当前游玩状态继续求解。
- 复杂度：可行走格 `A`、箱数 `B`、保留状态 `S` 时，宽松上界 `O(S×B×A)`；堆与 parent 内存随 `S` 增长。

### 4.2 保守死锁

- 非目标箱同时被两个垂直方向的墙/边界夹住，即非目标角落死锁。
- 任意 2×2 区域全部被墙或箱子占据，且其中有非目标箱，即简单 freeze 死锁。
- 不把所有目标上的箱子都当成死锁；获胜状态优先于死锁。
- 这些是确定的安全剪枝，不声称覆盖所有 Sokoban 死锁模式。

## 5. 数值表

| 参数 | 默认 / 范围 |
|---|---:|
| 内部 Canvas | 960×600，CSS 等比缩放 |
| 棋盘 | 6–14 列 × 5–10 行 |
| 渲染格边长 | 自动适配，最大 78 px |
| 逻辑 / 渲染推进 | 固定 1/60 s |
| rAF delta clamp | 100 ms；每轮最多 6 步 |
| 每步动画 | 默认 110 ms，可设 60–240 ms |
| 推动 hit-stop | 4 帧 / 66.7 ms |
| 死锁 hit-stop | 5 帧 / 83.3 ms |
| 胜利 hit-stop | 4 帧 / 66.7 ms |
| 震屏 | 最大横向 8 px、纵向 6 px，逐帧衰减 |
| 粒子池 | 180 个，确定性角度循环复用 |
| 游玩撤销 | 最多 400 个有效移动快照 |
| 编辑撤销 / redo | 各最多 60 个快照 |
| 分享码上限 | 20000 字符 |
| 本地槽位 | 3 个 |
| 音频 | SFX bus 0.30，BGM bus 0.07，约 1/4 音量 |

### 计分与星级

令 `N` 为目标数，`P` 为推动数，`M` 为总步数：

```text
未获胜分数 = 150 × 已填目标数
获胜分数 = 1000 + 150×N + 50×max(0, par-P) + 5×max(0, 8×par-M)
三星：P ≤ par 且 M ≤ 8×par
二星：未三星且 P ≤ ceil(1.6×par)
一星：其他获胜局面
```

8×par 的步数窗口不是随意不可达阈值：24 张官办关的求解器返回路线均已实际获得三星。

## 6. 24 张官办关实测表

关卡排布为 6 档 × 4：档间 par 严格递增（上一档最大 par < 下一档最小 par）、档内非降、箱数下限与最小面积非降。档 1–4 关与旧版一致（档 2/3 由旧关重排：旧 20/17/11/10 入档 2，旧 18 入第 12 关），档 4–6 的新关由逆向拉箱生成器产出、生产求解器验刨后按 par 选关。旧第 1/2 关互为左右镜像（一关教向右推、一关教向左推），是刻意保留的教学对。

下表不是参考标志：每一项来自本包 `solveLevel` 的实际返回值，再由 `replayMoves` 调用生产 reducer 到 `won`。解步数是返回的完整 UDLR 长度，不宣称为最少移动步数。

| # | 关卡 | 尺寸 | 箱数 | par（最少推动） | 返回完整解步数 | 搜索节点 | 耗时 |
|---:|---|:---:|---:|---:|---:|---:|---:|
| 1 | 第一次入位 | 7×5 | 1 | 1 | 1 | 2 | 2 ms |
| 2 | 反向刻度 | 7×5 | 1 | 1 | 1 | 1 | 1 ms |
| 3 | 向上归档 | 7×6 | 1 | 1 | 1 | 1 | 1 ms |
| 4 | 转角之后 | 8×7 | 1 | 4 | 6 | 7 | 1 ms |
| 5 | 错位目标 | 10×7 | 2 | 5 | 15 | 21 | 1 ms |
| 6 | 高低仓区 | 10×8 | 2 | 6 | 27 | 29 | 2 ms |
| 7 | 绕过背面 | 9×7 | 2 | 7 | 12 | 29 | 1 ms |
| 8 | 梁柱之间 | 9×7 | 2 | 8 | 52 | 36 | 2 ms |
| 9 | 双门货场 | 11×8 | 2 | 9 | 39 | 49 | 2 ms |
| 10 | 独门仓房 | 11×8 | 2 | 10 | 50 | 52 | 2 ms |
| 11 | 多推一格 | 11×7 | 3 | 11 | 45 | 143 | 2 ms |
| 12 | 回字走廊 | 10×7 | 2 | 12 | 29 | 28 | 1 ms |
| 13 | 三向调度 | 11×8 | 3 | 13 | 57 | 671 | 7 ms |
| 14 | 立柱阵列 | 11×9 | 3 | 14 | 38 | 667 | 5 ms |
| 15 | 门下让位 | 12×8 | 3 | 15 | 63 | 224 | 3 ms |
| 16 | 阶梯货位 | 11×8 | 3 | 15 | 51 | 815 | 6 ms |
| 17 | 四箱分区 | 12×8 | 4 | 16 | 58 | 9696 | 55 ms |
| 18 | 立柱回旋 | 12×9 | 4 | 17 | 65 | 8369 | 63 ms |
| 19 | 箱堆拆解 | 12×8 | 4 | 18 | 47 | 6162 | 35 ms |
| 20 | 四方来货 | 11×9 | 4 | 18 | 54 | 18243 | 127 ms |
| 21 | 巷道下行 | 12×9 | 4 | 19 | 106 | 149 | 1 ms |
| 22 | 错位立柱 | 13×10 | 4 | 19 | 66 | 5813 | 27 ms |
| 23 | 三层货架 | 12×9 | 4 | 20 | 98 | 1492 | 4 ms |
| 24 | 终盘校验 | 13×9 | 4 | 20 | 58 | 12988 | 107 ms |

本机 Node 22 一轮 24 关求解+回放约 **0.46 s**；最大单关节点为第 20 关 18243，低于默认 50000 上限，也满足官办关 `nodes ≤ 40000` 的硬门禁。

## 7. 分享码算法

严格格式：

```text
LGW1-cratecraft-<base64url canonical UTF-8 JSON>-<4 base64url checksum>
```

载荷 envelope 固定为：

```json
{"n":"cratecraft","v":1,"level":{}}
```

`level` 字段顺序固定为 `v,id,name,hint,rows,par,settings`；`settings` 固定为 `nodeCap,animMs`。JSON.stringify 生成无空白 canonical JSON，再用 TextEncoder 编码 UTF-8。base64url 不带 `=`，末尾未使用位必须为零。

校验算法为 FNV-1a 32-bit，输入是**载荷的 ASCII 字符**：

```text
hash = 0x811c9dc5
for each payload byte:
  hash = hash XOR byte
  hash = (hash × 0x01000193) mod 2^32
n = hash AND 0xFFFFFF
checksum = 将 n 以 24-bit 大端写成 4 个 base64url 字符
```

24 位校验用于发现损坏和普通篡改，不是密码学签名。解码用一个 anchored 正则取最后一段校验和，**绝不使用 `split('-')`**，因为 payload 自身可含 `-`。

解码明确拒绝：前缀/长度/字符集错误、外/内 namespace 错误、checksum 不匹配、非 UTF-8、非 JSON、错误 envelope/schema、非零 base64url 填充位，以及字段顺序、空白、数字写法不一致的非 canonical 编码。所有错误都有中文信息。

Node 已额外完成 **24/24 官办关完整分享往返**；本批官方码长度 348–464 字符。浏览器套件还覆盖 `*`、`+`、中文、全部 settings/par 字段和 payload/checksum/namespace/canonical 篡改。

## 8. 存档、上报与 G 接口

- 本地键统一为 `cfw.best`、`cfw.completed`、`cfw.slots`、`cfw.mute`、`cfw.daily`、`cfw.dailyBest`。
- best 保存 score/moves/pushes/stars；标题显示最高分与官办关星章总数。
- 上报顺序：`ready → progress → gameOver`，或 `ready → progress → complete`；score/progress 为整数。
- parent 桥接调用 `handleGlobalShare(score)`；`goHome` 回 `/`；保留 `clickMore`、`dp_share`、`play68_share` 等别名。
- `window.G` 提供 `err/step/upd/press/setNoAuto/setReportTarget/state`，以及 `load/move/undo/redo/reset/solve/applySolution/hint/editor/share/storage/audio` 和纯逻辑测试助手。
- `setNoAuto(true)` 屏蔽真实 rAF 逻辑推进、BGM 自动更新与 CSS transition；手动 `G.step/upd` 仍确定推进。没有 setTimeout/setInterval 游戏计时器。
- `?shot=editor` 和 `?shot=play` 分别加载真实第 15 关编辑/游玩场景；play 场景先走真实解的前 5 步。

## 9. 第二批 UTC 每日挑战

`js/daily.js` 不读取 DOM、localStorage、系统区域或随机环境。日期必须完整匹配 `YYYY-MM-DD`，再用 `setUTCFullYear` 构造 UTC 日期并逐项回读年月日，因此拒绝非闰年 2 月 29 日、4 月 31 日、非补零格式和带时间字符串。`seedFromDate` 对 ASCII 命名空间 `cratecraft-workshop/daily/v1:` 加日期执行 FNV-1a，返回无符号 uint32；`dailyPRNG` 是显式 Mulberry 风格 uint32 状态流，没有 `Math.random`。

同一日期每次得到深度相同的新 variant。PRNG 依次选择 24 张官方关之一、官方朝向/水平镜像、1/1.25/1.5 计分倍率、Par 0/+1/+2（最低 1，永不小于官方解 最少推动）和视觉主题。`getDailyLevel` 只复制所选关并反转每行字符；左右镜像会把任一官方解的 L/R 互换而保持可解，运行时不改 `OFFICIAL_LEVELS`。每日实际提示/演示仍调用生产 `solveLevel(currentLevel)`，不是把官方路径字符串直接当每日解。每日显示分为 `round(生产 scoreFor × 倍率)`，修改后的 Par 进入实际计分/星级；普通 best、completed、分享 codec 与 24 关官方数据均不变。

标题和游玩层明示 UTC 日期、seed、官方关号/名称、镜像/计分/Par/主题、每日最佳与最近七天日历。`cfw.daily` 保存 `{version:1,dates:[...]}`，`cfw.dailyBest` 按日期保存真实 won 局的分、步数、推动、星级和 variant 信息。只有当前 selected official 的生产 reducer `world.status===\"won\"` 路径可写入；未游玩、死锁和普通关不会打卡。streak 从今天（若未完成则从昨天）向前连续计数，跨闰日使用 UTC 日期加减，断档即停止。`?daily=YYYY-MM-DD` 与 `G.daily.start(date)` 可启动指定日；`G.daily.state/reload/calendar` 提供重读和周历。

## 10. 实际验证与未测项

### 已实际执行

- [x] 所有 `js/*.js` 与 `static/*.js` 经 `node --check`。
- [x] Node 22：**24/24** 现场求解成功，完整路径经生产 reducer 全部 `won`，par 等于求解器最少推动数，**24/24** 返回路线三星；`nodes ≤ 40000` 硬门禁全过（最大第 20 关 18243），24 关合计求解+回放约 0.46 s。
- [x] `scripts/audit-levels.mjs`：AC-C1~C4 断言全绿（档间严格递增 4<5<8<9<12<13<15<16<18<19、档内非降、箱数/尺寸下限、最小面积非降、无 `*` 开局、名称提示中文、无重复棋盘——旧 1/2 教学镜像对为已知情豁免）。
- [x] Node：24/24 官办关分享码逐字段 canonical 往返。
- [x] Chromium：`?autotest=1` 连续两次 **96/96** 通过（原 95 条全部保留 + 新增 `official-difficulty-curve`：par 档间严格递增、档内非降、逐关在档位窗口且 nodes ≤ 40000）。
- [x] 前 8 项顺序为 boot、finite、core math、economy/score、failure/deadlock、win、report sequence、best restore。
- [x] 含 `official-01` 至 `official-24` 和 `official-all / 全部24官办关全部可解`，每关都 CALL SOLVER，不读取 reference。
- [x] 新增 5 项每日断言：纯种子/非法日期、两个显式日期、实际镜像变体与生产求解器、全部官办×全部 Par 修正不低于求解器最小推动、闰日/断档 streak、真实每日归位及存储重读/日历标记；未游玩不打卡。
- [x] 覆盖不可拉箱、不能推双箱、墙阻、目标叠加、undo/redo、死角与 2×2 freeze、par/score、真实演示、节点上限、同对象 rows 修改后的重求解。
- [x] 覆盖编辑绘制/删除/拖动/目标层/resize/参数、空笔画 redo、画布外释放、三槽位保存/覆盖/重命名/载入/删除、暂停、重开、音频状态。
- [x] `G.press`、DOM KeyboardEvent、DOM PointerEvent 均产生可断言的玩家/箱子变化；不是只测纯函数。
- [x] 真实输入冒烟（Playwright headless + 真实 ArrowRight）：第 1 关 1 步/1 推直接 `won`，控制台 0 错误。
- [x] ready→progress→gameOver 与 ready→progress→complete 两条上报序列均通过。
- [x] 两轮 browser console warning/error、未捕获异常、`__BOOTERR` 均为 **0**。
- [x] 两轮 `__NET.external===0`，CDP external request 列表也为 **0**；仅加载本地页面和模块。
- [x] 测试后恢复所有原 localStorage 键和值、同步 best/静音 UI，并返回标题。
- [x] 24 张关卡缩略图与封面全部从新官办关的真实 Canvas 重新渲染（640×360 JPEG）。
- [x] 全部源码 UTF-8 无 BOM；无外部字体、图片、音频、CDN、服务或构建依赖。

### 未实际验证 / 仍需人工

- [ ] 未在 Safari、Firefox 或 iOS/Android 真机运行；触屏验证是 Chromium 内 PointerEvent 自动化，不是实体设备手感测试。
- [ ] 未触发真实系统剪贴板权限、Web Share 弹窗，也未试听实体扬声器；自动化默认静音。
- [ ] 未做完整屏幕阅读器/色觉障碍人工可访问性评估。
- [ ] 求解器节点耗尽不代表不可解；更复杂的死锁模式和超大自定义关仍可能需要人工设计或提高上限。

证据：`.scratch/autotest/cratecraft-workshop-post/round-1.json`、`round-2.json`（2026-12-05 改版后 **96/96 ×2**，端口 9413），`.scratch/workshop-fix/smoke-cratecraft-workshop.png`（真实输入冒烟）；改版前基线 95/95 ×2 在 `.scratch/autotest/cratecraft-workshop/`。`scripts/audit-levels.mjs --quick` 输出 24 关全绿表；候选池 par × 预算交叉表由 `node scripts/generate-levels.mjs table` 输出（候选 3.5 万次尝试，档 3–6 解出 1464/1031/1477/865，生成漏斗与 nodes 分位数见该命令输出）。既有 `editor.png`、`play.png`、`flow-win.png`、`mobile-play.png` 保留；包内 `thumbnail.jpg` 已重渲染为真实游玩图。
