# 每日挑战 A 组独立评审 v1

日期：2026-12-04。范围：Cratecraft / Marble Relay / Pinlight 的 daily 模块与 game.js 接入。

## Important

1. Cratecraft 的 precision 修饰使用 `parDelta:-1`。官办 par 已是最少推动数，因此 21/24 官办关在该修饰下目标与三星不可达。例：2026-01-03 选第 23 关，目标 6 推，穷尽求解最少 7 推。完成仍可，但宣传目标不可能。应移负修正并加 attainable-par 回归。

## 已验证无其他问题

- Crate 24 原向+24 镜像共 48 个几何全部合法可解；镜像 L/R 不破坏求解。
- Marble 20/20 仿真与 requiredEvents、Pinlight 20/20 参考物理与 requiredEvents 均保持；最终弹台仍 1153 帧/10612 分。
- 三款严格 UTC 非法/非闰日拒绝，同日稳定，连续 370 个日期产生 370 个不同种子，无 Math.random 调用。
- 闰日、连续/间断 streak、无效日期过滤、去重排序、cfw/mrw/plw 独立前缀均正确。
- 每日完成写入同时检查真实胜利状态与所选关身份；失败不打卡。
