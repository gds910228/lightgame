# Marble Relay Workshop · 物理复审 v2

日期：2026-12-04。

## 结论：APPROVED

- v1 Important「丢失后剩余弹珠不可用」已修复。原始 release1/limit4 复现：首颗第 19 帧丢失、尚余 3 颗；再次 release('S') 返回 M2，状态 lost→running、reason 清空、1 颗活弹珠，下一帧正常推进到 20。额度耗尽后仍正确拒绝。
- 游戏壳有 `release-after-loss-ui` 回归，成功续试会隐藏结算；纯物理有 `release-after-loss` 回归。
- v1 Minor 的频道皮带分支由 `belt-channel-activation` 独立测试覆盖：触发前速度 0，接触后 beltOn、频道与设定表面速度生效，并产生真实 beltContact。
- 20/20 官办机关仍全部胜利且 requiredEvents 满足；完整事件序列、帧、目标帧、分数两次完全一致，最大完成帧 532，分数未变化。
- 新增 Critical：0；新增 Important：0。
- 最终浏览器连续两轮 85/85，控制台与外网请求均为 0。
