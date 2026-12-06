# Marble Relay Workshop · 物理评审 v1

日期：2026-12-04。范围：`js/physics.js`、`js/levels.js`，独立只读评审。

## Important

1. **未释放弹珠在首次丢失后无法使用**：`marbleLimit=4` 时只释放 1 颗，掉出边界后状态为 lost，但 `release()` 拒绝 lost，其余 3 颗名义可用实际无法释放。要求允许未耗尽额度时续试，或进入明确 awaiting-release 状态，并加回归。

## Minor

2. 官办皮带全部 `channel:''`，20 关验证不经过 trigger 启动皮带的分支，也不产生 beltOn。至少应增加独立的频道皮带激活/速度变化测试；无需为官办覆盖而破坏已调好的几何。

## 已实测无问题

- 20/20 官办机关胜利，requiredEvents 全满足。
- 两次完整运行逐事件对象、事件顺序、帧数、得分、goalFrames、状态完全一致，确定性通过。
- 当前官办运行实际产生每一个独立 ramp/gear/belt/trigger/light/target/bin/gate 的物理事件，不只是类型级全局覆盖。
- 最小真实目标机：靶在第 15 帧 targetHit→goal；灯在第 18 帧物理 trigger→light/goal；运输在第 23 帧 binEnter，保持后第 42 帧 goal。
- 未发现按时间或其他合成路径伪造胜利；官方链接和 schema 校验通过。
