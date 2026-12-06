# 编码评审报告 v1 — fix-workshop-level-design-20261205(阶段 4,独立 code-reviewer)

> 阶段4产出 | code-reviewer(独立视角,只读评审,未修改任何交付文件) | 日期:2026-12-05
> 版本递增:v1, v2... 旧版不删 | 轮次上限:2 轮,超出升级人工
> 评审基准:request_analysis/spec.md(v3)+ tasks.md + coding/coding_report_v1.md + cratecraft/coding_report.md + 项目编码规范.md + 游戏工坊开发规范.md
> 已知勿重复项已遵守:两游戏目录未入 git(已离线备份)/ 旧 1/2 关镜像教学对豁免(澄清 #7)/ AC-L7 阈值 1.5× 依据在 spec / `.scratch/` 一次性脚本不属交付物

## 0. 实测验证记录(评审者本机复跑,全部限堆 ≤1024、加 timeout、单进程)

| 命令 | 结果 |
|---|---|
| `node --check`(leapforge 12 个 js/mjs + cratecraft 10 个 js/mjs,含 reference 冻结夹具) | 全部 OK |
| `timeout 120 node --max-old-space-size=1024 --no-warnings packages/games/cratecraft-workshop/scripts/audit-levels.mjs --quick` | **AUDIT PASS,exit 0**;par 序列 1,1,1,4 / 5,6,7,8 / 9,10,11,12 / 13,14,15,15 / 16,17,18,18 / 19,19,20,20;nodes 最大 18243(第 20 关)≤ 40000;合计 0.45 s |
| `timeout 300 node --max-old-space-size=1024 --no-warnings packages/games/leapforge-workshop/scripts/author-levels.mjs`(验证模式) | **VERIFIED 60/60**(全部 complete、金币全收、零嵌入实体),exit 0;逐关帧数与归档审计 audit-full3.txt 一致 |
| `timeout 300 node --max-old-space-size=1024 --no-warnings packages/games/cratecraft-workshop/scripts/generate-levels.mjs select`(dry run,未加 --write) | 选出的 24 关与已发布 `js/levels.js` **逐项一致**(棋盘、par、名称、提示、nodes),exit 0 → 固定种子的生成/选关管线可复现 |
| 归档浏览器自测 `.scratch/autotest/{leapforge,cratecraft}-workshop-post/round-{1,2}.json` | 120/120 ×2 与 96/96 ×2,0 失败(与两份 coding_report 声明一致) |
| `diff -rq packages/games/{leapforge,cratecraft}-workshop packages/app/public/games/…`(AC-X1 复验) | cratecraft 零差异;**leapforge 有 2 个文件不一致**(见 R1) |

正确性抽查结论(未发现缺陷,列出核对过的关键点):

- **Cratecraft A\***(`js/logic.js:234-379`):暂存缓冲区单一归属属实(被展开节点独占 parN/boxN/fifoN、子节点独占 parC/boxC/fifoC,`region()` 显式收缓冲区,:280-299);启发式(≤6 箱完美匹配,>6 箱 Σdist)可采纳且一致,且非胜局 h(n)≥1 保证"首次生成胜局即最少推动数"成立(:362);惰性重开与过期条目跳过(:342,357);`walkTo` 步行段方向字符推导核对无误(:327);返回前必经生产 `replayMoves` 回放(:373);`nodes`=堆插入次数、`expanded`=展开数与 spec AC-C3 口径一致。
- **Leapforge 度量**(`scripts/difficulty.mjs`):闭环位置触发、每跳恰好一次抽样、支撑含土狼时间且土狼内起跳不钳回原位(:99-105)、停稳跳按时间触发(:101)、采样副本移除巡逻机(:63)——与 spec AC-L3 四项有效性前提一一对应;零噪声成功率 =100% 已入审计断言(`audit-levels.mjs:60`);容差二分的上下界与封顶处理正确(:133-141)。
- **AC-L7**(`audit-levels.mjs:17,108-140`):重解在含巡逻机的真实关卡去币副本上进行(:113),预算表 `L7_PLANS` 与 spec 五档逐字一致;(1.3,1.7] 边界用第二种子均值分类(:129-133);无航点搜索未搜完明确标"未验证"、仅作报告(:142-147)。
- **AC-C4 镜像豁免**:审计(`audit-levels.mjs:19-20,69-77`)与选关器(`generate-levels.mjs:252-258`)均以 `boardKey`(含左右镜像归一)放行且仅限第 1/2 关;第三张同键盘仍会被拒。
- **输入校验/安全/卫生**:两游戏 schema 严格拒绝未知字段/字符/越界(`physics.js:55-122`、`logic.js:20-49`);源码 grep 无 1games.io 之外的 URL,`__NET.external===0` 在两份自测中有断言;localStorage 前缀 lfw/cfw 有在测断言(storage-prefix);编辑器对嵌入实体在搜索前直接拒绝(`editor.js:169-173`,中文警告);未发现 innerHTML 注入点或硬编码密钥。
- **状态管理**:编辑器 undo/redo(含空笔画不清空 redo 栈)、游玩撤销快照、`PlatformWorld.snapshot/restore` 均有在测断言通过。
- **确定性**:`generate-levels.mjs select` dry-run 从冻结候选 JSONL 复原出与发布版逐项一致的 24 关表;`attemptRng(seed,tier,i)` 按序号派生随机流、候选逐条落盘可续跑(`generate-levels.mjs:72,84-92`);`author-levels.mjs --check` 提供重建比对(本次未跑,属重型命令)。

## 1. 阻塞(Critical)

无。未发现影响正确性、安全或 schema 契约的代码缺陷;所有可复跑门禁在本机复测通过。

## 2. 重要(Important)

**R1. AC-X1 当前不满足:leapforge 的 public 副本落后于源目录(最后一次 `sync-games` 之后源文件又被改)。**
- 依据:`diff -rq packages/games/leapforge-workshop packages/app/public/games/leapforge-workshop` 报 2 个文件不一致——`scripts/audit-levels.mjs`(源 2026-12-05 23:15:50 vs public 22:52:52)与 `DESIGN.md`(源 23:09:03 vs public 23:02:04)。源侧 23:15 的 patch(`.scratch/workshop-fix/patch-audit-r2.mjs`:80 样本带仲裁、零噪声断言、延迟存活报告项)与 23:09 的 DESIGN §2 文件表更新都发生在最后一次同步之后(`scripts/sync-games.js` 为整目录清空复制)。cratecraft 侧零差异。
- 影响:coding_report_v1.md T7 的"sync 后 `diff -rq` 零差异"证据已过时;此时执行 build 会把旧审计脚本与旧 DESIGN 发布进 app 副本。
- 处置:重跑 `npm run sync-games` 并复跑 `diff -rq` 取证(机械修复,无代码改动)。

**R2. AC-L3"80 样本带仲裁"缺少完整归档证据;coding_report 未按 spec 记录种子 2 越带关的 80 样本复测结果。**
- 依据:现归档的完整审计输出 `.scratch/workshop-fix/audit-full3.txt`(被 coding_report_v1.md 与 leapforge DESIGN §11 引用,时间戳 22:55)是 23:15 patch **之前**的 40 样本运行;patch 之后的 `audit-full4.txt` 仅 11 行,是 L7 循环在第 21 关处截断的残档——无逐关带表、无幕汇总、无 AUDIT PASS/FAIL 行。summary.md 声称"#21 的 80 样本复验在 audit-full4",与该文件实际内容不符。spec AC-L3 明文:"带检查以 80 样本、种子 1 为准……越带的边界关逐关人工复核后放行并留档……80 样本复测结果记入 coding_report";coding_report_v1.md 没有第 18/31/44 关的复测记录(audit-full3 中三者种子 2 值 24/34/21 确实越带、与 spec 记载一致,但那仍是 40 样本数据)。
- 影响:审计**代码**已正确实现 80 样本仲裁(`packages/games/leapforge-workshop/scripts/audit-levels.mjs:54,57`),但"80 样本口径下全带内 + 边界关复核放行"这一验收结论目前没有可追溯证据;复跑完整审计后幕均值与 DESIGN §6 表可能小幅漂移,无从对账。
- 处置:按内存纪律完整跑一次 `audit-levels.mjs`(全模式)并归档输出;在 coding_report 补记第 18/31/44 关 80 样本种子 1/种子 2 值与放行结论;修正 summary.md 对 audit-full4 的表述。

## 3. 次要(Minor)

**M1. leapforge DESIGN §6 采样率描述过时。** `packages/games/leapforge-workshop/DESIGN.md:123`"由 scripts/audit-levels.mjs 以 40 样本/关测得(第二种子列为复核)"——表中数字确为 40 样本旧运行产出(与 audit-full3 逐字一致),但现行审计全模式带仲裁为 80 样本,DESIGN 未提该口径。R2 重跑后应同步更新此句与数字(AC-X2)。

**M2. cratecraft DESIGN §1 自测数写死 95。** `packages/games/cratecraft-workshop/DESIGN.md:17`"MessageChannel 推进的 95 项浏览器断言"——实际 96 项(§10 与归档 96/96 一致;静态计数核对:73 处 `check('` − 1 处 harness-error + 24 关循环 = 96)。AC-X2 相关,一行修正。

**M3. `--quick` 的带判定与 PASS 横幅口径不透明。** `audit-levels.mjs:54`(quick 时 `m.tolerance` 保持 `measure()` 的 40 样本值)、`:70`(quick 下 `t2 ?? m.tolerance` 使"T均值(种子2)"列实际打印种子 1 的值),而 `:175` 横幅只声明跳过 AC-L7/无航点/编辑器报告/第二种子,未说明带判定在 quick 下是 40 样本。以 --quick 结果作带验收会偏离 spec 的 80 样本口径。建议:quick 下种子 2 列打印 "-",横幅注明"带判定以完整模式 80 样本为准"。

**M4. AC-C5 静默陷阱的离线预算与 spec 不一致(偏差方向保守)。** spec 要求"证实不可解用离线预算 maxNodes=200000 求解,关卡自身 nodeCap 设置不变";`audit-levels.mjs:105` 以默认参数调 `silentTraps(r.level)`,而 `scripts/kit.mjs:435` 默认 `maxNodes = 50000`。穷尽式判定保证不会因此误报陷阱(预算小只会把本可证实者记为 unknown,报告偏保守、不会虚高),但与 spec 记载口径不符,DESIGN/coding_report 也未说明。建议按 spec 传 `{ maxNodes: 200000 }`,或在两份文档注明偏离与理由。

**M5. 死代码/死导出四处(小项,一并处理)。**
- `packages/games/leapforge-workshop/scripts/difficulty.mjs:14` `POLISH_SAMPLES = 24` 全仓无引用;
- `packages/games/leapforge-workshop/js/levels.js:243-245` `solveCustomLevel` 无任何调用方(`game.js:673` 直接用 findReachability),但 DESIGN §2 仍列为导出——要么接线、要么删除并改文档;
- `packages/games/leapforge-workshop/js/blueprint.js:41` `Blueprint.stairs` 关卡表未使用(冻结参照里的 stairs 是其本地同名函数,与本 DSL 无关);
- `packages/games/cratecraft-workshop/scripts/kit.mjs:190` 链尾 `.map(r => r)` 恒等映射无效果。

**M6. Cratecraft kit.mjs 复制了 `EXHAUSTED_REASON` 字面量。** `scripts/kit.mjs:417` 以字符串相等判定"已穷尽",而 `js/logic.js:209` 的常量未导出;logic.js 文案一旦改动,silentTraps 会把"已穷尽"静默归类为 error。建议从 logic.js 导出常量,或以结构化字段判别。

## 4. 文档一致性抽查(实现输出 vs DESIGN,6 处)

| # | 抽查点 | 结果 |
|---|---|---|
| 1 | cratecraft DESIGN §6 逐关表 nodes 列(24 项) | 与本次实测审计输出**逐项一致**(2/1/1/7/21/29/29/36/49/52/143/28/671/667/224/815/9696/8369/6162/18243/149/5813/1492/12988) |
| 2 | cratecraft DESIGN §10"合计约 0.46 s、最大 18243(第 20 关)" | 一致(实测 0.45 s / 18243 / 124 ms;耗时为机器相关量,合理近似) |
| 3 | leapforge DESIGN §6 幕表(T 均值 / mash / 完成帧 / 立体关数) | 与 audit-full3.txt 逐字一致;完成帧均值可用本次验证模式逐关帧数复核(幕 1=267、幕 6=795,吻合) |
| 4 | leapforge DESIGN §6 AC-L7(必要 20 · 等价 372 · 绕过 0)、编辑器可解率 32/60 | 与 audit-full3.txt 一致(注意:该证据为 40 样本时代产出,见 R2) |
| 5 | leapforge DESIGN §6"以 40 样本/关测得" | **过时**(现行实现 80 样本,见 M1) |
| 6 | cratecraft DESIGN §1"95 项断言" | **过时**(实际 96,见 M2) |
| 附 | metadata.json description / index.html 页脚 / levels.js 生成头注释 | 与实现一致(push-optimal A*、"求解器按推动数最优"、`renderLevelsFile` 头注释与已发布 levels.js 同源) |

## 5. spec 合规抽查(AC → 实现/断言真实对应)

- **AC-L1**:`findBuriedEntities`(`physics.js:158-170`)规则与 spec 逐条对应(金币 12×12、终点门 44px、传送门 38px、`=` 格禁金币、任何两实体不同格);审计以冻结旧表做 74 枚校准(44 嵌格 [#24 / =12 / C7 / \\1] + 30 同格、分布 40 关)并逐关断言为空——校准与门禁都是真实断言,非摆设。
- **AC-L2/L6**:验证模式实测 60/60 complete + 金币全收;60 关全部 DEFAULT_PHYSICS(LEVEL_DEFS 无自定义 physics 覆盖)。
- **AC-L4/L5**:幕帧均值严格递增 + 末幕 ≥2× 首幕、立体关(站立行 ≤14)幕 3–6 各 ≥6,均有断言(`audit-levels.mjs:75-84`),归档值 0/0/6/8/7/10。
- **AC-C1~C4**:档位窗口/箱数下限/最小面积(含档 6 ≥12×8)/schema/CJK/无 `*` 开局/去重(含镜像豁免)/保留旧关布局(档 1 原样原序、档 2 限旧 5/10/11/13/17/20、第 12 关=旧 18、档 4–6 不复用旧关)全部有断言,`--quick` 实测全绿。
- **AC-C6**:96 项在测(95 保留 + `official-difficulty-curve` 页内由求解结果计算,`autotest.js:118-125`);两轮归档 96/96、0 控制台错误、0 外网。
- **AC-X2/X3**:文案同步抽查通过(M1/M2 两处过时除外);缩略图实测 640×360 JPEG,两目录 60+24 张关卡图 + 2 张封面齐全。

## 6. 评审结论

- [ ] ✅ Approved
- [x] 🔄 **需修改**(修复后 re-review,不可跳过)
- [ ] ⏸ 升级人工

门禁核对:Critical = 0;Important = 2(R1、R2),按"Critical=0 且 Important=0 才可合入"尚不可放行。

- 代码本体(求解器、物理、度量、生成器、审计断言、关卡数据、运行时防护)未发现阻塞缺陷;本机复跑全部门禁通过,生成器可复现性经 dry-run 证实。
- 放行前必须完成:R1(重跑 `npm run sync-games` 并复验 `diff -rq`)+ R2(80 样本完整审计归档、coding_report 补记第 18/31/44 关复测、修正 summary.md 表述);M1–M6 建议随手一并处理(均为小改动)。
- 不升级人工:无需要用户拍板的设计分歧;既有"需用户知情"项(金币改为路线标记、镜像教学对)已在 spec/summary 留痕,不属本评审新增。

## 评审轮次
- 当前:第 1 轮 / 上限 2 轮
- 历史:-
