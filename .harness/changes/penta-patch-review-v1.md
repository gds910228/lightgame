# Penta Patch Workshop · 求解器评审 v1

日期：2026-12-04。范围：`js/core.js`、`js/solver.js`、`js/levels.js`，独立只读评审。

## Important

1. **exactCoverStatus 可用未启用骨牌假完成**：1×5、mask `#####`、启用 `[L]`，放入 I 后返回 `complete:true, covered:5, used:1`，而 solver 正确判定 unsolvable。完成必须要求 used 与 enabled 集合相等，不只是数量相等；建议 validatePlacement 也从源头拒绝未启用 piece，并加回归。

## 已验证无问题

- 标准方向数 F/I/L/P/N/T/U/V/W/X/Y/Z = 8/2/8/8/8/4/4/4/4/1/8/4。
- 全部 63 个方向通过四旋转、逆旋转、双反射往返。
- 24/24 官办关 solved、唯一解计数 1 且搜索穷尽、内置摆法有效；最大 1610 节点，独立全量约 70 ms。
- 多解 3×5 F/P/U：maxSolutions2 返回两解且 solutionCapped=true/exhausted=false；maxSolutions1 不伪称穷尽或唯一。
- L-only 1×5 穷尽 unsolvable；1 节点上限返回 unknown/nodeCapped，不误报不可解。
- 官办 24 六片初始摆放后的中途提示保留前缀，剩余续解有效且唯一，9 节点完成。
