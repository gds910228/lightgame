# 任务清单:workshop-level-design

> 阶段1产出 | request-analysis(writing-plans)生成 | 每步可独立验证 | checkbox 跟踪 | v2(对齐 spec v2)
> 2026-12-05 晚更新:全部编码与验证项已完成;过程细节见 summary.md §6。

## 任务依赖图

```
T0 基线取证(已完成)
 ├── Leapforge:  T1 工具链+难度度量 → T2 关卡重做(先样板关再展开) → T3 运行时防护+自测
 └── Cratecraft: T4 求解器升级+差分测试 → T5 生成器+24 关(保留重排+补缺) → T6 自测增补+文案
                      ↓
        T7 集成验证(浏览器两轮 / 真实输入 / 缩略图与封面 / sync) → T8 文档与记录 → 全局门禁
```

Leapforge 与 Cratecraft 目录互不相交,可并行;T1→T2→T3 与 T4→T5→T6 各自串行。**内存纪律**:同一时刻只跑一个重型 node 进程。

## T0: 基线取证(已完成)

- [x] 离线备份两个游戏目录 → `.scratch/workshop-fix/backup/games-before-20261205.tgz`(另有解包副本 `.scratch/workshop-fix/verify-now/`)
- [x] Leapforge 金币审计(348 枚:32 嵌入 / 30 同格,其中 4 枚压尖刺 / 189 参考路线收不到)
- [x] Leapforge 难度基线(mash / 完成帧,按 10 关分幕;全部平地)
- [x] Cratecraft 难度基线(par 序列 9/23 处回落,末段低于中段)
- [x] 浏览器自测基线:Cratecraft 95/95、Leapforge 117/117,零控制台错误、零外网
- [x] 可行性:航点分段求解(Leapforge)、逆向生成 + A\* 求解器差分(Cratecraft)

## T1: Leapforge 作者工具链与难度度量(已完成)

- [x] Step 1: `Blueprint` DSL(纯模块,运行时可导入)+ 楼层跨度助手(`js/blueprint.js`,含 spans/pits/ledges/spikeStrips/ltr/rtl/twoStorey)
- [x] Step 2: `solveRoute`(航点默认落地;弹簧航点 = 事件触发 `bounce:true`;传送门航点 = 出口格,启发式指向入口门;触碰终点即视为路线完成)
- [x] Step 3: 路线后处理:精简多余按键 → 缓冲起跳延后到落地(`groundPresses`)→ 按窗口居中两轮 → 续到终点(polishRoute 已从管线移除:其 24px 目标就是采样噪声,且会把起跳拖离窗口中心)
- [x] Step 4: 难度度量 `mash` / 闭环 `jitterRate`(方向+支撑状态一致才触发,支撑含土狼时间,采样副本移除巡逻机)/ 容差半径 `tolerance`;单关节校准表;土狼起跳采样缺陷已修(提前起跳样本被钳回原位导致 T 虚高到上限)
- [x] Step 5: `coinTrail` 沿参考轨迹放金币并证明全收,支持锚点(第 1 关 (6,19))
- [x] Step 6: `audit-levels.mjs` 输出度量表,AC-L1~L7 任一违例退出码非 0;AC-L7 逐航点删除重解含巡逻机、T 比较与分带同用 40 样本
- [x] Step 7: `author-levels.mjs --generate` 写出 `js/references.js`(两次运行逐字节相同),`expansion-references.js` 已删除;旧关卡表冻结为 `scripts/reference/` 校准夹具

## T2: Leapforge 60 关重做(已完成)

- [x] Step 0: 候选池(66 关:单层 / 双层壳 / 三层壳)按 T 实测分幕(5 轮迭代)
- [x] Step 1: 第 1 幕(1–10)保留教学概念与顺序,全部 T ≥ 40;第 1 关金币锚点 (6,19)
- [x] Step 2: 第 2 幕(11–20)基础组合(带内 30–65)
- [x] Step 3: 第 3 幕(21–30)立体平台(双层壳;立体关 ≥ 6)
- [x] Step 4: 第 4 幕(31–40)精密跳跃
- [x] Step 5: 第 5 幕(41–50)高压机关
- [x] Step 6: 第 6 幕(51–60)大师验收(三层壳);47/49 的假低顶(block 参数顺序写反,天花板从未生成)已重做:47 = 红区踏格、49 = 断崖+单向板
- [x] Step 7: `node scripts/audit-levels.mjs` 完整模式 **AUDIT PASS**(AC-L1~L7 全绿:零嵌入、金币全收、六幕带、零绕过)

## T3: Leapforge 运行时防护与自测(已完成)

- [x] Step 1: `findBuriedEntities`(矩形覆盖格须全 `.`、任意两实体不同格);自检:旧 60 关报出 **74 枚金币**(44 嵌格:24 `#`/12 `=`/7 `C`/1 斜面 + 30 同格,分布 40 关)——spec v2 的 AC-L1 期望值以此实测为准
- [x] Step 2: 编辑器校验/试玩对嵌入实体返回 `kind:'buried'` 中文警告,无法绕过
- [x] Step 3: 新增断言 `official-entities-unburied`、`official-coins-all-collected`、`difficulty-curve`(页内真实计算容差半径;逐关带归 Node 审计,页内只断言幕均值严格递减);C1–C4 契约未动
- [x] Step 4: 报告项:编辑器粗搜索可解率 32/60(完整审计输出)
- [x] Step 5: 浏览器自测两轮全绿(**120/120 ×2**,端口 9411)

## T4: Cratecraft 求解器升级(已完成)

- [x] Step 1: 冻结参照并自检(旧 24 关棋盘、ok/pushCount/nodes/reason/moves 与改动前源码逐项一致)
- [x] Step 2: A\* + 连通区归一化 + 死格表 + 匹配下界启发落地;缓冲区单一归属;旧 24 关 par 全部一致、回放 won(max nodes 362)
- [x] Step 3: 差分:quick 档(767 条 = 328 初始局面 + 439 中局)0 不一致;全量运行见 `.scratch/workshop-fix/crate-diff-full.txt`(断点续跑);工具侧两处缺陷已修(`solveExhaustive` 暂存区别名、randomBoard 目标配平)
- [x] Step 4: 性能取证:24 关合计 0.46 s,最大第 20 关 18243 nodes / 127 ms(audit --quick 输出)

## T5: Cratecraft 生成器与 24 关(已完成)

- [x] Step 1: 逆向拉箱生成器(方向惯性、墙型模板、裁边)
- [x] Step 2: 保留并重排合格旧关:档 1 = 旧 1–4 原样;档 2 = 旧 20/17/11/10;档 3 = 旧 18 + 3 新;旧 1/2 互为镜像 = 已知情的教学对豁免
- [x] Step 3: 候选 3.5 万次尝试落盘可续跑;档 3–6 解出 1464/1031/1477/865;par × 预算交叉表(`generate-levels.mjs table`);eligelibleStatic 修复 makeLevel 缺 par 导致的三星误杀
- [x] Step 4: 人工命名 15 个生成席位(scripts/official-curated.mjs,按棋盘指纹索引)
- [x] Step 5: `node scripts/audit-levels.mjs` **AUDIT PASS**(AC-C1~C4 全绿;C5 静默陷阱为报告项)

## T6: Cratecraft 自测与文案(已完成)

- [x] Step 1: 原 95 条断言全部保留,新增 `official-difficulty-curve`(页内用生产 solveLevel 计算)
- [x] Step 2: 浏览器自测两轮全绿(**96/96 ×2**,端口 9413)
- [x] Step 3: DESIGN.md(求解器章节 BFS→A*、关卡表实测数字、验证清单)、metadata description、页脚状态栏全部按实际输出同步

## T7: 集成验证(已完成)

- [x] `npm run sync-games` 后 `diff -rq` 源目录与 public 副本一致(两游戏均零差异)
- [x] 两款游戏 `?autotest=1` 连续两轮全绿:Cratecraft **96/96 ×2**、Leapforge **120/120 ×2**;0 控制台错误、0 外网
- [x] 真实输入冒烟:Playwright 真实 ArrowRight,Cratecraft 第 1 关 1 步/1 推直接 `won`;Leapforge 第 1 关 x 52→179;均断言状态变化,截图落盘
- [x] 缩略图重渲染:Leapforge 60 张 + Cratecraft 24 张 + 两张主封面,全部 640×360 JPEG,写入源目录(已目检official-030 弹簧塔 / official-024 终盘校验)
- [x] 截图目检:`smoke-*.png` 与 autotest round 截图

## T8: 文档与记录(进行中)

- [x] 两份 `DESIGN.md` 更新(关卡表与验证清单均为实际命令输出;旧关卡/旧数字/旧 BFS 引用已清除)
- [ ] `.harness/changes/`:coding_report(Leapforge v1、Cratecraft 接续报告)、summary、code_review
- [ ] 新教训 patch 进 `.harness/rules/`

## 全局验证(已完成)

- [x] `npm run lint` 0 warning(exit 0)
- [x] `npm run build` 通过(sync-games + vite build,dist 含两款游戏)
- [x] `npm run validate:games` 通过(122 款)
- [ ] 派发独立 code-reviewer 审查整体实现;Critical=0 且 Important=0(待配额恢复,见 summary §6)
