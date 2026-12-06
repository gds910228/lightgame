# puttforge-workshop

DELIVERED puttforge-workshop

## 交付概述

完成「迷你高尔夫工坊 / Puttforge Workshop」，仅新增 `packages/games/puttforge-workshop/` 与本文档；未修改其他游戏或主应用，未执行 sync、games list、commit 或 push。

- 中文响应式 vanilla Canvas / ES modules，30×18 花园蓝图；翡翠球道、长草、琥珀沙、水域、冰面、石墙、弹垫、方向坡/风区与霓虹洞旗，零外部素材。
- 恰好 24 个官方洞；每洞嵌入作者阶段真实采样得到的击球列表，并由同一生产 `GolfEngine` 完整重放。
- 60 Hz 逻辑 / 120 Hz 物理子步，圆形小球、分地形摩擦、坡/风加速度、墙/弹垫碰撞、水罚杆回 lie、低速杯捕获、最大杆数与相对 Par 记分。
- 鼠标/触摸反向拖动、方向键调角度/力度、Space 击球及独立触屏按钮；仅静止可击球。
- 完整编辑器：地形刷、tee/cup/墙/弹垫/区域放置删除拖动、区域角度强度、尺寸、Par/最大杆/全局物理、undo/redo、测试、导入导出、三槽保存/覆盖/载入/重命名/删除。
- 纯 Node 可导入 `sampleHole`：ref 是第一候选，自定义使用有界 best-first 角度/力度 bank；找到后仍从头真实重放，无结果不声称不可解。
- 严格 `LGW1-puttforge-<base64url canonical UTF8 JSON>-<4 checksum>`；FNV-1a 低 24 位大端，拒绝 payload/checksum/namespace 篡改和非 canonical 编码。
- 初始即含 UTC daily：纯 seed/PRNG/getVariant、实际每日开始与完成、daily best、标题七日打卡和连续 streak；只改洞号、分数/Par 目标和天气视觉，不破坏物理路线。支持 `?daily=YYYY-MM-DD`。
- `pfw.*` 存储、WebAudio 合成、本地 play68 parent share/home 与 `clickMore/dp_share/play68_share`、rAF noAuto、完整 G 调试接口和 `?shot=editor/play` 真实场景。

## 实测

- 所有 JS / MJS 通过 `node --check`。
- Node 22.22.3：最终 **24/24** 官方洞真实进洞；合计 46 杆、6732 物理帧，逐洞 Par/杆数/帧数表见 `DESIGN.md`。
- Chromium 146.0.7680.31：最终 `?autotest=1` 连续两轮 **75/75**，均零失败；覆盖前 8 项、全部 24 洞、五种每日断言、分享篡改、物理机制、编辑器、槽位、双上报、输入/触屏、存储恢复和最终标题。
- 两轮 `__BOOTERR`、console warning/error、未捕获异常及外网请求均为 **0**。
- 额外回归：任意力度 0.6184 先量化成 0.618 再驱动物理，记录可精确重放；终局帧冻结；replay 不重复 ready；数字 id 被拒绝。
- 1440×1000 桌面及 430×820 移动实载，移动无横向溢出，每日卡/七日历可见；`?shot=play` 实测为 moving 第 36 帧。
- 证据位于 `.scratch/autotest/puttforge-workshop/round-{1,2}.json`、`layout-cover.json` 与对应 PNG。`thumbnail.jpg` 为真实第 24 洞 Canvas 生成的 640×360 封面。

## 限制

采样是有界路线发现而非不可解证明；墙为轴对齐矩形，非任意旋转碰撞体；Safari/iOS 真机的扬声器、剪贴板、Web Share 和系统手势仍需人工确认。完整常数、schema/caps、算法、24 洞实测表和 tested/untested 清单见包内 `DESIGN.md`。
