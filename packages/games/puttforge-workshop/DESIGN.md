# 迷你高尔夫工坊 · Puttforge Workshop

## 1. 产品与范围

自包含的中文 vanilla Canvas / ES-module 顶视迷你高尔夫工坊。视觉是花园蓝图：翡翠球道、深色长草、琥珀沙坑、蓝色水域、青色冰面和霓虹洞旗；全部图形、音效与封面均本地生成，无外部素材、字体、CDN 或网络服务。

内置**恰好 24 个官方球洞**、完整编辑器、真实物理参考击球、有界自定义路线采样、三个本地槽位、严格分享码、UTC 每日挑战、最近七天打卡与连续天数。普通和每日模式都必须让小球实际低速进入球洞，不能把球洞赋值成成功。

## 2. 文件职责

| 文件 | 职责 |
|---|---|
| `index.html` | 中文响应式 UI、早期 `__BOOTERR`、`__NET` 审计、data favicon、标题每日卡/七日日历、24 洞选关、编辑器、HUD、弹窗与触屏按钮 |
| `js/physics.js` | 无 DOM 的 schema、固定步长圆形小球物理、逐杆模拟、完整重放与有界 best-first 采样 |
| `js/levels.js` | 24 张官方蓝图构建与官方验证；不包含另一套物理 |
| `js/references.js` | 作者阶段生成并嵌入的 24 组真实击球列表；正常启动不运行求解器 |
| `js/editor.js` | 地形刷、放置/删除/选择拖动、区域与全局参数、撤销/重做、指针捕获兜底 |
| `js/share.js` | `LGW1-puttforge` canonical UTF-8 JSON、base64url、FNV 校验与严格解码 |
| `js/daily.js` | 严格 UTC 日期、uint32 种子、显式 PRNG、变体、最近日期与 streak；Node 可导入 |
| `js/game.js` | rAF 累加器、输入、渲染、记分、存档、每日流程、上报、粒子/震屏/hit-stop 与 G 钩子 |
| `js/audio.js` | 用户手势后创建的 WebAudio 合成 SFX/BGM，`pfw.mute` 持久化 |
| `js/autotest.js` | MessageChannel 推进的 75 项页面断言，含 24 洞逐项和汇总 |
| `scripts/author-levels.mjs` | `--generate` 真实采样并写参考；无参数时独立重放和输出实测表 |
| `static/play68*.js` | 清理后的 parent share/home 与 `clickMore` / `dp_share` / `play68_share` 桥接，无统计或自动外网 |
| `thumbnail.jpg` | 640×360，从第 24 洞真实滚动中的游戏 Canvas 生成，并加本地文字标识 |

`physics.js`、`levels.js`、`daily.js`、`share.js` 均可直接由 Node ES module 导入；包内 `package.json` 仅声明 `type: module`，无依赖。

## 3. 操作与一局流程

- **鼠标/触摸拖动**：在小球静止时按住画布，向击球反方向拖动；方向由小球指向拖动向量的反向，距离决定力度，松开才调用一次 `shoot`。
- **键盘**：`←/→` 或 `A/D` 调角度；`↑/↓` 或 `W/S` 调力度；`Space/Enter` 击球。`P` 暂停，`R` 重开，`M` 静音。
- 触屏另有逆/顺时针、力度减/加和击球按钮。所有路径最终进入同一个 `GolfEngine.shoot`；滚动中、暂停中或终局均拒绝新杆。
- 水域罚一杆并回到本杆前的静止落点。达到最大杆数且未进洞会失败；没有“演示成功”或强制通关按钮。
- 编辑器左键应用工具、右键删除；选择工具可拖动 tee/cup/墙/弹垫/区域。`Ctrl+Z` 撤销，`Ctrl+Y` 或 `Ctrl+Shift+Z` 重做。
- “可达性采样”返回实际击球列表后才允许参考回放；未找到只报告预算耗尽，不证明不可解。
- `?shot=editor` 是真实第 21 洞编辑场景；`?shot=play` 是第 9 洞参考击球第 36 帧，实测 `status=moving`、`strokes=1`，并非静态摆拍。
- `?daily=YYYY-MM-DD` 打开指定严格 UTC 日期的每日挑战；非法日期显示中文错误并回标题。

## 4. 数据结构、严格校验与上限

根字段只允许 `v,id,name,hint,terrain,items,par,maxStrokes,physics,ref`，其中 `ref` 可省略；未知字段、缺字段、错误类型和控制字符均拒绝，错误为中文。

- `v=1`；`id` 必须是**字符串**且为 1–40 位安全 ASCII；名称 1–24 字，提示 0–80 字。
- 地形严格 18 行 × 30 字符：`f` 球道、`r` 长草、`s` 沙、`i` 冰、`w` 水。
- 构件 2–64 个，必须且只能有一个 tee 和一个 cup，两者至少相距 48 px。
- 墙最多 24；弹垫最多 16；坡度与风区合计最多 12。
- tee/cup 坐标距画布边至少 16 px。墙宽高为整数，范围 16 至画布宽/高且矩形不得出界。
- 弹垫半径整数 8–40 px，圆心须给圆半径留边界。
- 区域宽高整数 32–384 px，不得出界；角度 `0 ≤ angle < 360`。
- 坡度加速度 0–180 px/s²，风加速度 0–140 px/s²。
- 标准杆整数 1–8；最大杆数整数 `par–12`。
- 摩擦倍率 0.5–1.8；最大击球速度 360–900 px/s；进洞速度上限 35–150 px/s。
- 参考击球为 1–`min(12,maxStrokes)` 个 `[角度,力度]`；角度 -3600–3600，力度 0.01–1。
- 分享码最多 60000 字符；槽位读取时重新执行同一 schema，损坏项显示为空槽。

## 5. 物理常数与每步顺序

内部画布 960×576，网格 32 px。游戏壳以 `1/60 s` 固定步长更新，每个逻辑帧执行**两个 `1/120 s` 物理子步**。`G.step/upd` 的兼容 dt 参数不会改变固定物理步长。rAF delta 上限 100 ms，每帧最多补 6 个逻辑步；隐藏页清空累计。

| 参数 | 数值 / 规则 |
|---|---|
| 小球半径 | 7 px，顶视圆形 |
| 球洞捕获半径 | 11 px，按积分后的球心实际距离 |
| 击球初速 | `maxShot × (0.12 + 0.88 × power)` |
| 力度规范化 | 先 clamp 到 0.01–1，再四舍五入到三位小数；**该量化值同时驱动初速和写入 shotHistory**，避免实机成功而记录重放失败 |
| 球道减速度 | 145 px/s² × 全局倍率 |
| 长草减速度 | 345 px/s² × 全局倍率 |
| 沙地减速度 | 760 px/s² × 全局倍率 |
| 冰面减速度 | 20 px/s² × 全局倍率 |
| 坡度 / 风 | 对包含球心的所有区域方向向量求和，先加速度再摩擦 |
| 外墙 / 石墙 | 圆形-AABB/边界解穿透，法向恢复系数 0.78 |
| 弹垫 | 圆形-圆形解穿透，法向响应系数 1.12，碰后速度上限 900 px/s |
| 静止 | 子步末速度 ≤3 px/s，速度归零并结算；之后才能下一杆 |
| 进洞 | 球心距杯心 ≤11 px **且**速度 ≤`cupSpeed`；保留实际进洞坐标，不把球传送到杯心 |
| 水域 | 中心进入 `w` 地形；加一杆罚杆、记录 hazard、回到本杆前 lie；达到上限则失败 |
| 单杆超时 | 3600 个逻辑帧 / 60 秒仍滚动则失败，防止持续风坡造成无限回合 |
| 终局 | complete/failed 后 `frame` 与 `movingFrames` 都冻结 |
| hit-stop | 弹垫/进洞 4 帧（66.7 ms），水域 5 帧（83.3 ms） |
| 震屏 / 粒子 | 震屏最大 7 px；固定 180 粒子池循环复用 |

每个物理子步顺序：

1. 求坡度与风区加速度并修改速度。
2. 按当前地形做确定性的线性减速。
3. 积分位置。
4. 解画布边界、石墙与弹垫碰撞。
5. 检查低速真实进洞。
6. 检查水域罚杆/重置。
7. 检查静止和杆数结算。

### 计分

相对成绩为 `strokes - targetPar`，显示 `E / -N / +N`。基础分：

```text
max(0, round(5000 - (strokes-targetPar)×850 - penalties×250 - movingFrames/45))
```

只使用实际滚动帧，因此瞄准、暂停和终局后分数不会继续下降。每日显示/上报分为 `round(基础分 × 每日倍率)`。普通 best 存最高分，结果同时显示杆数、Par、相对成绩与得分。

## 6. 官方 24 洞实测表

下表来自最终嵌入 `references.js` 的完整 `replayShots`：每杆都从静止状态调用生产 `shoot`，逐帧到 rest/cup/hazard，再从新引擎完整重放。帧数为实际物理滚动帧，不含瞄准/回放间隔；均无罚杆。总计 **46 杆、6732 物理帧**，最短 151、最长 612。

| 洞 | 名称 | Par | 参考/实际杆数 | 物理帧 |
|---:|---|---:|---:|---:|
| 1 | 翡翠直线 | 2 | 1 | 160 |
| 2 | 长草减速 | 2 | 1 | 167 |
| 3 | 琥珀沙坑 | 2 | 2 | 247 |
| 4 | 冰蓝长廊 | 2 | 1 | 211 |
| 5 | 水岸一击 | 2 | 1 | 160 |
| 6 | 折墙练习 | 3 | 3 | 520 |
| 7 | 弹垫入门 | 3 | 2 | 247 |
| 8 | 顺坡果岭 | 2 | 1 | 171 |
| 9 | 顺风花园 | 2 | 1 | 190 |
| 10 | 沙水抉择 | 3 | 1 | 151 |
| 11 | 冰面反弹 | 3 | 2 | 247 |
| 12 | 横坡轻推 | 3 | 2 | 247 |
| 13 | 双墙折线 | 4 | 2 | 312 |
| 14 | 环湖慢行 | 3 | 1 | 163 |
| 15 | 逆坡轻推 | 3 | 2 | 273 |
| 16 | 侧风回廊 | 3 | 2 | 326 |
| 17 | 弹垫矩阵 | 4 | 2 | 247 |
| 18 | 沙冰交界 | 3 | 2 | 246 |
| 19 | 三重水门 | 5 | 5 | 612 |
| 20 | 花园迷宫 | 4 | 3 | 448 |
| 21 | 风坡合奏 | 4 | 1 | 168 |
| 22 | 翡翠之字 | 4 | 3 | 570 |
| 23 | 霓虹大师 | 4 | 2 | 192 |
| 24 | 工坊锦标赛 | 5 | 3 | 457 |

前 10 洞依次引入基本力度、长草、沙、冰、水岸、折墙、弹垫、顺坡、顺风和组合；后 14 洞加入横坡/侧风、错位墙、水路、冰面反弹与风坡合奏。页面套件还分别实测水 hazard、墙反弹、弹垫加速、坡/风加速度和四种非水地形摩擦，不以“路线碰巧成功”代替机制测试。

作者阶段命令：

```bash
node scripts/author-levels.mjs --generate
node scripts/author-levels.mjs
```

生成器每找到一条路线会立即用新引擎重放，再验证序列化到三位小数后的列表；最终无参数命令再次验证所有 24 洞。

## 7. `sampleHole` 算法与诚实边界

`sampleHole(level,{maxNodes,maxShots,maxStepsPerShot,useReference})` 是纯函数式路线发现接口，不读 DOM、时钟、存储或随机数。

1. 有嵌入 `ref` 且未禁用时，它总是**第一确定性候选**。只有 `replayShots` 从新 `GolfEngine` 完整重放并真实 complete 才返回成功；坏 ref 会明确报错，不用搜索结果掩盖。
2. 自定义搜索节点保存某一静止 lie 的引擎快照和到达它的实际击球列表。每条边只做一次 `shoot(angle,power)`，随后运行同一个 `step` 到 rest/cup/hazard/fail；绝不直接改球坐标或杯状态。
3. 候选 bank 以当前球指向杯的方向为基准，包含有界角度偏移和 0.12–1 的离散力度；扩展后加入 30° 全向 bank。
4. best-first 优先级为杯距、杆数惩罚和少量滚动步修正；以 12 px 位置格与杆数去重。
5. 找到杯状态后，仍从初始 tee 对完整列表再次 `replayShots`，成功才返回 `{ok:true,shots,replay}`。
6. 默认最多 900 个候选、6 杆、每杆 2400 帧；参数硬上限 20000 节点、12 杆、3600 帧。无结果显示“达到有界搜索上限不代表关卡不可解”。

它是连续物理游戏中的有界路线发现器，不是不可解证明器，也不保证找到最少杆路线。

## 8. 分享码算法

严格格式：

```text
LGW1-puttforge-<base64url canonical UTF8 JSON>-<4 checksum>
```

载荷 envelope 固定为 `{n:"puttforge",v:1,level:...}`。编码器先执行完整 schema，再按固定根字段、physics 字段、item 字段顺序生成无空白 JSON，以 TextEncoder 编码 UTF-8。base64url 无 `=`，末尾未使用位必须为零。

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

- `seedFromDate` 只接受真实存在的补零 `YYYY-MM-DD` UTC 公历日期；拒绝斜杠、非补零、前后空白、带时间及不存在的日期。对固定 ASCII namespace `puttforge-workshop/daily/v1:` 加日期计算 FNV-1a，返回 uint32。
- `dailyPRNG(seed)` 是显式状态 Mulberry 风格 uint32 流；没有 `Math.random`、时钟或环境输入。相同日期与目录的 `getVariant` 返回深度相等的新对象。
- PRNG 依次选择 24 洞下标、分数倍率、Par 目标与天气视觉。**不修改地形、构件、ref、碰撞或全局物理**，因此每日路线不可能被变体破坏。
- 分数倍率 1 / 1.25 / 1.5；Par 目标为官方 Par -1 / +0 / +1（最低 1）；晨露/晴光/晚霞只改视觉。
- 实测双日期：`2026-12-04` → seed `1544467664 / 5c0eb4d0`，第 8 洞，1.5 倍分、目标 Par 3、晴光；`2026-12-05` → seed `1561245283 / 5d0eb663`，第 24 洞，1.5 倍分、官方 Par 5、晴光。洞号与修正均不同。
- `pfw.daily` 保存去重排序的真实完成日期；`pfw.dailyBest` 保存每日最高分、最少杆、最少完成帧、洞号、seed 和 modifier id。
- 标题日历用 UTC 日期减 6…0 天得到最近七天。streak 从今天完成日向前数；今天未完成时允许从昨天延续。跨月、跨年、闰日均由 UTC Date 计算。
- 只有当前变体所选官方洞的**真实 complete 事件**能写每日记录。普通洞、编辑器、打开页面、参考搜索但未进洞、失败与重开均不会打卡。
- 本地键统一为 `pfw.best`、`pfw.completed`、`pfw.slots`、`pfw.mute`、`pfw.daily`、`pfw.dailyBest`。

## 10. 上报与调试

- 上报顺序为 `ready → progress → gameOver` 或 `ready → progress → complete`。每次静止/水域结算记录 progress；失败和胜利前确保有 progress。
- `startReplay` 重置物理但使用 `suppressReady`，不会在同一次上报会话制造第二个 ready；普通重新开始是新尝试，可发新 ready。
- `G` 暴露 `err,step,upd,press,setNoAuto,setReportTarget,state,load,shoot,simulate,sample,editor,share,storage,audio,daily`，另有 `restart,test,startReplay,replay,togglePause,validateOfficial`。
- `G.daily` 暴露纯 `seedFromDate/getVariant/prng/addUTCDate/recentDates/calculateStreak` 与实际 `start/calendar/state/reload`。
- `setNoAuto(true)` 关闭真实 rAF 逻辑推进、音频自动更新和 CSS 动画；手动 `G.step/upd` 仍可确定性运行。

## 11. 实测清单

以下均在最终代码上执行，不把语法通过当玩法通过：

- [x] 所有 `js/*.js`、`static/*.js`、`scripts/*.mjs` 通过 `node --check`。
- [x] Node 22.22.3：**24/24** 官方参考击球由生产 `GolfEngine` 真实进洞；上表为最终重放实测。
- [x] Chromium 146.0.7680.31：`?autotest=1` 连续两轮 **75/75**，均零失败。
- [x] 前 8 项依次覆盖 boot、有限数值、核心物理数学、计分/相对 Par、失败、真实进洞、上报、best 恢复。
- [x] 覆盖 G.press 输入模拟、完整分享往返、payload/checksum/namespace 篡改、canonical 拒绝。
- [x] `official-01`…`official-24` 每项都先 `sampleHole` 再新引擎重放，并有显式 `official-all / 全部24官办洞全部可解`。
- [x] 每日纯种子/非法日期、双日期差异、实际变体、UTC 闰日 streak、失败不打卡、真实参考进洞后的 best/日历/streak/重读全部通过。
- [x] 地形摩擦、坡度、风力、石墙、弹垫、水罚杆/重置、杯速门、静止才能击球、最大杆数均通过。
- [x] 任意 0.6184 力度先量化成 0.618，实机进洞列表可精确重放；complete 后 100 步帧数保持冻结。
- [x] 编辑器放置/删除/拖动、tee/cup、区域参数、规则、全局物理、空操作 redo、画布外释放、三槽保存/覆盖/重命名/删除、测试切换通过。
- [x] 暂停、音频状态、合成触屏 pointer、重开、gameOver/complete 双上报、桥接别名通过。
- [x] 两轮 console warning/error、未捕获异常、`__BOOTERR` 均为 **0**；`__NET.external===0`，CDP 请求也仅本地页面/源码。
- [x] 测试恢复全部 localStorage 原值并返回标题；最终标题可见 UTC 日期、seed、所选洞、modifier 和七格日历。
- [x] 桌面 1440×1000 与移动 430×820 实载：移动横向 `scrollWidth===430`，每日卡和七日历可见。play 截图状态实测 moving。
- [x] `thumbnail.jpg` 是 640×360 的真实第 24 洞 Canvas 图，不是占位色块。
- [ ] 未在 Safari/iOS 真机验证扬声器听感、剪贴板、Web Share 和系统触摸手势；这些 API 在自动化中保持静音且不触发权限弹窗。
- [ ] 有界采样未证明任何自定义洞“不可解”；复杂连续路线可能需要作者给 ref 或提高预算。

证据：`.scratch/autotest/puttforge-workshop/round-1.json`、`round-2.json`（最终均 75/75），`layout-cover.json`（桌面/移动布局与 mid-shot 状态），以及同目录 PNG。封面在包内 `thumbnail.jpg`。

## 12. 已知限制

- 墙体为轴对齐矩形，弹垫为圆；没有任意旋转多边形或斜坡高度，坡度是顶视加速度区。
- 碰撞是固定子步的离散圆形求解，不是连续碰撞时间（TOI）求根；极限自定义参数仍受 60 秒单杆上限保护。
- 分享码无服务器签名/在线数据库；本地槽位受浏览器隐私模式和清站点数据影响。
- 自动采样的角度/力度 bank 有界，不保证最优，也不能把无结果当作不可解证明。
