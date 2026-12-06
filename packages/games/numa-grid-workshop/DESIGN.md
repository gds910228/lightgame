# 数澜谜盘 / Numa Grid Workshop — 设计与验证

## 1. 目标与规则

这是一个纯 Canvas、原生 ES Modules 的中文参数化数独创作工坊。墨靛线条、翡翠用户墨迹、琥珀选格与纸张蓝图底纹全部由 CSS / Canvas 绘制；没有外部图片、字体、音频或运行时网络依赖。

- 盘面为 **4×4、6×6、9×9**，空格以 `0` 表示。
- 每行、每列、每个区域必须恰好包含 `1..N` 各一次。
- 标准宫：4×4 为 2×2；6×6 支持 2 行×3 列与 3 行×2 列；9×9 为 3×3。
- 不规则 / jigsaw 使用任意四向连通的 N 格区域，不以视觉形状代替约束。
- 恰好 **100 道官办静态题**，最终数据位于 `js/levels.js`。浏览器不会随机生成官办题。
- 官办题由确定性算法生成，再按实测线索数、求解节点和目标难度作作者筛选；**没有声称经过人类谜题评审或人工试玩定级**。

## 2. 数据与区域 schema

官办题每题包含：

```js
{
  id: "ngw-001",
  size: 4 | 6 | 9,
  variant: "block" | "jigsaw",
  blockRows, blockCols,
  difficulty: "tutorial" | "easy" | "medium" | "hard" | "expert",
  regions: Number[N * N], // 每格的区域编号 0..N-1
  givens: Number[N * N],  // 0 或 1..N
  solution: Number[N * N],// 完整的 1..N 解答
  clues, nodes,            // 最终静态题的实测值
  generation: { seed, targetClues, score, selectedFrom }
}
```

`regions` 必须覆盖所有格子，每个编号恰好出现 N 次。编辑草稿允许暂时不完整，测试、导出和导入会拒绝非法分区；需要连通的场景额外做四邻接 flood-fill。`validateGrid` 还检查数组长度、整数范围、已知数单位冲突、完整解答单位约束，以及解答与已知数的一致性。

## 3. 纯 Node 求解器

`js/solver.js` 不引用 DOM、Storage、Audio 或浏览器全局，可直接由 Node ESM 导入。

```js
solveGrid(level, { maxSolutions = 2, maxNodes = 200000 })
```

算法：

1. 用位掩码记录行、列、区域已用数字；空格候选为全集减去三个单元的并集。
2. 反复执行裸单候选与每个行/列/区域中的隐性单候选传播。
3. 选择候选最少的空格（MRV），按数字升序确定性回溯。
4. trail 记录赋值并精确撤销；找到解时保存独立数组。
5. 每次搜索调用（包括根）计一个节点，达到 `maxNodes` 即停止并标记 `capped`。

返回 `solutions / solution / count / unique / exhausted / unknown / nodes / capped / valid / error`：

| 情况 | count | exhausted | unique | unknown |
|---|---:|---|---|---|
| 完整搜索，恰一个解 | 1 | true | true | false |
| 完整搜索，无解 | 0 | true | false | false |
| 找到两个解并达到 `maxSolutions=2` | 2 | false | false | false |
| 节点耗尽，尚不能决定 | 0 或 1 | false | false | true |
| `maxSolutions=1` 找到一个解但未继续 | 1 | false | false | true |

因此 `count` 是本次实际找到的解数，不伪装成 capped 搜索的全空间总数；只有 `exhausted && count===1` 才声明唯一。参数边界为 `maxSolutions 1..100`、`maxNodes 1..10,000,000`。官办题与提示默认上限 200,000 节点、最多两个解。

## 4. 确定性生成与筛选

开发脚本 `generate-levels.mjs` 使用 xorshift32，固定种子 **0x4E554D41**（“NUMA”）。

- 标准完整解由合法 pattern、带内/栈内行列排列与数字重命名生成。
- jigsaw 先以带随机并列排序的 Warnsdorff 回溯构造 Hamiltonian 路径，再切成 N 段，每段恰为连通的 N 格区域；空盘求解得到完整解。
- 按该尺寸的确定性随机顺序尝试撤去线索。每次撤除都用同一求解器证明仍然穷举唯一且解答匹配，否则恢复。
- 启蒙/简单各选 3 个候选，中等选 5 个，困难/专家各选 12 个。选择代价为：

```text
2.5 × |实测线索数 - 目标线索数|
+ |log2((实测节点 + 1) / (目标节点 + 1))|
```

同分时取较少节点。目标线索：

| 尺寸 | 启蒙 | 简单 | 中等 | 困难 | 专家 |
|---|---:|---:|---:|---:|---:|
| 4×4 | 12 | 10 | 8 | 6 | 5 |
| 6×6 | 24 | 20 | 16 | 13 | 11 |
| 9×9 | 42 | 34 | 28 | 24 | 21 |

筛选是确定性的作者侧算法选择，不是运行时随机，也不等同于人工难度评价。尤其小尺寸常由传播直接完成，所以节点为 1 是正常实测结果，不能解读为人类只需一步。

## 5. 百题分布与实测表

总数分布：4×4 二十题、6×6 三十题、9×9 五十题；每档难度二十题；标准宫五十题、jigsaw 五十题。ID 1–20 为 4×4，21–50 为 6×6，51–100 为 9×9；每个尺寸内部依次按五档难度排列。

以下是最终 `node verify.mjs` 对静态数据重新求解的范围，而不是生成目标：

| 尺寸 / 难度 | 数量 | 线索范围 | 节点范围 | 标准 / 异形 |
|---|---:|---:|---:|---:|
| 4×4 启蒙 | 4 | 12–12 | 1–1 | 2 / 2 |
| 4×4 简单 | 4 | 10–10 | 1–1 | 2 / 2 |
| 4×4 中等 | 4 | 8–8 | 1–1 | 2 / 2 |
| 4×4 困难 | 4 | 6–6 | 1–1 | 2 / 2 |
| 4×4 专家 | 4 | 5–5 | 1–1 | 2 / 2 |
| 6×6 启蒙 | 6 | 24–24 | 1–1 | 3 / 3 |
| 6×6 简单 | 6 | 20–20 | 1–1 | 3 / 3 |
| 6×6 中等 | 6 | 16–16 | 1–1 | 3 / 3 |
| 6×6 困难 | 6 | 13–13 | 1–1 | 3 / 3 |
| 6×6 专家 | 6 | 11–11 | 1–3 | 3 / 3 |
| 9×9 启蒙 | 10 | 42–42 | 1–1 | 5 / 5 |
| 9×9 简单 | 10 | 34–34 | 1–1 | 5 / 5 |
| 9×9 中等 | 10 | 28–28 | 3–45 | 5 / 5 |
| 9×9 困难 | 10 | 24–24 | 7–235 | 5 / 5 |
| 9×9 专家 | 10 | 21–24 | 1–562 | 5 / 5 |

全量 Node 实测 **100/100 穷举唯一、解答匹配，最大 562 节点**。每个浏览器 `official-001..100` 断言也独立调用求解器，不使用上述 Node 结论代替运行验证。

## 6. 游玩、计分与反馈

- 点击/触摸选格；数字键或屏幕数字键填数，Delete/Backspace/0 删除。
- 方向键移动，N 切换 N 个候选笔记，Z 撤销，R 重置，H 提示，P 暂停，M 静音。
- 同行、同列、同区域、同数字、冲突与错误值分别高亮；正确填数清理同单元候选。
- 错误值进入盘面并计一次失误，默认三次达到 `gameOver`；失败后能撤销最后一笔或重开。正确填满触发 `complete`。
- 状态为 `ready / progress / gameOver / complete`，暂停是正交状态。上报遵循 `ready → progress → gameOver|complete`。
- 提示对**当前盘面**运行求解器，不以嵌入答案冒充提示；当前无解、多解或 capped unknown 都会显示中文原因。

计分（始终截断到不低于 0）：

```text
正确用户填数 × 100 - 失误 × 120 - 提示 × 75
+ 完成时 max(0, par - floor(秒数)) × 2
```

`par = N² × 10`，困难用 N²×15，专家用 N²×18。固定 1/60 更新；60–75ms hit-stop、最大 5px shake、最多 90 粒子。WebAudio 只在真实手势解锁，合成短音效与低声循环音型，M/按钮静音。

## 7. 编辑器与本地存档

编辑与游玩分离。支持：

- 尺寸、标准宫行列、标准/jigsaw 类型、名称、难度、容错、笔记参数。
- 数字键放置/删除线索；在线索工具下真实 pointer drag 移动已有线索，占用目标、自拖与画布外释放为 no-op。
- 区域笔刷与区域编号选择；一次拖动笔划只产生一条历史，cancel 回滚未提交笔划。
- 独立 60 层 undo/redo；no-op 不入栈且不清空 redo；测试游玩使用独立副本，可返回原稿。
- 测试、导出、导入均要求合法连通区域、合法已知数与穷举唯一解。多解、无解、节点未知、尺寸/单位/区域错误均给出严格中文原因。
- 三个存档位，支持保存、明确覆盖、载入、重命名和删除。存档结构合法但不要求草稿唯一；测试/导出才强制唯一。

存储键：`ngw.best`、`ngw.completed`、`ngw.slots`、`ngw.mute`。每日完成和每日最佳独立使用 `ngw.daily`、`ngw.dailyBest`，不会写入官办 best/completed。所有访问都有异常保护；自测结束后精确恢复测试前全部 localStorage。

## 8. 分享码与校验

格式严格为：

```text
LGW1-numagrid-<base64url canonical UTF-8 JSON>-<4 checksum>
```

JSON 根字段且仅允许 `n / v / size / regions / givens / solution / settings / blockRows / blockCols`，其中 `n="numagrid"`、`v=1`。设置完整保存 `name / variant / difficulty / mistakeLimit / notes`；宫行列参数也完整往返，`solution` 为完整数组或 `null`。

1. 对象键递归按码元字典序排列，数组保持规定顺序，无多余空白，生成规范 JSON。
2. UTF-8 编码后 Base64URL，去掉 `=` 填充。
3. 对**ASCII payload 本身**（不含前缀、不含连字符）执行 FNV-1a-32：初值 `0x811c9dc5`，每字节 xor 后乘 `0x01000193`。
4. 取哈希低 24 位，按三个大端字节编码为无填充 Base64URL，恰四个字符。
5. 使用 anchored 正则解析，不对完整分享码做朴素 `split('-')`。

总长上限 24,000；载荷上限 18,000 字符。导入检查外层和内部命名空间、版本、严格字段、fatal UTF-8、Base64URL、schema、区域/单位、解答一致性，并重编码逐字比对以拒绝非规范 JSON。分享校验用于意外/普通篡改检测，不声称密码学签名。

## 9. 调试、站点桥接与离线

`window.G` 提供 `err / step / upd / press / setNoAuto / setReportTarget / state` 以及 `load / input / move / select / notes / undo / reset / solve / hint`、`daily / editor / share / storage / audio / bridge` 辅助接口。`G.daily` 包含 `seedFromDate / getVariant / getDailyLevel / start / state / reload / calendar` 与 UTC 日期、PRNG 辅助；`press` 与真实键盘共用处理路径。

- `?shot=play`：真实 9×9 专家 jigsaw 官办题，填入七个正确用户值并展示真实候选。
- `?shot=editor`：真实 6×6 jigsaw 官办题载入编辑器，并实际执行一次线索拖移。
- `?autotest=1`：首句禁止自动推进，MessageChannel 让出，默认静音，显示报告，结束后恢复标题和存储。
- `?daily=YYYY-MM-DD`：严格校验 UTC 日期并开始该日的真实重标谜盘；非法日期显示中文错误并回标题。
- `static/play68*.js` 提供 `handleGlobalShare(score)` 父页面优先分享、`goHome()` 到 `/`、`clickMore / dp_share / play68_share` 等兼容别名。
- `window.__NET` 包装 fetch、XHR、WebSocket、sendBeacon；页面本身零外网资源，favicon 为 data URI。
- `thumbnail.jpg` 是实机 `?shot=play` 截图转换的 640×360 JPG，不是占位图。

## 10. UTC 每日挑战与打卡

- `js/daily.js` 为可直接由 Node ESM 导入的纯模块。严格校验真实 `YYYY-MM-DD` UTC 日期，以 `numa-grid-workshop/daily/v1:` 加日期做 FNV-1a uint32 哈希，再由显式 uint32 PRNG 派生选择、排列与修饰；不调用 `Math.random`，同日返回深度相等的新对象，两个显式日期有不同 seed 和实际谜盘。
- 每日从 100 官办题中选一道。对 `1..N` 做确定性 Fisher–Yates 双射排列（恒等排列会交换前两项），`digitMap[旧数字-1]` 给出新数字。**同一映射同时应用于 givens 与 solution**；空格仍为 0。size、variant、block 参数、regions、格点位置和线索零模式不变，因此行列/区域约束与穷举唯一性保持。100 份官办静态数据不改写。
- 其余修正仅为挑战目标秒数（官办 par × 1/1.25/1.5）、展示/上报/每日最佳的 1/1.25/1.5 倍分及 CSS 视觉主题。时间不是新增失败期限，倍分不改变基础正确填数/失误/提示公式。每日提示仍对**当前实际重标盘面**调用 `solveGrid`，不会读取原官办答案冒充提示。
- 标题中文每日卡明示 UTC 日期、seed、官办编号、数字映射和全部修饰，展示最近七天打卡日历、今日最佳、累计天数与 UTC 连续 streak。今天未完成时 streak 可锚定昨天；跨闰日和断档由纯日期函数处理。
- 只有当前每日题所有空格经真实输入路径填成重标 solution，才在 `completeGame` 写日期和最佳；未游玩与三次错误进入 `gameOver` 均不打卡。每日重开保留同一变体，回标题/进入工坊会退出每日状态。

## 11. 实测清单与边界

执行：

```bash
node verify.mjs
node /mnt/tos/workspace/.scratch/workshop/runtest.mjs numa-grid-workshop --rounds=2 --shots --port=8765
python /mnt/tos/workspace/.scratch/workshop/thumbnail.py numa-grid-workshop
```

### 已实际验证

- [x] 所有 JS/MJS 通过 `node --check`。
- [x] Node 最终静态数据 100/100 合法分区、穷举唯一、解答匹配，最大 562 节点；另有 **100/100** 确定性数字重标每日变体同时映射 givens/solution、保持区域且穷举唯一。
- [x] Chromium 主 runner 最终连续两轮（端口 **9501**）均 **170/170，通过，0 失败**。首次整合轮端口 9471 亦为 170/170。
- [x] 每轮含 100 条逐题 solver 断言、`official-all`「全部100官办题全部可解」及唯一解聚合。
- [x] 原 165 项全部保留，新增恰好五项：`daily-seed-pure`、`daily-double-date`、`daily-start-variant`、`daily-calendar-streak`、`daily-genuine-completion`。每日开始项检查 100 题映射且实际求解当前变体；完成项先制造三次真实错误并确认不打卡，再重开、逐格真实填满、重读存储/日历，且官办 best/completed 字符串不变。
- [x] 前 8 项覆盖启动、有限数值、核心数学、计分、失败、胜利、上报、best；另有强制 `G.press` 输入变化。
- [x] 多解、无解、节点 cap、候选、提示、失误、暂停、重开、音频、触摸、粒子均通过。
- [x] 分享全字段往返、checksum/payload 篡改、命名空间、规范 JSON、长度、解答一致性测试通过。
- [x] 编辑放置/删除、真实指针 drag、外部释放、区域笔划、cancel、undo/redo、no-op redo、参数、测试切换、三槽和模态框通过。
- [x] 两轮均 `__BOOTERR=[]`、console warning/error 为零、CDP 外网请求为零、页面 `__NET.external=0`。
- [x] `editor.png`、`play.png` 和最终标题画面已实载截图；存储恢复与最终标题断言通过。
- [x] 额外 CDP 冒烟：真实键盘使正确填数 7→8；真实鼠标路径拖移线索且历史恰增 1；390×844 触屏视口棋盘 360px、页面 scrollWidth=390，无横向溢出。

证据：`.scratch/autotest/numa-grid-workshop/round-1.json`、`round-2.json` 及对应 PNG；两轮均精确恢复原始存储、上报目标和最终标题。`?daily=2026-12-05` 已实载 `ngw-032`、seed `2bc9baf7`，boot/console/external 均为 0；桌面及 390×844 标题每日卡、日历已截图检查。`metadata.json` 仅英文 description 增加每日说明，100 项 `levelThumbnails` 的 JSON SHA-256 前后均为 `7a3f76909f3cbeefb6a897613c51cf725c162ddc6d06d897ef12f456f817efda`。

### 仅实现确认 / 未宣称实测

- 未在实体手机、Safari、Firefox 上实机试玩；已用 Chromium 390×844 触屏仿真、PointerEvent 和真实 CDP 键鼠验证。
- 系统剪贴板、原生 `navigator.share`、跨域父页面实际导航依赖宿主权限，未对外部宿主做集成实测；本地桥接函数与别名已测试。
- 难度是算法测量分档，不声称人类评审、教育适用性或所有玩家体验一致。
- 不保证任意用户构造的巨大搜索都能在 200,000 节点内判完；这种情况会诚实返回“未知”，不会误判无解。
