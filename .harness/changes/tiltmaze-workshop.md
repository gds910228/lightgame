# tiltmaze-workshop

DELIVERED tiltmaze-workshop

## 交付概述

完成「重力迷宫工坊 / Tiltmaze Workshop」，仅新增 `packages/games/tiltmaze-workshop/` 与本文档；未修改其他游戏或主应用，未执行 sync、games list、commit 或 push。

- 中文响应式 vanilla Canvas / ES modules，板岩蓝/青色/琥珀机械迷宫；全部画面、WebAudio 音效与 640×360 封面本地生成，零外部素材。
- 恰好 20 个官办关；每关嵌入作者阶段生成的八方向+中立宏倾斜 RLE，并由同一生产 `MazeEngine` 完整重放到真实终点捕获。
- 60 Hz 逻辑 / 120 Hz 物理子步，bounded tilt、动量、摩擦、圆形墙碰撞、危险/虚空/超时失败和低速 goal capture。
- 双向配对 portal 与 42 帧冷却、真实顺向放行/逆向阻挡的 gate、按 A/B 端点/速度/相位/模拟时间运动的 solid mover。
- 纯 Node `findPath` / `samplePath` 使用生产引擎做有界 A*；量化键包含球位置/速度、精确时间、每个平台位相与 portal cooldown，预算耗尽不声称不可解。
- 完整编辑器：地板/墙/危险/虚空刷、放置/删除/选择拖动、portal 配对、gate 方向、mover 整体/B 端拖动与速度相位、Par/倾斜/摩擦/时限、undo/redo、测试、导入导出、三槽保存/覆盖/载入/重命名/删除。
- 严格 `LGW1-tiltmaze-<base64url canonical UTF8 JSON>-<4 checksum>`；FNV-1a 低 24 位大端，拒绝 payload/checksum/namespace 篡改和非 canonical 编码。
- 初始即含 UTC daily：纯 seed/PRNG/getVariant、实际每日开始与完成、daily best、标题七日打卡和连续 streak；只改关号、分数/Par/目标时间和视觉，不破坏物理路线。支持 `?daily=YYYY-MM-DD`。
- `tmw.*` 存储、WebAudio 手势解锁、本地 play68 parent share/home 与 `clickMore/dp_share/play68_share`、rAF noAuto、完整 G 调试接口和真实 `?shot=editor/play` 场景。

## 实测

- Node **20.20.2**：最终 **20/20** 官办关真实捕获；合计 311 RLE 段、7136 物理帧、308 次非中立倾斜。逐关 Par/段数/帧数/事件表见 `DESIGN.md`。
- 自定义有界搜索与从头重放、完整分享往返和每日纯函数也在 Node 20 通过。
- Chromium **146.0.7680.31**：最终 `?autotest=1` 连续两轮 **76/76**，均零失败；覆盖前 8 项、20 关逐项与 `official-all / 全部20官办关全部可解`、五种每日断言、分享篡改、全部机关、编辑器、槽位、双上报、输入/触屏、存储恢复和最终标题。
- 官方路径实测 portal、双 portal、两道必经 gate 和 mover 碰撞；另有逆向 gateBlock、portal cooldown、mover 时间/相位、危险/虚空/超时等独立断言。
- 两轮 `__BOOTERR`、console warning/error、未捕获异常及外网请求均为 **0**。
- 真实 CDP 键盘 x=80 → 93.6305、加速度 350，P 暂停成功；1440×1000 桌面及 430×820 移动无横向溢出，七日历和触屏倾斜板可见。
- `?shot=play` 实测第 72 帧 `status=playing`、`replaying=true`；`thumbnail.jpg` 是该真实回放 Canvas 的 640×360 图。
- 证据位于 `.scratch/autotest/tiltmaze-workshop/round-{1,2}.json`、`layout-input.json` 与同目录 PNG。

## 限制

搜索是有界路线发现而非不可解证明；墙/门/平台为轴对齐矩形，固定子步碰撞不是 TOI 求根；Safari/iOS 真机的扬声器、剪贴板、Web Share 和系统手势仍需人工确认。完整常数、schema/caps、算法、20 关实测表与 tested/untested 清单见包内 `DESIGN.md`。
