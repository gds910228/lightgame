# Cratecraft Workshop · 核心代码复审 v2

日期：2026-12-04。复审 v1 两项 Important 的原始复现。

## 结论：APPROVED

1. **原地编辑陈旧缓存：已修复**。`modelFor` 现在从当前关卡内容重新派生模型。原始加墙复现中，同一对象与 fresh clone 均返回不可解，不再返回旧 `RRRR`；`sameModel:false` 且新墙被识别。回归：`solver-mutable-level`。
2. **三星条件不可达：已修复**。care bonus 与三星移动上限统一为 par×8。对原第 7、10、12、16、22、24 关重新穷举均存在预算内解；24/24 求解器见证均通关且获三星，最大 moves/par=6.25。回归：逐官办关断言与 `official-three-star`。

- 新增 Critical：0；新增 Important：0。
- 复审完整 24 关 solve/replay/score 约 420 ms。
- 页面当前实测 89/89；全流程、真实键盘与触屏另行通过。

## Minor 修复

第 24 关已重写为综合终稿：最终实测 42 步、11 推、34728 个搜索状态，不再是 v1 的三个独立一推列；24/24 仍全部求解回放成功。最终 Node 全量复核约 0.81–0.94 s，低于默认 50000 节点上限。