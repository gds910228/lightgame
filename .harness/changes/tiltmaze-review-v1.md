# Tiltmaze Workshop · 物理评审 v1

日期：2026-12-04。范围：physics、20 levels、references、作者脚本、daily。无 Critical/Important。

## Minor

1. 第 17 关提示称东西向单向门必须按路线顺序穿越，但参考事件只有 tilt×4 与 complete，无 gateAllow/gateBlock。第一门下方可绕，第二门嵌在底墙。应让路线真正穿门，或如实说明开放旁路/可选门，不保留“必须”误导。

## 已验证

- 20/20 官办路径真实 complete；两次运行在帧、分数、倾斜数和完整事件上完全一致。
- 第 20 关 429 帧，portal×1、gateAllow×15。
- 传送冷却 42→41 且无同帧返回；东向门东行 allow、西行 block 并反弹。
- 移动障碍在 1/120 子步真实碰撞，姿态与时间状态一致。
- hazard+fail、节点上限“未找到而非不可解”、空路径拒绝均通过。
- 每日种子/变体跨日不同、闰日及连续 streak 案例通过。
