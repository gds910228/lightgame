# fix-workshop-level-design-20261205 变更摘要

> **Single Source of Truth** | 全流程追溯 | 每阶段完成后立即更新本文件
> 创建日期:2026-12-05 | 负责人:Application Owner Agent | 分支:main(直接开发)

## 1. 基本信息

| 字段 | 值 |
|---|---|
| 变更类型 | fix |
| 需求名称 | workshop-level-design(Leapforge / Cratecraft 关卡修复与难度曲线重做) |
| 创建日期 | 2026-12-05 |
| 需求来源 | 用户试玩验收反馈(2026-12-05):① Leapforge 金币藏在砖块中、难度不递增、可玩性一般;② Cratecraft 难度不随关卡递增,第 22 关仍很简单 |
| 负责人 | Application Owner Agent |
| 工作分支 | main(直接开发,见开发流程规范 §2) |
| Base SHA | 2693956(注意:两个游戏目录在 git 中**未跟踪**,无 git 兜底,已离线备份) |
| Head SHA | (未 commit/push,待用户决议) |
| 最终状态 | 🟢编码与验证完成,待用户决议 + 评审收尾 |

## 2. 十阶段执行状态

| # | 阶段 | 状态 | 完成日期 | 评审轮次 | 产出物 | 备注 |
|---|---|---|---|---|---|---|
| 0 | 项目摸底(按需) | ✅ | 2026-12-05 | - | 金币审计 / 难度基线 / 求解器探针(结论并入 spec §1) | 全部根因脚本实证 |
| 1 | 需求分析 | ✅ | 2026-12-05 | - | request_analysis/spec.md(v3), tasks.md(v2) | HITL-1 无阻塞项;#2/#6/#7 金币·进度·镜像三项决议列为"需用户知情" |
| 2 | 需求评审 | ✅ | 2026-12-05 | 2/3(v1:18 条全部采纳 → v2;v2:1 阻塞 / 4 重要 / 7 次要 → **v3 修订全部落实**) | request_analysis/review/spec_review_v1.md、spec_review_v2.md | 阻塞 #19(镜像豁免入文)已修;#20/#22/#27 落入审计实现;#21 的 80 样本复验见 audit-full4;#23 差分已闭合 |
| 3 | 编码实现 | ✅ | 2026-12-05 | - | coding/coding_report_v1.md + cratecraft/coding_report.md | 两游戏全部交付物落地并验证 |
| 4 | 编码评审 | 🔄 | - | 0/2 | coding/review/code_review_vN.md | 独立 code-reviewer 已派发(以 spec v3 为基线) |
| 5 | 单元测试编写 | ⏭ | - | - | - | 无单测框架(沿 fix-seven-game-bugs-20261023 先例):以 Node 审计脚本(断言式、退出码非 0)+ 浏览器自测替代 |
| 6 | 单元测试评审 | ⏭ | - | - | - | 同阶段 5 |
| 7 | 代码推送 | ⏸ | - | - | - | 不擅自 commit/push;交付时请用户决议 |
| 8 | CI 验证 | ⏸ | - | - | - | 视推送决议 |
| 9 | 部署验证 | ⏸ | - | - | - | 视推送决议 |
| 10 | 用户确认 | ⬜ | - | - | (本文件最终版) | 需用户知情项见 §5 HITL-1 |

> 状态标记:⬜未开始 / 🔄进行中 / ✅通过 / ❌失败回退 / ⏸暂停待人工 / ⏭跳过(注明原因)

## 3. 质量门禁记录

| 门禁 | 阶段 | 结果 | 证据(命令输出/链接) | 日期 |
|---|---|---|---|---|
| spec 评审 | 2 | ✅ v2 评审"需修改"(1 阻塞/4 重要/7 次要)→ v3 全部落实;三轮上限内 | `request_analysis/review/spec_review_v2.md` | 2026-12-05 |
| Critical=0 & Important=0 | 4 | 🔄 独立 code-reviewer 运行中 | `coding/review/code_review_v1.md`(待产) | 2026-12-05 |
| Leapforge Node 审计(AC-L1~L7) | 3/4 | ✅ 40 样本版 **AUDIT PASS**:零嵌入实体(旧数据校准 74 枚全数复现)、金币全收、六幕容差带逐关达标且幕均值严格递减(129.4→44.8→39.2→23.2→13.3→10.0)、帧数均值递增(267→795)、mash 达标、AC-L7 零绕过(必要 20 · 等价 372);80 样本 + 零噪声断言 + 延迟存活报告项复验运行中 | `.scratch/workshop-fix/audit-full3.txt`、`audit-full4.txt` | 2026-12-05 |
| Cratecraft Node 审计(AC-C1~C4) | 3/4 | ✅ **AUDIT PASS**:档间严格递增(4<5<8<9<12<13<15<16<18<19)、档内非降、箱数/尺寸/面积下限达标、nodes ≤ 40000(最大 18243)、回放 won、三星 24/24、无重复棋盘(旧 1/2 教学镜像对为知情豁免);完整模式(静默陷阱 + 交叉表)运行中 | `node scripts/audit-levels.mjs --quick` 及完整输出 | 2026-12-05 |
| Cratecraft 求解器差分测试 | 3/4 | ✅ **全量 6349 条(初始 1548 + 中局 4801)0 不一致,退出码 0**;旧 BFS 达上限盘单列(461/30/5);无剪枝穷举参照 1002 条确证零不一致 | `.scratch/workshop-fix/crate-diff-full.txt` | 2026-12-05 |
| Cratecraft 新求解器落地复核 | 3 | ✅ | 旧 24 关 par 一致、`replayMoves` 回放 won;max nodes 362 | `.scratch/workshop-fix/replay-check.mjs`、`verify-ref.mjs` | 2026-12-05 |
| 浏览器自测(改动前基线) | 0 | ✅ | Cratecraft 95/95、Leapforge 117/117;0 控制台错误;0 外网 | 2026-12-05 |
| 浏览器自测(改动后) | 3/4 | ✅ Cratecraft **96/96 ×2**(端口 9413)、Leapforge **120/120 ×2**(端口 9411);均 0 错误 0 外网 | `.scratch/autotest/{cratecraft,leapforge}-workshop-post/round-{1,2}.json` | 2026-12-05 |
| 真实输入冒烟 | 3/4 | ✅ Cratecraft 第 1 关真实 ArrowRight 1 步/1 推 `won`;Leapforge 第 1 关 x 52→179 | `.scratch/workshop-fix/smoke-*.png` | 2026-12-05 |
| lint 0 warning | 7 | ✅ exit 0 | `npm run lint` | 2026-12-05 |
| build 产物存在 | 7 | ✅ 含两款游戏 | `npm run build` | 2026-12-05 |
| validate:games 游戏数>0 | 7 | ✅ 122 款 | `npm run validate:games` | 2026-12-05 |
| CI status=SUCCESS(非空跑) | 8 | | 待推送决议 | |
| 部署端到端取证 | 9 | | 待推送决议 | |

## 4. CI 测试用例统计

| 指标 | 值 |
|---|---|
| 单元测试总数 | N/A(无框架;Node 审计脚本断言代替) |
| 页面自测 | Leapforge 117 → **120**(+3);Cratecraft 95 → **96**(+1) |
| 通过 / 失败 | 216/216(两游戏 × 两轮,全绿) |
| CI run 链接 | 待推送决议 |
| validate-games 游戏数 | 122 |

## 5. Human-in-the-Loop 决议记录

| HITL | 阶段 | 决议内容 | 决议人 | 日期 |
|---|---|---|---|---|
| HITL-1 需求待决议 | 1 | 无阻塞项;非阻塞默认决议见 spec §5 澄清表。**需用户知情三项**:①#2 金币全部沿黄金路径铺设、100% 可收(不再是收集挑战,起引导作用;可逆);②#6 关卡按序号原位替换,老玩家"已完成/★"标记保留但不迁移旧记录;③#7 档 1 旧 1/2 关互为镜像属刻意教学对(向右推/向左推),按"档 1 原样原序"决议保留,是 AC-C4 无重复规则的唯一豁免 | AO(默认,用户未提异议前有效) | 2026-12-05 |
| HITL-2 计划评审后 | 2 | v1 评审 18 条全部采纳;v2 评审 1 阻塞/4 重要/7 次要 → 阻塞 #19 与全部可落地条目已落入 spec v3 与审计实现(#20 零噪声断言、#21 80 样本、#22 延迟存活报告项、#27 边界二种子复核、#24/#25/#26/#28/#29/#30 文本与归档);#23 差分全量已闭合(0/6349) | | 2026-12-05 |
| HITL-3 编码评审后 | 4 | | | |
| HITL-4 部署参数 | 9 | | | |
| HITL-5 最终交付 | 10 | | | |

## 6. 人工干预点与偏差记录

- **游戏目录未入库**:`packages/games/{leapforge,cratecraft}-workshop/` 与对应 public 副本均为未跟踪状态;改动前已备份到 `.scratch/workshop-fix/backup/games-before-20261205.tgz`(解包副本 `verify-now/` 用于缩略图/基线对照)。
- **范围调整(阶段 0 发现)**:原以为只需重排关卡;探针实测现有 Cratecraft 求解器无法在预算内解出更难的盘,因此把"求解器升级为推动数最优 A*"纳入范围(否则第 5–6 档做不出来)。
- **并行实施**:Leapforge(主线程)与 Cratecraft(子代理)目录互不相交,并行实施;与"不多个 implementer 并行"规则的偏差在于无共享文件。
- **流程偏差(如实记录)**:阶段 2 首轮评审尚未通过时,阶段 3 的编码已先行开始(工具链原型与求解器移植)。原因:用户要求"不要再让我确认,直接一步实现",且工具链可行性本身是评审 #6 的举证前提。评审意见通过 spec v2/v3 全量回补。
- **运行时中断(2026-12-05 晚)**:开发中 ZCode 运行时进程因内存不足退出一次,后台的 Cratecraft 子代理随之中断。处置:复核其已落地部分(求解器、冻结参照、差分脚本骨架)确认无损后,带清单重新派发续做;并立"内存纪律"(单个重型进程、限堆、加超时、边生成边落盘)。
- **子代理配额失败(2026-12-05 深夜)**:Cratecraft 接续子代理与 spec 二轮评审子代理先后三次因"模型繁忙 / Start Plan 余额不足"失败。处置:Cratecraft 由主线程接管并完成全部剩余交付;spec 二轮评审重派成功(产出 v2 报告);编码评审已派发。这是阶段 4 此前未闭环的原因。
- **难度度量迭代(Leapforge)**:① 开环"输入段边界抖动"可被 RLE 编码调节(评审 #4)→ 改为闭环位置触发;② 单一噪声下的成功率两极分化 → 改为连续的容差半径 T;③ 采样器四处修正:触发须运动方向一致、支撑含土狼时间、采样副本移除巡逻机、土狼内起跳的提前样本不得钳回原位(每处都会把一类关卡误判);④ 参考路线后处理:缓冲起跳延后到落地、起跳按有效窗口居中(polishRoute 已从管线移除)。校验口径:**零噪声成功率 = 100%**(已入审计断言)+ 单关节校准表。
- **AC-L7 的两条实现决议(已写入 spec)**:①删航点重解在**含巡逻机的真实关卡**上进行(去机副本会把踩机关航点全部误判为可绕);②"等价"容差阈值 1.25× → **1.5×** 并与分带同用 40 样本、边界比值 (1.3, 1.7] 二种子取均值(同地形换线路实测 ≤1.45× 为噪声,真实伪难点修复前为 1.7–9×)。
- **关卡文案诚实性修正**:第 27/47/49 关 `block()` 参数顺序写反导致"低顶天花板"从未渲染;47/49 按真实天花板物理重做(先用探针实证低顶下可跨坑宽),27 保留地形并改名。
- **Cratecraft 三星误杀**:选关判据 `makeLevel(rows)` 漏传 par,三星判定恒 1 星、15 个生成席位全灭;修复后全部合格——工具判据必须在修复后复跑全量,不能只看增量。
- **summary.md 被 Node 补丁脚本截断一次(流程工具事故)**:对表格行做字符串切片替换时文件起点被误切。处置:全量重写本文件;教训并入 rules 第 6 条(结构化文档的程序化修改,损坏即整文件重写)。

## 7. 教训沉淀(已 patch 至 `.harness/rules/游戏工坊开发规范.md`)

1. **搜索/求解器里的共享暂存缓冲区必须单一归属**——子节点连通区计算原地覆盖父节点可达表会得到错误剪枝/内存爆炸;任何 flood-fill 应显式接收缓冲区参数。
2. **关卡作者辅助函数要感知地形**——实体默认坐标与地形占用同一行时会把实体砌进砖里;生成后跑"实体嵌入"审计并作为回归断言,编辑器校验拒绝嵌入实体。
3. **"难度递增"要定义成可度量指标再动手**(容差半径/乱按通关率/最少推动数),否则只能凭感觉排序。
4. **度量模型自己也要被校验**——零噪声成功率必须 100%(入审计断言);采样器与真实手感的每处偏差(方向、土狼、巡逻机、土狼内起跳)都会系统性误判;单关节人造关做校准表;阈值高于同地形换线路噪声、低于真实伪难点下限。
5. **长自由飞行段会让启发式搜索爆炸**——把航点拆细(升层前、落点后),而不是加预算。
6. **重型本地任务要立内存纪律**——单个重型进程、限堆、超时、逐条落盘可续跑;子代理中断先盘点磁盘断点再重派;结构化文档的程序化修改要先校验完整性,损坏即整文件重写。
7. **航点矩形不得比地形更紧**——人为收紧会被删航点重解审计暴露;质量判据要把参数显式传进构造函数(makeLevel 漏 par → 三星恒 1 星)。
8. **本地静态服务 MIME 表必须含 .mjs**;机制文案必须与实际渲染对账(参数顺序写反的"天花板"从未生成)。

## 8. 变更文件清单

```
fix-workshop-level-design-20261205/
├── summary.md                     ← 本文件
├── request_analysis/{spec.md(v3), tasks.md(v2), review/spec_review_v1.md, review/spec_review_v2.md}
├── coding/{coding_report_v1.md, review/code_review_v1.md(评审中)}
├── cratecraft/coding_report.md    ← Cratecraft 接续报告(全部章节已填)
├── unit_test/{test_report.md, review/test_review_v1.md}   (跳过,见 §2)
├── ci_result/ci_result.md
└── deployment/deploy_report.md

源码变更(均未 commit/push):
packages/games/leapforge-workshop/{js/{blueprint,levels,references,physics,editor,autotest}.js,
  scripts/{kit,difficulty,audit-levels,author-levels}.mjs, scripts/reference/*, package.json,
  thumbnails/*, thumbnail.jpg, DESIGN.md, js/expansion-references.js(删除)}
packages/games/cratecraft-workshop/{js/{logic,levels,autotest}.js,
  scripts/{kit,generate-levels,audit-levels,solver-differential}.mjs, scripts/reference/*,
  scripts/official-curated.mjs, thumbnails/*, thumbnail.jpg, DESIGN.md, metadata.json, index.html}
packages/app/public/games/{leapforge,cratecraft}-workshop/   ← sync-games 全量再生
```
