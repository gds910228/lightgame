# Pinlight Pinball Workshop · 物理评审 v1

日期：2026-12-04。范围：`js/physics.js`、`js/levels.js`，独立只读评审。

## Important

1. **低强度弹弓接触吞掉后续有效击发**：slingshot 的 13 帧 cooldown 在 impact>5 判断前写入。零强度接触后第 1 帧以 100 速度撞击，无 slingshot 事件/分数，只有普通反弹；冷却后再撞才有 -135 的弹射结果。要求只有真正激活才消耗激活冷却，并加 soft-then-strong 回归。

## Minor

2. 挡板 bounds 只检查 rest/active 两端，不检查中间扫掠弧。`(100,70),length80,rest0,active-180` 可通过 schema，但尖端在中间角度达到 y≈-9.56。建议采样数值旋转弧及小幅过冲并加此复现。
3. 官办 19/20 的 drain 是离开边界，未穿过 D1 传感器；独立 D1 排水物理探针有效。保留稳定官办路线，另加传感器 ID/reason 的专门测试即可。

## 已验证无问题

- 20/20 官办参考真实通关且 requiredEvents 全满足；两次运行在状态、帧、分数、完整事件、弹环、靶标、用球数上完全一致。
- 完成帧 341–1153，最大事件数 59。
- 参考数据只有发射参数与左右挡板输入。无得分构件、goalScore=1 的盘保持 0 分并超时，采样器不能直接授予分数或目标。
- 最小 bumper/target/ring/gate pass/block/flipper/普通 slingshot/实体 drain 探针均产生预期事件。
- 剩余球重新发射与最终球耗尽 gameOver 均通过。
