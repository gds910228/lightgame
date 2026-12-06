# 重力迷宫工坊 · Tiltmaze Workshop

## 1. 产品与范围

自包含的中文 vanilla Canvas / ES-module 顶视重力迷宫工坊。画面使用板岩蓝、青色工程线和琥珀机关，所有图形、音效与封面均在本地生成，无外部素材、字体、CDN 或网络服务。

内置**恰好 20 个官办关卡**、完整编辑器、真实倾斜物理参考路径、有界九方向宏输入搜索、三个本地槽位、严格分享码、UTC 每日挑战、最近七天打卡与连续天数。普通和每日模式都必须由积分后的小球真实进入捕获圈；没有 `forceWin` 或演示成功入口。

## 2. 文件职责

| 文件 | 职责 |
|---|---|
| `index.html` | 中文响应式 UI、早期 `__BOOTERR`、`__NET` 审计、data favicon、标题每日卡/七日日历、20 关选关、编辑器、HUD、弹窗与九格触屏倾斜板 |
| `js/physics.js` | 无 DOM 的严格 schema、固定子步圆形小球物理、机关、完整重放、量化状态和有界 A* |
| `js/levels.js` | 20 张官方蓝图、Par 目标与官方验证；没有第二套物理 |
| `js/references.js` | 作者阶段生成并嵌入的 20 组真实宏倾斜 RLE；正常启动不运行求解器 |
| `js/editor.js` | 地板/墙/危险/虚空刷、放置/删除/选择拖动、双向配对、门方向、平台端点、全局参数与历史 |
| `js/share.js` | `LGW1-tiltmaze` canonical UTF-8 JSON、base64url、FNV 校验与严格解码 |
| `js/daily.js` | 严格 UTC 日期、uint32 种子、显式 PRNG、安全变体、最近日期与 streak；Node 可导入 |
| `js/game.js` | rAF 累加器、键盘/触屏输入、Canvas 渲染、记分、存档、每日流程、上报、粒子/震屏/hit-stop 与 G 钩子 |
| `js/audio.js` | 用户手势后创建的 WebAudio 合成 SFX/BGM，`tmw.mute` 持久化 |
| `js/autotest.js` | MessageChannel 推进的 76 项页面断言，含 20 关逐项、汇总与五种每日断言 |
| `scripts/author-levels.mjs` | `--generate` 真实采样并写参考；无参数时独立重放与输出实测表 |
| `static/play68*.js` | 清理后的 parent share/home 与 `clickMore` / `dp_share` / `play68_share` 桥接，无统计或自动外网 |
| `thumbnail.jpg` | 640×360，从第 19 关真实参考回放的第 72 帧 Canvas 生成并裁切，不是占位图 |

`physics.js`、`levels.js`、`daily.js`、`share.js` 均可直接由 Node ES module 导入；包内 `package.json` 仅声明 `type: module`，无依赖。

## 3. 操作与一局流程

- **方向键 / WASD**：持续施加八方向倾斜。两轴组合会归一化，斜向不会获得更大加速度。松开方向键自然回中立。
- **Space / 触屏“中立”**：立即清空保持输入并回中立；这不会清空小球已有动量。
- **P** 暂停，**R** 重置整局时间与机关相位，**M** 静音。触屏有八方向加中立的 3×3 倾斜板。
- 小球中心进入危险格、虚空或画布外会失败；达到时限仍未进入终点同样失败。失败后一键重开。
- 终点是真实低速捕获圈，不是距离赋值。只有球心距终点不超过 14 px 且当前速度不超过 175 px/s 才完成。
- 编辑器左键应用工具、右键删除；选择工具可拖动 start/goal/portal/gate/mover。平台的 **B 端圆形手柄**可独立拖动，平台本体拖动会平移两个端点。
- 连续放置两个 portal 会自动形成双向配对；检查器也可重新配对。删除一端会清空另一端引用，严格验证会拒绝未完成的配对。
- `Ctrl+Z` 撤销，`Ctrl+Y` 或 `Ctrl+Shift+Z` 重做。空删除笔画不会清空 redo，画布外释放会结束笔画。
- “有界路径搜索”返回实际宏输入后才允许参考回放；未找到只报告预算耗尽，不证明不可解。
- `?shot=editor` 是真实第 20 关编辑场景；`?shot=play` 是第 19 关参考路径第 72 个生产物理帧，实测 `status=playing`、`replaying=true`，不是静态摆拍。
- `?daily=YYYY-MM-DD` 打开指定严格 UTC 日期的每日挑战；非法日期显示中文错误并回标题。

## 4. 数据结构、严格校验与上限

根字段只允许 `v,id,name,hint,grid,items,par,physics,ref`，其中 `ref` 可省略；未知字段、缺字段、错误类型、非有限数、负零和控制字符均拒绝，错误为中文。

- `v=1`；蓝图 id 必须是**字符串**且为 1–40 位安全 ASCII；名称 1–24 字，提示 0–90 字。
- 网格严格 18 行 × 30 字符：`f` 地板、`w` 实体墙、`h` 危险齿区、`.` 虚空。
- 构件 2–80 个，必须且只能有一个 start 和一个 goal，两者至少相距 64 px，且都必须位于地板格。
- portal 总数为偶数且最多 8 个；id 为字母开头的 1–16 位安全字符。`pair` 必须存在并互指，portal 中心也必须在地板格。
- gate 最多 12 个；`dir` 只能是 0 东、1 南、2 西、3 北。宽高为 8–192 px 整数且矩形不得出界。
- mover 最多 10 个；宽高为 16–160 px 整数。A/B 是平台中心路径端点，整个平台在两个端点都不得出界；端点至少相距 32 px。
- mover 速度 20–180 px/s，相位 `0 ≤ phase < 1`；每个 id 全蓝图唯一。
- Par 为 5–150 秒整数且不能超过时限；倾斜加速度 180–520 px/s²，摩擦系数 0.4–2.4，时限 15–180 秒整数。
- 参考路径为 1–256 段 `[方向,帧数]`；方向是 0–8 整数，每段 1–600 帧，总帧数不超过 10800 且不能超过本关时限。
- 分享码最多 60000 字符；槽位读取时重新执行同一 schema，损坏项显示为空槽。

## 5. 物理常数与每步顺序

内部画布 960×576，网格 32 px。游戏壳以 `1/60 s` 固定步长更新，每个逻辑帧执行**两个 `1/120 s` 物理子步**。`G.step/upd` 的兼容 dt 参数不会改变固定物理步长。rAF delta 上限 100 ms，每帧最多补 6 个逻辑步；隐藏页清空累计。

| 参数 | 数值 / 规则 |
|---|---|
| 小球 | 半径 8 px，顶视圆形；位置与速度都是连续有限数 |
| 宏方向 | 0 中立；1 东、2 东南、3 南、4 西南、5 西、6 西北、7 北、8 东北 |
| 倾斜加速度 | `tilt × 单位方向向量`，默认 350 px/s²；斜向长度为 1 |
| 阻尼 | 每子步速度乘 `max(0, 1-friction/120)`；默认 friction 1.15 |
| 滚动阻力 | 额外线性减速 18 px/s²，不会反向加速 |
| 最大速度 | 440 px/s，加速度、反弹和平台作用后仍有限 |
| 墙碰撞 | 圆形-AABB 解穿透；墙恢复系数 0.28，两个确定性求解 pass |
| 单向门 | 根据允许方向、穿越前所在侧和沿门方向速度决定实体/放行；门阻恢复系数 0.18 |
| 移动平台 | 由 A/B/速度/相位/当前模拟时间求矩形与速度；圆-矩形相对速度碰撞，恢复系数 0.22 |
| 传送门 | 触发半径 17 px；保持动量，传到互指门中心，冷却 42 个逻辑帧 |
| 终点捕获 | 半径 14 px，速度上限 175 px/s；保留实际捕获位置，不传送到终点 |
| 危险/虚空 | 小球中心进入 `h`、`.` 或画布外立即失败 |
| 超时 | `frame ≥ timeLimit×60` 且尚未完成则失败；终局后逻辑冻结 |
| 倾斜计数 | 输入代码改变且新代码非 0 时加 1；中立段也保存在 RLE 中 |
| hit-stop | 移动平台 3 帧、传送 4 帧、危险 5 帧、终点 4 帧 |
| 震屏 / 粒子 | 震屏最大 7 px；固定 180 粒子池循环复用 |

每个物理子步顺序：

1. 应用当前宏方向的 bounded tilt 加速度。
2. 应用摩擦阻尼、滚动阻力与最大速度限制。
3. 保存旧位置并积分新位置。
4. 解地形实体墙的圆形碰撞。
5. 解单向门：合法方向放行，逆向按固体碰撞。
6. 按当前子步时间求平台位姿，解相对速度固体碰撞。
7. 冷却为零时检查成对传送门并设置冷却。
8. 检查虚空/出界、危险区，最后检查真实低速终点捕获。

### 移动平台的确定性时间

对长度 `L = |B-A|` 的路径，令：

```text
d = (phase×2L + speed×t) mod 2L
u = d ≤ L ? d/L : 2-d/L
center = A + (B-A)×u
```

返回速度沿 A→B 或 B→A，端点处确定性反向。平台没有独立随机状态；相同 frame、phase 与输入必得相同位姿。`plannerKey` 同时包含精确 frame 和每个平台的量化位置/速度方向。

### 计分

```text
seconds = frames / 60
score = max(0, round(
  6000 - seconds×20 - max(0,seconds-Par)×65
       + max(0,Par-seconds)×18 - tiltCount×12
))
```

时间、Par 和实际倾斜切换次数都参与计算。每日显示/上报分为 `round(基础分×每日倍率)`。普通 best 保存最高分及对应时间/倾斜数；每日另存每日 best。

## 6. 官方 20 关实测路径 / 事件表

下表来自最终嵌入 `references.js` 的完整 `replayPath`：每段只向新 `MazeEngine` 提供方向代码，逐帧运行到真实 complete。总计 **311 个 RLE 段、7136 物理帧、308 次非中立倾斜激活**。完整路径原文在 `js/references.js`，表内“段”是它的实测长度；所有行均有 `complete:1`，不再重复写该事件。

| # | 名称 | Par(s) | RLE 段 | 实际帧 / 秒 | 倾斜 | 关键生产事件（不含 tilt/complete） |
|---:|---|---:|---:|---:|---:|---|
| 1 | 初次倾斜 | 6 | 3 | 221 / 3.68 | 3 | 直线真实捕获 |
| 2 | 惯性绕柱 | 10 | 21 | 368 / 6.13 | 21 | wall 82 |
| 3 | 折线回廊 | 14 | 25 | 518 / 8.63 | 25 | wall 145 |
| 4 | 琥珀齿区 | 9 | 14 | 338 / 5.63 | 13 | 绕开危险区后捕获 |
| 5 | 断桥视线 | 14 | 37 | 523 / 8.72 | 37 | 两段地板桥真实通过 |
| 6 | 成对空间 | 6 | 2 | 170 / 2.83 | 2 | portal 1 |
| 7 | 顺向东门 | 6 | 3 | 221 / 3.68 | 3 | gateAllow 6 |
| 8 | 逆向西门 | 6 | 2 | 221 / 3.68 | 2 | gateAllow 6 |
| 9 | 巡轨挡板 | 8 | 7 | 279 / 4.65 | 7 | mover 1 |
| 10 | 双轴工位 | 14 | 28 | 520 / 8.67 | 27 | mover 28、wall 137 |
| 11 | 门后单行线 | 6 | 2 | 170 / 2.83 | 2 | portal 1、gateAllow 7 |
| 12 | 热源巡轨 | 8 | 3 | 221 / 3.68 | 3 | 危险区间安全捕获 |
| 13 | 三段错位 | 18 | 43 | 747 / 12.45 | 43 | wall 379 |
| 14 | 低摩实验 | 9 | 14 | 337 / 5.62 | 14 | wall 33 |
| 15 | 高摩刹车站 | 15 | 26 | 556 / 9.27 | 26 | wall 199 |
| 16 | 双门冷却 | 11 | 25 | 400 / 6.67 | 25 | portal 2 |
| 17 | 方向双闸 | 7 | 4 | 220 / 3.67 | 3 | 两道必经门，gateAllow 14 |
| 18 | 相位矩阵 | 12 | 24 | 457 / 7.62 | 24 | mover 8 |
| 19 | 机关总装 | 7 | 6 | 220 / 3.67 | 6 | portal 1、mover 1、gateAllow 7、wall 1 |
| 20 | 重力迷宫终稿 | 12 | 22 | 429 / 7.15 | 22 | portal 1、gateAllow 15、wall 3 |

作者阶段命令：

```bash
node scripts/author-levels.mjs --generate
node scripts/author-levels.mjs
```

生成器每找到一条路线会立即用新引擎从头重放；最终无参数命令再次验证所有 20 关。`--generate` 也会在同一进程用刚写入的内存路径做最终验证，不依赖模块缓存碰巧更新。

## 7. `findPath` / `samplePath` 算法与诚实边界

`findPath(level,options)` 与别名 `samplePath` 是纯函数式路线发现接口，不读 DOM、时钟、存储或随机数。

1. 有嵌入 `ref` 且未禁用时，它总是**第一确定性候选**。只有 `replayPath` 从新 `MazeEngine` 完整重放并真实 complete 才返回成功；坏 ref 会明确报错。
2. 自定义搜索节点保存生产引擎快照：球位置/速度、状态、精确 frame、portal cooldown、倾斜计数和前一输入。移动平台由 frame 确定性派生，不另存一套近似位置。
3. 每条边在 0–8 的九种宏输入中选一个，运行 2–20 帧（默认 8）的同一个 `step`；绝不直接改球坐标、平台坐标或终点状态。
4. 去重键为：`round(x/7),round(y/7),round(vx/22),round(vy/22),frame,portalCooldown`，再追加每个 mover 的 id、`round(center/4)` 和速度方向。**时间与移动相位因此属于可达性状态。**
5. A* 引导使用地板格 BFS 距离场（含双向 portal 边）和少量欧氏距离；危险/墙/虚空不作为普通地板。引导只排序，绝不当成通关结果。
6. 找到 complete 后，仍从初始 start 对完整 RLE 再次 `replayPath`，成功才返回 `{ok:true,path,replay}`。
7. 默认最多 1800 个展开节点，硬上限 12000；帧预算默认本关时限，硬上限 10800。无结果显示“达到有界搜索上限不代表关卡不可解”。

它是连续物理游戏中的有界路线发现器，不是不可解证明器，也不保证最少时间或最少倾斜路线。

## 8. 分享码算法

严格格式：

```text
LGW1-tiltmaze-<base64url canonical UTF8 JSON>-<4 checksum>
```

载荷 envelope 固定为 `{n:"tiltmaze",v:1,level:...}`。编码器先执行完整 schema，再按固定根字段、physics 字段、item 字段顺序生成无空白 JSON，以 TextEncoder 编码 UTF-8。base64url 无 `=`，末尾未使用位必须为零。

校验和是 **FNV-1a 32-bit(payload ASCII)** 的低 24 位，按 24-bit **大端**写成四个 base64url 字符：

```text
hash = 0x811c9dc5
for each payload byte:
  hash = (hash XOR byte) × 0x01000193 mod 2^32
n = hash AND 0xFFFFFF
checksum = base64url(n >> 18, n >> 12, n >> 6, n) 的各低 6 位
```

这是损坏/普通篡改检测，不是密码学签名。解码使用完整锚定正则，分别拒绝：前缀/段数/字符集/长度错误、外/内 namespace 错误、checksum 篡改、非 UTF-8、非 JSON、envelope/schema 越界、非零填充位，以及字段顺序、空白、数字写法、重复键等造成的非唯一 canonical 表示。合法 `decode(encode(level))` 保留所有受支持字段和 ref。

## 9. 每日挑战、日历与存储

- `seedFromDate` 只接受真实存在的补零 `YYYY-MM-DD` UTC 公历日期；拒绝斜杠、非补零、前后空白、带时间及不存在的日期。对固定 ASCII namespace `tiltmaze-workshop/daily/v1:` 加日期计算 FNV-1a，返回 uint32。
- `dailyPRNG(seed)` 是显式状态 Mulberry 风格 uint32 流；没有 `Math.random`、时钟或环境输入。相同日期与目录的 `getVariant` 返回深度相等的新对象。
- PRNG 依次选择 20 关下标、分数倍率、参考节拍、视觉主题与 Par 偏移。**不修改网格、构件、ref、碰撞、摩擦、倾斜或时限**，因此每日路线不可能被变体破坏。
- 分数倍率 1 / 1.25 / 1.5；参考节拍为参考秒数 ×1.35 / 1.15 / 1；Par 偏移 -2 / 0 / +2（最低 5，最高不超过时限）；青色冷轧/琥珀夜班/冰蓝检修只改视觉。
- 实测双日期：`2026-12-04` → seed `4206476440 / fab9bc98`，第 8 关，1.25 倍分、Par 8、目标 4.41s、琥珀夜班；`2026-12-05` → seed `4223254059 / fbb9be2b`，第 7 关，1.5 倍分、Par 6、目标 4.41s、青色冷轧。关号与修正均不同。
- `tmw.daily` 保存去重排序的真实完成日期；`tmw.dailyBest` 保存每日最高分、最少完成帧、最少倾斜、关号、seed 和 modifier id。
- 标题日历用 UTC 日期减 6…0 天得到最近七天。streak 从今天完成日向前数；今天未完成时允许从昨天延续。跨月、跨年、闰日均由 UTC Date 计算。
- 只有当前变体所选官方关的**真实 complete 事件**能写每日记录。普通关、编辑器、打开页面、参考搜索但未捕获、失败与重开均不会打卡。
- 本地键统一为 `tmw.best`、`tmw.completed`、`tmw.slots`、`tmw.mute`、`tmw.daily`、`tmw.dailyBest`。

## 10. 上报、调试与平台桥接

- 上报顺序为 `ready → progress → gameOver` 或 `ready → progress → complete`。游戏中每 30 物理帧节流记录 progress；失败和胜利前确保有 progress。
- `startReplay` 重置物理但使用 `suppressReady`，不会在同一次上报会话制造第二个 ready；普通重新开始是新尝试，可发新 ready。
- `G` 暴露 `err,step,upd,press,tilt,neutral,setNoAuto,setReportTarget,state,load,replay,startReplay,findPath,samplePath,editor,share,storage,audio,daily`，另有 `restart,test,togglePause,validateOfficial`。
- `G.daily` 暴露纯 `seedFromDate/getVariant/prng/addUTCDate/recentDates/calculateStreak` 与实际 `start/calendar/state/reload`。
- `setNoAuto(true)` 关闭真实 rAF 逻辑推进、音频自动更新和 CSS 动画；手动 `G.step/upd` 仍可确定性运行。
- `static/play68*.js` 提供 parent share/home、`clickMore/dp_share/play68_share`，不含统计、自动跳转外网或资源请求。

## 11. 实测清单

以下均在最终代码上执行，不把语法通过当玩法通过：

- [x] 所有 `js/*.js`、`static/*.js`、`scripts/*.mjs` 通过 `node --check`；文件为 UTF-8 无 BOM。
- [x] Node **20.20.2**：**20/20** 官方参考宏倾斜由生产 `MazeEngine` 真实捕获终点；上表为最终重放实测。自定义 blank 搜索和从头重放也通过。
- [x] Chromium **146.0.7680.31**：`?autotest=1` 连续两轮 **76/76**，均零失败。
- [x] 前 8 项依次覆盖 boot、有限数值、核心物理数学、时间/Par/倾斜计分、危险失败、真实终点捕获、上报、best 恢复。
- [x] 覆盖 G.press 输入模拟、完整分享往返、payload/checksum/namespace 篡改和 canonical 拒绝。
- [x] `official-01`…`official-20` 每项都完整 `replayPath`，并有显式 `official-all / 全部20官办关全部可解`；没有 `forceWin`。
- [x] 官方路线额外断言 portal、双 portal、两道必经 gate 与 mover 固体碰撞；独立机制测试还验证逆向 gateBlock 和 42 帧 portal cooldown。
- [x] 每日纯种子/非法日期、双日期差异、实际变体、UTC 闰日 streak、超时不打卡、真实参考捕获后的 best/日历/streak/重读全部通过。
- [x] 倾斜加速度、斜向归一、动量、摩擦、墙、虚空、危险、超时、平台时间/相位/碰撞、计分与终局冻结均通过。
- [x] 编辑器地形、放置/删除/拖动、portal 配对与删除引用、门方向、平台 B 端/速度/相位、全局物理、空操作 redo、画布外释放、三槽保存/覆盖/载入/重命名/删除、测试切换通过。
- [x] 暂停、音频状态、合成触屏 pointer、重开、gameOver/complete 双上报、桥接别名通过。
- [x] 两轮 console warning/error、未捕获异常、`__BOOTERR` 均为 **0**；`__NET.external===0`，CDP 请求也仅本地页面/源码。
- [x] 测试恢复全部 localStorage 原值并返回标题；最终标题可见 UTC 日期、seed、所选关、modifier 和七格日历。
- [x] 真实 CDP 键盘把 x 从 80 推到 93.6305，实测加速度 350，P 暂停为 true；并非只调用 G.press。
- [x] 桌面 1440×1000 与移动 430×820 实载：两者 `scrollWidth===innerWidth`，移动七日历和触屏倾斜板可见。
- [x] `?shot=play` 实测第 72 帧 `status=playing`、`replaying=true`、球 x=238.3211；`thumbnail.jpg` 为 640×360 的真实 Canvas 图。

证据：`.scratch/autotest/tiltmaze-workshop/round-1.json`、`round-2.json`（最终均 76/76），`layout-input.json`（真实键盘/桌面/移动/mid-reference），以及同目录 PNG。封面在包内 `thumbnail.jpg`。

## 12. 未实测与已知限制

- [ ] 未在 Safari/iOS 真机验证扬声器听感、剪贴板、Web Share 和系统触摸手势；这些 API 在自动化中保持静音且不触发权限弹窗。
- [ ] 有界采样未证明任何自定义关“不可解”；复杂连续路线可能需要作者给 ref 或提高预算。
- [ ] 墙、门和平台都是轴对齐矩形；没有任意旋转多边形。固定子步圆形碰撞不是连续碰撞时间（TOI）求根，极端自定义高速仍受速度/尺寸/时限上限保护。
- [ ] 分享码无服务器签名/在线数据库；本地槽位受浏览器隐私模式和清站点数据影响。
- [ ] 视觉粒子使用确定性的环形发射和 visualFrame，不追求跨不同显示刷新率的视觉逐像素一致；物理与参考路径不依赖 visualFrame。
