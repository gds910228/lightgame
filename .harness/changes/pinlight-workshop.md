# Pinlight Pinball Workshop 交付说明

## 已完成

- 新增独立 `packages/games/pinlight-workshop/`，产品名「霓针弹台 / Pinlight Pinball Workshop」。vanilla Canvas ES modules、中文响应式 UI、navy/cyan/coral/brass 霓虹蓝图风格，零外部素材与运行时依赖。
- 无 DOM、Node 可导入的确定性圆形物理：固定 1/60 更新、1/180 子步、1350 px/s 限速、运动挡板表面速度、发射器、弹弓/kicker 冲量、扫掠弹环、单向门实体碰撞、缓冲柱、靶标、墙与排水口。
- 三球命数、真实失球与 `gameOver`；碰撞计分、连击倍率封顶、分数/弹环/靶标目标与 `complete`。粒子、66.7–83.3 ms hit-stop、7 px 震屏上限、手势后 WebAudio SFX/安静 BGM。
- **恰好 20 座官办弹台**。`sampleTable` / `validateTable` 与游玩共用生产 `Pinball`；存储参考只含 power/aim/挡板脚本，自定义验证使用有界力度/瞄准/真实挡板策略银行。无结果明确只是上限内未找到，不是不可解证明；没有直接加分或强制胜利。
- 完整编辑器：放置、删除、选择拖动、旋转、构件和全局参数、undo/redo、即时验证、立即测试、导入导出、三个槽位保存/载入/覆盖/重命名/删除；编辑和运行状态隔离。
- 严格 `LGW1-pinlight-<base64url canonical UTF8 JSON>-<4 checksum>`；FNV-1a 低 24 位大端 base64url，anchored 解码，中文 schema/namespace/checksum/canonical 错误，payload/checksum 篡改均拒绝。
- `plw.*` best/存档/设置，ready/progress/gameOver/complete 上报；20 台选择器、HUD、存档/分享弹窗、触屏按钮、play68/home/share 别名均已接通。`?shot=editor/play` 为真实场景，play 使用参考输入推进至真实中层交互。
- `DESIGN.md` 记录机制、物理常数、采样算法与限制、20 台实测输入/帧数/分数、分享算法和逐项验证清单；metadata id/title 精确，category 含 Workshop；`thumbnail.jpg` 是 640×360 实际游玩画面。

## 实测

- `node --check`：全部 JS/static JS 与 `verify.mjs` 通过；UTF-8 无 BOM，metadata JSON 合法，缩图尺寸正确。
- Node 22.22.3：**20/20 真实物理通关**，必需事件完整；两次完整事件/帧数/分数/耗球深度一致；**20/20 分享深度往返**。完成帧 341–1153，最终台真实使用三球。
- Chromium 146.0.7680.31：最终 `?autotest=1` 连续两轮 **89/89**，含 `official-01..20` 与 `official-all / 全部20官办台全部可解`。
- 覆盖前 8 项、输入状态变化、全部构件物理、弹弓冷却回归、挡板全扫掠边界、分享四类篡改、编辑历史、三槽、暂停/音频/触屏/重开、双终局上报、network0、存储恢复和最终标题。
- 两轮 console warning/error、未捕获异常、`__BOOTERR`、外网请求均为 **0**。
- 430×820 无横向溢出；真实 CDP touch 发射、左挡板按下/松开通过。证据位于 `.scratch/autotest/pinlight-workshop/`：`round-1.json`、`round-2.json`、`editor.png`、`play.png`、`mobile.json`、`mobile-play.png`。

## 范围与未测

- 按要求只新增本游戏目录和本文档；未编辑其他游戏/app，未 sync/list/build，未 commit。
- Safari/Firefox、实体移动设备、扬声器听感、真实剪贴板/Web Share 权限未实测。离散物理和有限采样不声称数学不可解证明。
